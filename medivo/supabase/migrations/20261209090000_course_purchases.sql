-- One-off course purchases through Stripe Checkout. A paid checkout becomes a purchase record and a course
-- entitlement for a fixed number of months. Purchases are the fiscal record: they stay when an account is
-- deleted (user_id set null) and are kept for the legal retention period.
-- Only the server (service role, from the Stripe webhook or the return page) writes purchases.

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  course_id uuid references public.courses (id) on delete set null,
  course_title text not null,
  stripe_checkout_session_id text not null unique,
  stripe_payment_intent_id text unique,
  amount_total integer not null check (amount_total >= 0), -- in cents, including VAT
  currency text not null default 'eur',
  customer_email text,
  access_until timestamptz not null,
  created_at timestamptz not null default now(),
  refunded_at timestamptz
);
create index purchases_user on public.purchases (user_id, created_at desc);

alter table public.purchases enable row level security;
create policy "students read own purchases" on public.purchases for select using (user_id = auth.uid());
create policy "admins read purchases" on public.purchases for select using (public.is_admin());

alter table public.entitlements add column purchase_id uuid references public.purchases (id) on delete cascade;
create index entitlements_purchase on public.entitlements (purchase_id);

-- Records a paid checkout. Idempotent per checkout session: the webhook and the return page may both call it.
-- Access runs p_months from now, or from the end of a still running access to the same course.
create or replace function public.fulfill_course_purchase(
  p_session_id text,
  p_payment_intent_id text,
  p_user_id uuid,
  p_course_id uuid,
  p_amount_total integer,
  p_currency text,
  p_customer_email text,
  p_months integer
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_existing public.purchases;
  v_title text;
  v_from timestamptz;
  v_until timestamptz;
  v_user uuid;
  v_id uuid;
begin
  if p_months is null or p_months < 1 or p_months > 24 then
    raise exception 'invalid_months' using errcode = '22023';
  end if;
  -- One purchase per checkout session; a concurrent second call waits here and then finds the first.
  perform pg_advisory_xact_lock(hashtext('purchase:' || p_session_id));
  select * into v_existing from public.purchases where stripe_checkout_session_id = p_session_id;
  if found then
    return jsonb_build_object('purchase_id', v_existing.id, 'access_until', v_existing.access_until, 'created', false);
  end if;

  select title into v_title from public.courses where id = p_course_id;
  if v_title is null then
    raise exception 'course_not_found' using errcode = 'P0002';
  end if;
  -- The buyer may have deleted their account in the meantime: keep the fiscal record, grant nothing.
  select id into v_user from auth.users where id = p_user_id;

  select greatest(now(), coalesce(max(expires_at), now())) into v_from
  from public.entitlements
  where user_id = v_user and scope = 'course' and course_id = p_course_id and expires_at > now();
  v_until := coalesce(v_from, now()) + make_interval(months => p_months);

  insert into public.purchases (user_id, course_id, course_title, stripe_checkout_session_id, stripe_payment_intent_id,
                                amount_total, currency, customer_email, access_until)
  values (v_user, p_course_id, v_title, p_session_id, p_payment_intent_id, p_amount_total, coalesce(p_currency, 'eur'),
          p_customer_email, v_until)
  returning id into v_id;

  if v_user is not null then
    insert into public.entitlements (user_id, scope, course_id, source, starts_at, expires_at, purchase_id)
    values (v_user, 'course', p_course_id, 'purchase', now(), v_until, v_id);
  end if;

  return jsonb_build_object('purchase_id', v_id, 'access_until', v_until, 'created', true);
end $$;

-- A refund (from the Stripe dashboard) ends the access that the purchase gave.
create or replace function public.refund_course_purchase(p_payment_intent_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  update public.purchases set refunded_at = coalesce(refunded_at, now())
  where stripe_payment_intent_id = p_payment_intent_id
  returning id into v_id;
  if v_id is null then
    return false;
  end if;
  update public.entitlements set expires_at = least(coalesce(expires_at, now()), now()) where purchase_id = v_id;
  return true;
end $$;

revoke execute on function public.fulfill_course_purchase(text, text, uuid, uuid, integer, text, text, integer) from public, anon, authenticated;
revoke execute on function public.refund_course_purchase(text) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.fulfill_course_purchase(text, text, uuid, uuid, integer, text, text, integer) to service_role;
    grant execute on function public.refund_course_purchase(text) to service_role;
    grant select on public.purchases to service_role;
  end if;
end $$;
grant select on public.purchases to authenticated;
