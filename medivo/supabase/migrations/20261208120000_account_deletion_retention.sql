-- AVG: a student can delete their own account, and contact messages are removed 12 months after they were
-- handled, as the privacy statement promises.

-- Deleting the auth user removes the profile, progress, attempts, bookmarks and entitlements with it
-- (all reference auth.users on delete cascade); contact messages keep only the text (user_id set null) until
-- the retention job removes them. Payment records stay in Stripe for the fiscal retention period.
-- Admin accounts cannot delete themselves here (they are referenced as reviewer of published content), and
-- an account with a running subscription must cancel it first so Stripe does not keep charging.
create or replace function public.delete_my_account()
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if public.is_admin() then
    raise exception 'admin_account' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.subscriptions
    where user_id = v_user and status in ('active', 'trialing', 'past_due') and not coalesce(cancel_at_period_end, false)
  ) then
    raise exception 'active_subscription' using errcode = '22023';
  end if;
  delete from auth.users where id = v_user;
end $$;

revoke execute on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- Contact messages: removed 12 months after they were marked as handled.
create or replace function public.purge_old_contact_messages()
returns integer
language plpgsql security definer set search_path = public as $$
declare
  n integer;
begin
  delete from public.contact_messages where handled_at < now() - interval '12 months';
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.purge_old_contact_messages() from public, anon, authenticated;

-- Run it daily with pg_cron where available (Supabase); a plain Postgres without pg_cron skips this.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    execute $q$select cron.schedule('purge-old-contact-messages', '17 3 * * *', 'select public.purge_old_contact_messages()')$q$;
  end if;
end $$;
