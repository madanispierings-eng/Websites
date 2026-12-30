-- People the owner does not want as a customer: registering is refused, so no purchase can follow either.
-- The entries themselves are personal data and live only in the database, never in this repository.
-- No policies: only the server (service role) can read or change the list.
create table public.blocked_signups (
  id uuid primary key default gen_random_uuid(),
  -- name: letters only, matched anywhere in the full name or in the part of the address before the @.
  -- email: a full address. domain: the part after the @.
  kind text not null check (kind in ('name', 'email', 'domain')),
  value text not null check (value = lower(value) and (kind <> 'name' or value ~ '^[a-z]{8,}$')),
  created_at timestamptz not null default now(),
  unique (kind, value)
);
alter table public.blocked_signups enable row level security;
revoke all on public.blocked_signups from anon, authenticated;

create or replace function public.refuse_blocked_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(coalesce(new.email, ''));
  v_name text := regexp_replace(lower(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '[^a-z]', '', 'g');
  v_local text := regexp_replace(split_part(v_email, '@', 1), '[^a-z]', '', 'g');
begin
  if exists (
    select 1 from blocked_signups b
    where (b.kind = 'name' and (position(b.value in v_name) > 0 or position(b.value in v_local) > 0))
       or (b.kind = 'email' and b.value = v_email)
       or (b.kind = 'domain' and b.value = split_part(v_email, '@', 2))
  ) then
    raise exception 'signup refused';
  end if;
  return new;
end $$;
revoke all on function public.refuse_blocked_signup() from public, anon, authenticated;

create trigger refuse_blocked_signup
  before insert on auth.users
  for each row execute function public.refuse_blocked_signup();
