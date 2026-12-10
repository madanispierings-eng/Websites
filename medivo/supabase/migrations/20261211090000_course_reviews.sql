-- Course reviews: a student who bought a course can leave one review of it (a grade from 1 to 10 and an
-- optional text), and change it later. Reviews are never shown on the site automatically: an admin reads
-- them and only those with the student's permission to publish may be used, after approval.
-- Writes go through submit_course_review(), which checks the purchase.

create table public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  rating smallint not null check (rating between 1 and 10),
  body text check (body is null or char_length(body) between 1 and 2000),
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  may_publish boolean not null default false,
  status text not null default 'nieuw' check (status in ('nieuw', 'goedgekeurd', 'afgewezen')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index course_reviews_created on public.course_reviews (created_at desc);

alter table public.course_reviews enable row level security;
create policy "students read own reviews" on public.course_reviews for select using (user_id = auth.uid());
create policy "admins read reviews" on public.course_reviews for select using (public.is_admin());
create policy "admins update reviews" on public.course_reviews for update using (public.is_admin()) with check (public.is_admin());
create policy "admins delete reviews" on public.course_reviews for delete using (public.is_admin());

-- Saves the caller's review of a course they bought (a paid, not refunded purchase). A changed review is
-- read again: its status goes back to 'nieuw'.
create or replace function public.submit_course_review(
  p_course_id uuid, p_rating integer, p_body text, p_display_name text, p_may_publish boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_body text := nullif(trim(coalesce(p_body, '')), '');
  v_name text := nullif(trim(coalesce(p_display_name, '')), '');
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.purchases
    where user_id = v_user and course_id = p_course_id and refunded_at is null
  ) then
    raise exception 'no purchase' using errcode = '42501', hint = 'no_purchase';
  end if;
  insert into public.course_reviews (user_id, course_id, rating, body, display_name, may_publish)
  values (v_user, p_course_id, p_rating, v_body, v_name, coalesce(p_may_publish, false))
  on conflict (user_id, course_id) do update
    set rating = excluded.rating, body = excluded.body, display_name = excluded.display_name,
        may_publish = excluded.may_publish, status = 'nieuw', updated_at = now();
end;
$$;

revoke all on function public.submit_course_review(uuid, integer, text, text, boolean) from public, anon;
grant execute on function public.submit_course_review(uuid, integer, text, text, boolean) to authenticated;
