-- Reviews: every student with access to a course (a purchase, a program entitlement or admin) may review it,
-- not only students with a purchase row for that one course.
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
  if not public.has_course_access(p_course_id) then
    raise exception 'no access' using errcode = '42501', hint = 'no_purchase';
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
