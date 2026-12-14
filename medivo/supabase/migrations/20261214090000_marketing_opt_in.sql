-- Marketing e-mail consent (AVG / Telecommunicatiewet art. 11.7): opt-in only, never pre-ticked.
-- Set at registration via the sign-up metadata, and changeable by the student on the dashboard.
alter table public.profiles
  add column marketing_opt_in boolean not null default false,
  add column marketing_opt_in_at timestamptz;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_opt boolean := coalesce(new.raw_user_meta_data ->> 'marketing_opt_in', '') = 'true';
begin
  insert into public.profiles (id, full_name, marketing_opt_in, marketing_opt_in_at)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), v_opt, case when v_opt then now() end);
  return new;
end $$;

-- Record when consent was given (or cleared when withdrawn), whoever changes the flag.
create or replace function public.profiles_marketing_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.marketing_opt_in is distinct from old.marketing_opt_in then
    new.marketing_opt_in_at := case when new.marketing_opt_in then now() end;
  end if;
  return new;
end $$;

create trigger profiles_marketing_stamp
  before update of marketing_opt_in on public.profiles
  for each row execute function public.profiles_marketing_stamp();

grant update (marketing_opt_in) on public.profiles to authenticated;
