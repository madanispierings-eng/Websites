-- Approved reviews that the student allowed us to publish, for the public site. Only the text, rating,
-- chosen display name and course are exposed; never who wrote it.
create or replace function public.published_reviews(p_course_id uuid default null)
returns table (id uuid, course_id uuid, course_title text, rating integer, body text, display_name text, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select r.id, r.course_id, c.title, r.rating, r.body, r.display_name, r.created_at
    from public.course_reviews r
    join public.courses c on c.id = r.course_id
   where r.status = 'goedgekeurd' and r.may_publish and r.body is not null
     and (p_course_id is null or r.course_id = p_course_id)
   order by r.created_at desc
   limit 50;
$$;

revoke all on function public.published_reviews(uuid) from public;
grant execute on function public.published_reviews(uuid) to anon, authenticated;
