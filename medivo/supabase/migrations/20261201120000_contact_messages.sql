-- Contact form: visitors (logged in or not) send a question; only admins can read and handle them.
-- Inserts go through submit_contact_message(), which validates the input and limits how often one
-- e-mail address (and the form as a whole) can send, so the table cannot be flooded directly.

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text not null check (char_length(subject) between 2 and 160),
  message text not null check (char_length(message) between 10 and 5000),
  user_id uuid references auth.users (id) on delete set null,
  handled_at timestamptz
);

create index contact_messages_created_idx on public.contact_messages (created_at desc);
create index contact_messages_email_idx on public.contact_messages (lower(email), created_at desc);

alter table public.contact_messages enable row level security;

create policy "admins read contact messages" on public.contact_messages
  for select using (public.is_admin());
create policy "admins update contact messages" on public.contact_messages
  for update using (public.is_admin()) with check (public.is_admin());
create policy "admins delete contact messages" on public.contact_messages
  for delete using (public.is_admin());

create or replace function public.submit_contact_message(p_name text, p_email text, p_subject text, p_message text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
begin
  if (select count(*) from public.contact_messages
       where lower(email) = v_email and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'too many messages' using errcode = 'P0001', hint = 'rate_limited';
  end if;
  if (select count(*) from public.contact_messages where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'too many messages' using errcode = 'P0001', hint = 'rate_limited';
  end if;
  insert into public.contact_messages (name, email, subject, message, user_id)
  values (trim(p_name), v_email, trim(p_subject), trim(p_message), auth.uid());
end;
$$;

revoke all on function public.submit_contact_message(text, text, text, text) from public;
grant execute on function public.submit_contact_message(text, text, text, text) to anon, authenticated;
