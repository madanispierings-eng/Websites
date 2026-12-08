-- Look back at a finished session ("Tentamen inzien" on the progress page). The review that
-- finish_practice_session returns at hand-in is now its own read-only function, so the same review can be
-- opened again later without touching the session or its attempts. finish_practice_session keeps its
-- behaviour: it closes the session and then returns this review.
create or replace function public.practice_session_review(p_session_id uuid)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_session public.practice_sessions;
  v_review jsonb;
begin
  select * into v_session from public.practice_sessions where id = p_session_id and user_id = v_user;
  if not found then
    raise exception 'session_not_found' using errcode = 'P0002';
  end if;
  if v_session.finished_at is null then
    raise exception 'session_not_finished' using errcode = '22023';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
      'question_id', s.qid,
      'selected_option_id', a.selected_option_id,
      'response', a.response,
      'is_correct', coalesce(a.is_correct, false),
      'score', a.score,
      'max_score', q.points,
      'needs_grading', a.id is not null and a.score is null,
      'used_hint', coalesce(a.used_hint, false),
      'attempts', coalesce(a.attempts, 0),
      'correct_option_id', k.correct_option_id,
      'answer', coalesce(k.answer, '{}'::jsonb),
      'explanation', k.explanation,
      'concept', k.concept,
      'option_feedback', k.option_feedback
    ) order by s.ord), '[]'::jsonb)
  into v_review
  from unnest(v_session.question_ids) with ordinality as s(qid, ord)
  join public.questions q on q.id = s.qid
  left join public.question_attempts a on a.session_id = p_session_id and a.question_id = s.qid
  left join public.question_answer_keys k on k.question_id = s.qid;

  return jsonb_build_object(
    'mode', v_session.mode,
    'exam_id', v_session.exam_id,
    'finished_at', v_session.finished_at,
    'question_ids', to_jsonb(v_session.question_ids),
    'total', coalesce(array_length(v_session.question_ids, 1), 0),
    'answered', (select count(*) from public.question_attempts where session_id = p_session_id),
    'correct', (select count(*) from public.question_attempts where session_id = p_session_id and is_correct),
    'with_hint', (select count(*) from public.question_attempts where session_id = p_session_id and is_correct and used_hint),
    'points', (select coalesce(sum(points), 0) from public.questions where id = any (v_session.question_ids)),
    'scored', (select coalesce(sum(score), 0) from public.question_attempts where session_id = p_session_id),
    'review', v_review
  );
end $$;

revoke execute on function public.practice_session_review(uuid) from public, anon, authenticated;
grant execute on function public.practice_session_review(uuid) to authenticated;

create or replace function public.finish_practice_session(p_session_id uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
begin
  perform 1 from public.practice_sessions where id = p_session_id and user_id = v_user;
  if not found then
    raise exception 'session_not_found' using errcode = 'P0002';
  end if;

  update public.practice_sessions set finished_at = coalesce(finished_at, now()) where id = p_session_id;
  update public.question_attempts set final = true, used_hint = true where session_id = p_session_id and not final;

  return public.practice_session_review(p_session_id);
end $$;
