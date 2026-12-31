-- Invite a friend: a friend who comes in through a personal link gets a discount on the first course; the inviter
-- gets a credit for a next course once that friend has paid. Amounts are in cents. Only the server (service role)
-- reads and writes these tables: no policies, so students never see who used their link.

create table public.referral_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[a-z0-9]{8}$'),
  created_at timestamptz not null default now()
);

create table public.referrals (
  referred_id uuid primary key references auth.users (id) on delete cascade,
  referrer_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (referred_id <> referrer_id)
);
create index referrals_referrer on public.referrals (referrer_id);

create table public.referral_credits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount integer not null default 500 check (amount > 0),
  -- The friend's first purchase that earned this credit: at most one credit per purchase.
  source_purchase_id uuid not null unique references public.purchases (id) on delete cascade,
  used_purchase_id uuid references public.purchases (id) on delete set null,
  revoked_at timestamptz,
  expires_at timestamptz not null default now() + interval '12 months',
  created_at timestamptz not null default now()
);
create index referral_credits_user on public.referral_credits (user_id);

alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_credits enable row level security;
revoke all on public.referral_codes, public.referrals, public.referral_credits from anon, authenticated;

-- Whether this person ever bought a course, also with an earlier, deleted account.
create or replace function public.has_bought(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.purchases p
    where p.user_id = p_user or lower(p.customer_email) = (select lower(u.email) from auth.users u where u.id = p_user)
  );
$$;

-- The personal code of a student, made on first use (no letters or digits that look alike).
create or replace function public.referral_code(p_user uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_chars constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  v_code text;
begin
  loop
    select c.code into v_code from public.referral_codes c where c.user_id = p_user;
    if v_code is not null then return v_code; end if;
    select string_agg(substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1), '') into v_code from generate_series(1, 8);
    insert into public.referral_codes (user_id, code) values (p_user, v_code) on conflict do nothing;
  end loop;
end $$;

-- Links a student who has not bought anything yet to the inviter. The first link counts; nobody can invite
-- themselves, and two students cannot invite each other. True when the student has a valid invitation afterwards.
create or replace function public.claim_referral(p_user uuid, p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_referrer uuid;
begin
  select c.user_id into v_referrer from public.referral_codes c where c.code = lower(trim(p_code));
  if v_referrer is null or v_referrer = p_user or public.has_bought(p_user) then return false; end if;
  if exists (select 1 from public.referrals r where r.referred_id = v_referrer and r.referrer_id = p_user) then return false; end if;
  insert into public.referrals (referred_id, referrer_id) values (p_user, v_referrer) on conflict do nothing;
  return true;
end $$;

-- The discount for the next purchase: 500 for an invited friend's first course plus the oldest credits, 1000 at most.
create or replace function public.referral_discount(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with friend as (
    select case when exists (select 1 from public.referrals r where r.referred_id = p_user) and not public.has_bought(p_user) then 500 else 0 end as amount
  ), open as (
    select c.id, c.amount, sum(c.amount) over (order by c.expires_at, c.id) as running
    from public.referral_credits c
    where c.user_id = p_user and c.used_purchase_id is null and c.revoked_at is null and c.expires_at > now()
  ), chosen as (
    select o.* from open o, friend f where o.running + f.amount <= 1000
  )
  select jsonb_build_object(
    'friend', (select f.amount from friend f),
    'credit', (select coalesce(sum(c.amount), 0) from chosen c),
    'credit_ids', (select coalesce(jsonb_agg(c.id), '[]') from chosen c),
    'balance', (select coalesce(sum(o.amount), 0) from open o),
    'invited', (select count(*) from public.referral_credits c where c.user_id = p_user and c.revoked_at is null)
  );
$$;

-- After a paid checkout: marks the credits used in it and gives the inviter a credit for a friend's first purchase.
-- Safe to call more than once for the same checkout session.
create or replace function public.settle_referral(p_session_id text, p_credit_ids uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v public.purchases;
begin
  select * into v from public.purchases p where p.stripe_checkout_session_id = p_session_id;
  if v.id is null then raise exception 'purchase_not_found' using errcode = 'P0002'; end if;
  if v.user_id is null or v.refunded_at is not null then return; end if;

  update public.referral_credits c set used_purchase_id = v.id
  where c.id = any(p_credit_ids) and c.user_id = v.user_id and c.used_purchase_id is null;

  if not exists (select 1 from public.purchases p where p.user_id = v.user_id and p.id <> v.id and (p.created_at, p.id) < (v.created_at, v.id)) then
    insert into public.referral_credits (user_id, source_purchase_id)
    select r.referrer_id, v.id from public.referrals r where r.referred_id = v.user_id
    on conflict do nothing;
  end if;
end $$;

-- A refund takes back an unused credit it earned, and returns the credits that were spent on it.
create or replace function public.referral_refund() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.referral_credits c set revoked_at = now() where c.source_purchase_id = new.id and c.used_purchase_id is null and c.revoked_at is null;
  update public.referral_credits c set used_purchase_id = null where c.used_purchase_id = new.id;
  return null;
end $$;
create trigger purchases_referral_refund after update of refunded_at on public.purchases
  for each row when (old.refunded_at is null and new.refunded_at is not null) execute function public.referral_refund();

revoke execute on function public.has_bought(uuid), public.referral_code(uuid), public.claim_referral(uuid, text),
  public.referral_discount(uuid), public.settle_referral(text, uuid[]), public.referral_refund() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.referral_code(uuid), public.claim_referral(uuid, text), public.referral_discount(uuid),
      public.settle_referral(text, uuid[]) to service_role;
    grant select on public.referral_codes to service_role;
  end if;
end $$;
