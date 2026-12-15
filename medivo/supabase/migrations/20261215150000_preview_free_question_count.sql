-- Number of free practice questions in a topic, for the "Gratis kijkje" heading. Visitors without an
-- account cannot read the questions table, so the count comes from this definer function. It only
-- reveals a count of free, published, non-exam questions in a published course.
create or replace function public.free_question_count(p_topic_id uuid)
returns bigint
language sql stable security definer set search_path = public as $$
  select count(*)
  from public.questions q
  join public.courses c on c.id = q.course_id and c.status = 'published'
  where q.topic_id = p_topic_id and q.status = 'published' and q.exam_id is null and not q.is_premium;
$$;

revoke execute on function public.free_question_count(uuid) from public;
grant execute on function public.free_question_count(uuid) to anon, authenticated;
