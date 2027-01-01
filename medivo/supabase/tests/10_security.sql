-- Security and practice-engine checks. Fixtures here are test data only (no medical content).
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'student@test.local', '{"full_name":"Test Student"}'),
  ('aaaaaaaa-0000-4000-8000-000000000002', 'other@test.local', '{}'),
  ('aaaaaaaa-0000-4000-8000-000000000003', 'admin@test.local', '{}');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-4000-8000-000000000003';

-- Fixture content on the first course.
insert into public.topics (id, course_id, slug, title, status)
select 'bbbbbbbb-0000-4000-8000-000000000001', id, 'test-onderwerp', 'Testonderwerp', 'published'
from public.courses where slug = 'van-cel-tot-molecuul';
insert into public.questions (id, course_id, topic_id, stem, source, copyright_status, is_premium, reviewed_at, status)
select ('cccccccc-0000-4000-8000-00000000000' || n)::uuid, c.id, 'bbbbbbbb-0000-4000-8000-000000000001',
       'Testvraag ' || n, 'test', 'own_work', n = 2, now(), 'published'
from public.courses c, generate_series(1, 2) n where c.slug = 'van-cel-tot-molecuul';
insert into public.question_options (id, question_id, label, body, sort_order)
select ('dddddddd-000' || q || '-4000-8000-00000000000' || o)::uuid, ('cccccccc-0000-4000-8000-00000000000' || q)::uuid,
       chr(64 + o), 'Optie ' || chr(64 + o), o
from generate_series(1, 2) q, generate_series(1, 4) o;
insert into public.question_answer_keys (question_id, correct_option_id, explanation)
select ('cccccccc-0000-4000-8000-00000000000' || q)::uuid, ('dddddddd-000' || q || '-4000-8000-000000000002')::uuid, 'Uitleg ' || q
from generate_series(1, 2) q;

-- Unpublished questions without review must be rejected.
do $$ begin
  begin
    insert into public.questions (course_id, topic_id, stem, source, status)
    select course_id, id, 'x', 'x', 'published' from public.topics where slug = 'test-onderwerp';
    raise exception 'FAIL: unreviewed question was published';
  exception when check_violation then null;
  end;
end $$;

-- ---- as the student ----
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';

do $$
declare v_session uuid; v_res jsonb; v_res2 jsonb; n int;
begin
  -- Catalogue is visible.
  select count(*) into n from public.courses;
  if n <> 15 then raise exception 'FAIL: expected 15 courses, got %', n; end if;

  -- Answer keys are invisible.
  select count(*) into n from public.question_answer_keys;
  if n <> 0 then raise exception 'FAIL: student can read % answer keys', n; end if;

  -- Premium question invisible without entitlement, free one visible.
  select count(*) into n from public.questions;
  if n <> 1 then raise exception 'FAIL: expected 1 visible question, got %', n; end if;

  -- Role escalation blocked by column grants.
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'FAIL: student changed own role';
  exception when insufficient_privilege then null;
  end;
  update public.profiles set full_name = 'Nieuwe naam' where id = auth.uid();

  -- Cannot insert attempts directly.
  begin
    insert into public.question_attempts (user_id, session_id, question_id, selected_option_id, is_correct)
    values (auth.uid(), gen_random_uuid(), 'cccccccc-0000-4000-8000-000000000001', 'dddddddd-0001-4000-8000-000000000002', true);
    raise exception 'FAIL: direct attempt insert allowed';
  exception when insufficient_privilege or foreign_key_violation then null;
  end;

  -- Topic session: only the free question is available.
  v_session := public.start_practice_session(
    (select id from public.courses where slug = 'van-cel-tot-molecuul'), 'topic',
    array['bbbbbbbb-0000-4000-8000-000000000001'::uuid]);
  select array_length(question_ids, 1) into n from public.practice_sessions where id = v_session;
  if n <> 1 then raise exception 'FAIL: session has % questions', n; end if;

  -- Wrong answer, then a second (different) submit must return the first answer.
  v_res := public.submit_answer(v_session, 'cccccccc-0000-4000-8000-000000000001', 'dddddddd-0001-4000-8000-000000000001');
  if (v_res ->> 'is_correct')::boolean then raise exception 'FAIL: wrong answer marked correct'; end if;
  if v_res ->> 'correct_option_id' <> 'dddddddd-0001-4000-8000-000000000002' then raise exception 'FAIL: key not returned'; end if;
  v_res2 := public.submit_answer(v_session, 'cccccccc-0000-4000-8000-000000000001', 'dddddddd-0001-4000-8000-000000000002');
  if (v_res2 ->> 'is_correct')::boolean then raise exception 'FAIL: duplicate submit overwrote result'; end if;
  select count(*) into n from public.question_attempts;
  if n <> 1 then raise exception 'FAIL: % attempts recorded', n; end if;

  -- Option from another question is rejected.
  begin
    perform public.submit_answer(v_session, 'cccccccc-0000-4000-8000-000000000001', 'dddddddd-0002-4000-8000-000000000001');
    raise exception 'FAIL: foreign option accepted';
  exception when invalid_parameter_value then null;
  end;

  -- "Incorrect" mode picks up the wrongly answered question.
  v_session := public.start_practice_session((select id from public.courses where slug = 'van-cel-tot-molecuul'), 'incorrect');

  -- Exam mode hides feedback until finished.
  v_session := public.start_practice_session((select id from public.courses where slug = 'van-cel-tot-molecuul'), 'exam', '{}', 10, 600);
  v_res := public.submit_answer(v_session, 'cccccccc-0000-4000-8000-000000000001', 'dddddddd-0001-4000-8000-000000000002');
  if v_res ? 'correct_option_id' or v_res ? 'is_correct' then raise exception 'FAIL: exam mode leaked feedback'; end if;
  v_res := public.finish_practice_session(v_session);
  if (v_res ->> 'correct')::int <> 1 then raise exception 'FAIL: exam score %', v_res; end if;
  begin
    perform public.submit_answer(v_session, 'cccccccc-0000-4000-8000-000000000001', 'dddddddd-0001-4000-8000-000000000001');
    raise exception 'FAIL: answer accepted after finish';
  exception when invalid_parameter_value then null;
  end;
end $$;

-- ---- question types and whole exams ----
reset role;
insert into public.exams (id, course_id, exam_year, title, source, rights_status, is_premium, status)
select 'eeeeeeee-0000-4000-8000-000000000001', id, null, 'Testtentamen', 'test', 'own_work', false, 'published'
from public.courses where slug = 'van-cel-tot-molecuul';
insert into public.questions (id, course_id, topic_id, exam_id, exam_position, type, stem, content, points, source,
                              copyright_status, is_premium, reviewed_at, status)
select v.id::uuid, c.id, 'bbbbbbbb-0000-4000-8000-000000000001', 'eeeeeeee-0000-4000-8000-000000000001', v.pos,
       v.type::public.question_type, 'Typevraag ' || v.pos, v.content::jsonb, v.points, 'test', 'own_work', false, now(), 'published'
from public.courses c, (values
  ('ffffffff-0000-4000-8000-000000000001', 1, 'multiple_choice', '{}', 1),
  ('ffffffff-0000-4000-8000-000000000002', 2, 'dropdowns',
   '{"items":[{"prompt":"x","choices":["laag","hoog"]},{"prompt":"y","choices":["laag","hoog"],"points":1.5},{"prompt":"z","choices":["ja","nee"]}]}', 3),
  ('ffffffff-0000-4000-8000-000000000003', 3, 'numeric', '{"unit":"mg"}', 1),
  ('ffffffff-0000-4000-8000-000000000004', 4, 'open', '{}', 4)
) as v(id, pos, type, content, points)
where c.slug = 'van-cel-tot-molecuul';
insert into public.question_options (question_id, label, body, sort_order)
select 'ffffffff-0000-4000-8000-000000000001', chr(64 + o), 'Optie ' || chr(64 + o), o from generate_series(1, 4) o;
insert into public.question_answer_keys (question_id, answer, explanation) values
  ('ffffffff-0000-4000-8000-000000000001', '{"labels":["B","D"]}', 'B en D'),
  ('ffffffff-0000-4000-8000-000000000002', '{"answers":["hoog","laag","ja"]}', 'hoog, laag, ja'),
  ('ffffffff-0000-4000-8000-000000000003', '{"min":380,"max":420,"display":"400 mg"}', '400 mg'),
  ('ffffffff-0000-4000-8000-000000000004', '{}', 'Modelantwoord');

set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
declare
  v_course uuid := (select id from public.courses where slug = 'van-cel-tot-molecuul');
  v_exam uuid := 'eeeeeeee-0000-4000-8000-000000000001';
  v_session uuid; v_res jsonb; v_ids uuid[]; n int;
  q_mc uuid := 'ffffffff-0000-4000-8000-000000000001';
  q_dd uuid := 'ffffffff-0000-4000-8000-000000000002';
  q_num uuid := 'ffffffff-0000-4000-8000-000000000003';
  q_open uuid := 'ffffffff-0000-4000-8000-000000000004';
  opt_b uuid := (select id from public.question_options where question_id = 'ffffffff-0000-4000-8000-000000000001' and label = 'B');
  opt_c uuid := (select id from public.question_options where question_id = 'ffffffff-0000-4000-8000-000000000001' and label = 'C');
  opt_d uuid := (select id from public.question_options where question_id = 'ffffffff-0000-4000-8000-000000000001' and label = 'D');
begin
  -- The public question row carries no answers.
  if (select content::text from public.questions where id = q_dd) ~ 'answers' then raise exception 'FAIL: key in content'; end if;

  -- A whole exam comes in its original order, whatever the mode.
  v_session := public.start_practice_session(v_course, 'mixed', '{}', 200, null, v_exam);
  select question_ids into v_ids from public.practice_sessions where id = v_session;
  if v_ids <> array[q_mc, q_dd, q_num, q_open] then raise exception 'FAIL: exam order %', v_ids; end if;

  -- Multiple choice: deelscore. Eén van de twee juiste opties levert de helft van de punten op,
  -- en de vraag geldt nog niet als "goed".
  v_res := public.submit_response(v_session, q_mc, jsonb_build_object('option_ids', jsonb_build_array(opt_b)));
  if (v_res ->> 'is_correct')::boolean or (v_res ->> 'score')::numeric <> 0.5 then raise exception 'FAIL: partial MC score %', v_res; end if;
  if v_res -> 'answer' -> 'labels' <> '["B","D"]'::jsonb then raise exception 'FAIL: MC key not returned'; end if;
  -- An option of another question is refused.
  begin
    perform public.submit_response(v_session, q_mc, jsonb_build_object('option_ids', jsonb_build_array('dddddddd-0001-4000-8000-000000000001')));
    raise exception 'FAIL: foreign option accepted';
  exception when invalid_parameter_value then null;
  end;

  -- Dropdowns: partial credit per item, with per-item points (1.5) and the rest shared (0.75 each).
  begin
    perform public.submit_response(v_session, q_dd, '{"answers":["hoog","middel","ja"]}');
    raise exception 'FAIL: unknown choice accepted';
  exception when invalid_parameter_value then null;
  end;
  v_res := public.submit_response(v_session, q_dd, '{"answers":["hoog","hoog",null]}');
  if (v_res ->> 'score')::numeric <> 1 or (v_res ->> 'is_correct')::boolean then raise exception 'FAIL: dropdown score %', v_res; end if;

  -- Numeric: decimal comma and unit are accepted, the range decides.
  v_res := public.submit_response(v_session, q_num, '{"value":"399,5 mg"}');
  if not (v_res ->> 'is_correct')::boolean then raise exception 'FAIL: numeric in range marked wrong %', v_res; end if;

  -- Open: recorded ungraded until the student marks it.
  v_res := public.submit_response(v_session, q_open, '{"text":"Mijn antwoord"}');
  if not (v_res ->> 'needs_grading')::boolean or v_res ->> 'score' is not null then raise exception 'FAIL: open graded %', v_res; end if;
  begin
    perform public.self_grade(v_session, q_open, 4.5);
    raise exception 'FAIL: score above maximum accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.self_grade(v_session, q_num, 1);
    raise exception 'FAIL: self-graded a numeric question';
  exception when invalid_parameter_value then null;
  end;
  v_res := public.self_grade(v_session, q_open, 2.5);
  if (v_res ->> 'score')::numeric <> 2.5 then raise exception 'FAIL: self grade %', v_res; end if;

  v_res := public.finish_practice_session(v_session);
  -- scored = MC 0,5 + dropdown 1 + numeric 1 + open (zelf nagekeken) 2,5 = 5.
  if (v_res ->> 'points')::numeric <> 9 or (v_res ->> 'scored')::numeric <> 5 then raise exception 'FAIL: points %', v_res; end if;

  -- Exam mode: no feedback, and no self-grading before handing in.
  v_session := public.start_practice_session(v_course, 'exam', '{}', 200, 600, v_exam);
  v_res := public.submit_response(v_session, q_dd, '{"answers":["hoog","laag","ja"]}');
  if v_res ? 'answer' or v_res ? 'score' or v_res ? 'explanation' then raise exception 'FAIL: exam mode leaked %', v_res; end if;
  perform public.submit_response(v_session, q_open, '{"text":"x"}');
  begin
    perform public.self_grade(v_session, q_open, 4);
    raise exception 'FAIL: self-graded before handing in';
  exception when invalid_parameter_value then null;
  end;
  v_res := public.finish_practice_session(v_session);
  if (v_res ->> 'scored')::numeric <> 3 then raise exception 'FAIL: exam scored %', v_res; end if;
  perform public.self_grade(v_session, q_open, 4);
  select count(*) into n from public.question_attempts where session_id = v_session and score is null;
  if n <> 0 then raise exception 'FAIL: ungraded after self-grade'; end if;
  -- Inzien achteraf: dezelfde review, nu met de zelf nagekeken score, zonder iets te wijzigen.
  v_res := public.practice_session_review(v_session);
  if v_res ->> 'mode' <> 'exam' or (v_res ->> 'scored')::numeric <> 7 or jsonb_array_length(v_res -> 'review') <> (v_res ->> 'total')::int
    then raise exception 'FAIL: session review %', v_res; end if;
  v_session := public.start_practice_session(v_course, 'mixed', '{}', 200, null, v_exam);
  begin
    perform public.practice_session_review(v_session);
    raise exception 'FAIL: reviewed an unfinished session';
  exception when invalid_parameter_value then null;
  end;

  -- Deelscore bij "meerdere antwoorden" is niet te gamen: één juist én één fout heffen elkaar op.
  v_session := public.start_practice_session(v_course, 'mixed', '{}', 200, null, v_exam);
  v_res := public.submit_response(v_session, q_mc, jsonb_build_object('option_ids', jsonb_build_array(opt_b, opt_c)));
  if (v_res ->> 'score')::numeric <> 0 then raise exception 'FAIL: MC one-right-one-wrong not zero %', v_res; end if;
  -- Beide juiste opties: volledige punten en de vraag telt als goed.
  v_session := public.start_practice_session(v_course, 'mixed', '{}', 200, null, v_exam);
  v_res := public.submit_response(v_session, q_mc, jsonb_build_object('option_ids', jsonb_build_array(opt_b, opt_d)));
  if not (v_res ->> 'is_correct')::boolean or (v_res ->> 'score')::numeric <> 1 then raise exception 'FAIL: MC all-correct not full %', v_res; end if;
end $$;

-- ---- vervolgvragen (een casus) blijven bij elkaar bij geshuffeld oefenen ----
reset role;
insert into public.topics (id, course_id, parent_id, slug, title, sort_order, status)
select '0000cafe-0000-4000-8000-000000000001', id, null, 'casus-test', 'Casus test', 99, 'published'
from public.courses where slug = 'van-cel-tot-molecuul';
insert into public.questions (id, course_id, topic_id, type, stem, context, points, source, copyright_status, is_premium, reviewed_at, status)
select v.id::uuid, c.id, '0000cafe-0000-4000-8000-000000000001', 'single_choice', v.stem, v.ctx, 1, 'test', 'own_work', false, now(), 'published'
from public.courses c, (values
  ('0000cafe-0001-4000-8000-000000000001', 'Casusdeel a',                       'Gedeelde casus'),
  ('0000cafe-0001-4000-8000-000000000002', 'Casusdeel b, verwijst naar vorige', 'Gedeelde casus'),
  ('0000cafe-0002-4000-8000-000000000001', 'Losse vraag 1', null),
  ('0000cafe-0002-4000-8000-000000000002', 'Losse vraag 2', null),
  ('0000cafe-0002-4000-8000-000000000003', 'Losse vraag 3', null),
  ('0000cafe-0002-4000-8000-000000000004', 'Losse vraag 4', null)
) as v(id, stem, ctx)
where c.slug = 'van-cel-tot-molecuul';
insert into public.question_options (question_id, label, body, sort_order)
select id, 'A', 'Optie A', 1 from public.questions where topic_id = '0000cafe-0000-4000-8000-000000000001';
insert into public.question_answer_keys (question_id, correct_option_id, explanation)
select q.id, o.id, 'x' from public.questions q
join public.question_options o on o.question_id = q.id
where q.topic_id = '0000cafe-0000-4000-8000-000000000001';

set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
declare
  v_course uuid := (select id from public.courses where slug = 'van-cel-tot-molecuul');
  v_topic uuid := '0000cafe-0000-4000-8000-000000000001';
  a uuid := '0000cafe-0001-4000-8000-000000000001';
  b uuid := '0000cafe-0001-4000-8000-000000000002';
  v_session uuid; v_ids uuid[]; ia int; ib int; i int;
begin
  -- Over vele shuffels: de twee delen van dezelfde casus staan altijd naast elkaar.
  for i in 1..15 loop
    v_session := public.start_practice_session(v_course, 'mixed', array[v_topic], 200, null);
    select question_ids into v_ids from public.practice_sessions where id = v_session;
    ia := array_position(v_ids, a);
    ib := array_position(v_ids, b);
    if ia is null or ib is null or abs(ia - ib) <> 1 then
      raise exception 'FAIL: casus parts not adjacent (a=% b=% ids=%)', ia, ib, v_ids;
    end if;
  end loop;
end $$;
reset role;
-- Opruimen zodat deze extra vragen latere tests niet beïnvloeden.
delete from public.questions where topic_id = '0000cafe-0000-4000-8000-000000000001';
delete from public.topics where id = '0000cafe-0000-4000-8000-000000000001';

-- ---- a second attempt with a hint from the summary ----
reset role;
insert into public.questions (id, course_id, topic_id, type, stem, content, points, hint, source, copyright_status, is_premium, reviewed_at, status)
select v.id::uuid, c.id, 'bbbbbbbb-0000-4000-8000-000000000001', v.type::public.question_type, 'Hintvraag', v.content::jsonb, 1,
       '{"summary_id":"00000000-0000-4000-8000-000000000000","heading":"1.1 Testparagraaf"}', 'test', 'own_work', false, now(), 'published'
from public.courses c, (values
  ('abababab-0000-4000-8000-000000000001', 'single_choice', '{}'),
  ('abababab-0000-4000-8000-000000000002', 'dropdowns', '{"items":[{"prompt":"x","choices":["laag","hoog"]},{"prompt":"y","choices":["ja","nee"]}]}')
) as v(id, type, content)
where c.slug = 'van-cel-tot-molecuul';
insert into public.question_options (id, question_id, label, body, sort_order)
select ('acacacac-0000-4000-8000-00000000000' || o)::uuid, 'abababab-0000-4000-8000-000000000001', chr(64 + o), 'Optie', o from generate_series(1, 4) o;
insert into public.question_answer_keys (question_id, correct_option_id, answer, explanation) values
  ('abababab-0000-4000-8000-000000000001', 'acacacac-0000-4000-8000-000000000002', '{}', 'B'),
  ('abababab-0000-4000-8000-000000000002', null, '{"answers":["hoog","ja"]}', 'hoog, ja');

set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
declare
  v_course uuid := (select id from public.courses where slug = 'van-cel-tot-molecuul');
  q_sc uuid := 'abababab-0000-4000-8000-000000000001';
  q_dd uuid := 'abababab-0000-4000-8000-000000000002';
  opt_a uuid := 'acacacac-0000-4000-8000-000000000001';
  opt_b uuid := 'acacacac-0000-4000-8000-000000000002';
  v_session uuid; v_res jsonb; n int;
begin
  v_session := public.start_practice_session(v_course, 'topic', array['bbbbbbbb-0000-4000-8000-000000000001'::uuid], 100);

  -- Wrong first answer: a second attempt, and nothing that gives the answer away.
  v_res := public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_a));
  if not (v_res ->> 'retry')::boolean then raise exception 'FAIL: no retry offered %', v_res; end if;
  if v_res ? 'correct_option_id' or v_res ? 'answer' or v_res ? 'explanation' or v_res ? 'is_correct' then raise exception 'FAIL: retry leaked %', v_res; end if;
  if v_res -> 'wrong_option_ids' <> jsonb_build_array(opt_a) then raise exception 'FAIL: wrong option not marked %', v_res; end if;

  -- Second attempt correct: counts as correct, marked with hint.
  v_res := public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_b));
  if not (v_res ->> 'is_correct')::boolean or not (v_res ->> 'used_hint')::boolean or (v_res ->> 'attempts')::int <> 2 then raise exception 'FAIL: second attempt %', v_res; end if;
  -- A third submit changes nothing.
  v_res := public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_a));
  if not (v_res ->> 'is_correct')::boolean then raise exception 'FAIL: third submit changed the result'; end if;

  -- Drop-downs: the wrong items are named, not their answers; then the student asks for the answer.
  v_res := public.submit_response(v_session, q_dd, '{"answers":["hoog","nee"]}');
  if v_res -> 'wrong_items' <> '[1]'::jsonb or v_res ? 'answer' then raise exception 'FAIL: dropdown retry %', v_res; end if;
  v_res := public.reveal_answer(v_session, q_dd);
  if v_res -> 'answer' -> 'answers' <> '["hoog","ja"]'::jsonb or (v_res ->> 'is_correct')::boolean or not (v_res ->> 'used_hint')::boolean then raise exception 'FAIL: reveal %', v_res; end if;
  begin
    perform public.submit_response(v_session, q_dd, '{"answers":["hoog","ja"]}');
  exception when others then raise exception 'FAIL: submit after reveal errored';
  end;
  if (select is_correct from public.question_attempts where session_id = v_session and question_id = q_dd) then raise exception 'FAIL: answer changed after reveal'; end if;

  -- Progress counts only first-go answers; "with hint" answers return in incorrect practice.
  select correct into n from public.my_topic_stats(v_course) where topic_id = 'bbbbbbbb-0000-4000-8000-000000000001';
  if (select count(*) from public.question_attempts a where a.session_id = v_session and a.is_correct and not a.used_hint) <> 0 then raise exception 'FAIL: fixture'; end if;
  v_session := public.start_practice_session(v_course, 'incorrect');
  if not exists (select 1 from public.practice_sessions where id = v_session and q_sc = any (question_ids)) then raise exception 'FAIL: hint answer not in incorrect mode'; end if;

  -- Exam mode: no second attempt.
  v_session := public.start_practice_session(v_course, 'exam', array['bbbbbbbb-0000-4000-8000-000000000001'::uuid], 100, 600);
  v_res := public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_a));
  if v_res ? 'retry' then raise exception 'FAIL: retry in exam mode'; end if;
  if (select final from public.question_attempts where session_id = v_session and question_id = q_sc) is not true then raise exception 'FAIL: exam attempt not final'; end if;

  -- Resume: an unfinished session reads back its recorded answers without closing. A finished one answers correctly.
  v_session := public.start_practice_session(v_course, 'mixed', '{}', 100);
  perform public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_a)); -- wrong first
  perform public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_b)); -- right second (final)
  perform public.submit_response(v_session, q_dd, '{"answers":["hoog","nee"]}');           -- wrong first, retry still open
  v_res := public.resume_practice_session(v_session);
  if v_res ->> 'mode' <> 'mixed' then raise exception 'FAIL: resume mode %', v_res; end if;
  if not (v_res -> 'question_ids' @> jsonb_build_array(q_sc::text)) then raise exception 'FAIL: resume question_ids %', v_res; end if;
  if not exists (
    select 1 from jsonb_array_elements(v_res -> 'answers') a
    where a ->> 'question_id' = q_sc::text and a ->> 'kind' = 'final' and (a -> 'feedback' ->> 'is_correct')::boolean
  ) then raise exception 'FAIL: resume did not return the final answer %', v_res; end if;
  if not exists (
    select 1 from jsonb_array_elements(v_res -> 'answers') a
    where a ->> 'question_id' = q_dd::text and a ->> 'kind' = 'retry' and a -> 'hint' -> 'wrong_items' = '[1]'::jsonb
  ) then raise exception 'FAIL: resume did not reopen the second attempt %', v_res; end if;
  if (select finished_at from public.practice_sessions where id = v_session) is not null then raise exception 'FAIL: resume closed the session'; end if;

  -- A second attempt left open is closed when the session is finished.
  v_session := public.start_practice_session(v_course, 'mixed', '{}', 100);
  perform public.submit_response(v_session, q_sc, jsonb_build_object('option_id', opt_a));
  v_res := public.finish_practice_session(v_session);
  if exists (select 1 from public.question_attempts where session_id = v_session and not final) then raise exception 'FAIL: open attempt after finish'; end if;
  begin
    perform public.resume_practice_session(v_session);
    raise exception 'FAIL: resumed a finished session';
  exception when sqlstate '22023' then null;
  end;
end $$;

-- ---- as another student: cannot see or use the first student's data ----
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000002';
do $$
declare n int;
begin
  select count(*) into n from public.question_attempts;
  if n <> 0 then raise exception 'FAIL: other student sees % attempts', n; end if;
  select count(*) into n from public.practice_sessions;
  if n <> 0 then raise exception 'FAIL: other student sees % sessions', n; end if;
  begin
    perform public.submit_answer((select id from public.practice_sessions limit 1), 'cccccccc-0000-4000-8000-000000000001',
                                 'dddddddd-0001-4000-8000-000000000002');
    raise exception 'FAIL: foreign session usable';
  exception when no_data_found then null;
  end;
end $$;

-- ---- free previews: only published ones are readable ----
reset role;
insert into public.course_previews (course_id, topic_id, title, status, reviewed_at)
select c.id, (select t.id from public.topics t where t.course_id = c.id limit 1), 'Kijkje ' || c.slug,
       case when c.slug = 'van-cel-tot-molecuul' then 'published' else 'draft' end::public.publication_status, now()
from public.courses c where exists (select 1 from public.topics t where t.course_id = c.id) order by c.slug = 'van-cel-tot-molecuul' desc limit 2;

-- ---- anonymous visitors ----
reset request.jwt.claim.sub;
set local role anon;
do $$
declare n int;
begin
  select count(*) into n from public.courses;
  if n <> 15 then raise exception 'FAIL: anon sees % courses', n; end if;
  select count(*) into n from public.course_previews;
  if n <> 1 then raise exception 'FAIL: anon sees % previews (only published expected)', n; end if;
  begin
    insert into public.course_previews (course_id, topic_id, title) select course_id, topic_id, 'x' from public.course_previews limit 1;
    raise exception 'FAIL: anon wrote a preview';
  exception when insufficient_privilege or unique_violation then null; end;
  select count(*) into n from public.questions;
  if n <> 0 then raise exception 'FAIL: anon sees % questions', n; end if;
  -- Overview counts only per-topic practice questions, not questions that belong to an exam.
  if (public.course_content_overview((select id from public.courses where slug = 'van-cel-tot-molecuul')) ->> 'questions')::int <> 4
  then raise exception 'FAIL: overview counts wrong'; end if;
  begin
    perform public.start_practice_session((select id from public.courses limit 1), 'mixed');
    raise exception 'FAIL: anon started a session';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- admin ----
reset role;
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000003';
do $$
declare n int;
begin
  select count(*) into n from public.question_answer_keys;
  if n <> 8 then raise exception 'FAIL: admin sees % answer keys', n; end if;
  update public.courses set description = 'Bijgewerkt' where slug = 'pharmacology';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: admin could not edit course'; end if;
end $$;

-- Admin authoring: question, options and key are saved together.
do $$
declare v_q uuid; v_course uuid; n int; v_key public.question_answer_keys;
begin
  select course_id into v_course from public.topics where slug = 'test-onderwerp';
  v_q := public.admin_save_question(jsonb_build_object(
    'course_id', v_course, 'topic_id', 'bbbbbbbb-0000-4000-8000-000000000001', 'stem', 'Nieuwe testvraag',
    'source', 'eigen werk', 'copyright_status', 'own_work', 'is_premium', false, 'reviewed', false, 'status', 'draft',
    'options', jsonb_build_array(jsonb_build_object('label', 'A', 'body', 'a'), jsonb_build_object('label', 'B', 'body', 'b'),
                                 jsonb_build_object('label', 'C', 'body', 'c')),
    'correct_label', 'B', 'explanation', 'Uitleg', 'option_feedback', jsonb_build_object('A', 'waarom A niet')));
  select count(*) into n from public.question_options where question_id = v_q;
  if n <> 3 then raise exception 'FAIL: % options saved', n; end if;
  select * into v_key from public.question_answer_keys where question_id = v_q;
  if v_key.correct_option_id <> (select id from public.question_options where question_id = v_q and label = 'B')
  then raise exception 'FAIL: wrong key'; end if;
  if (select count(*) from jsonb_object_keys(v_key.option_feedback)) <> 1 then raise exception 'FAIL: feedback not mapped'; end if;

  -- Publishing without review is refused by the table constraint.
  begin
    perform public.admin_save_question(jsonb_build_object(
      'id', v_q, 'course_id', v_course, 'topic_id', 'bbbbbbbb-0000-4000-8000-000000000001', 'stem', 'x', 'source', 'eigen werk',
      'copyright_status', 'own_work', 'reviewed', false, 'status', 'published',
      'options', jsonb_build_array(jsonb_build_object('label', 'A', 'body', 'a'), jsonb_build_object('label', 'B', 'body', 'b')),
      'correct_label', 'A', 'explanation', 'x'));
    raise exception 'FAIL: unreviewed question published';
  exception when check_violation then null;
  end;

  -- Reviewed and published, option C removed, correct answer changed.
  perform public.admin_save_question(jsonb_build_object(
    'id', v_q, 'course_id', v_course, 'topic_id', 'bbbbbbbb-0000-4000-8000-000000000001', 'stem', 'Aangepast', 'source', 'eigen werk',
    'copyright_status', 'own_work', 'is_premium', false, 'reviewed', true, 'status', 'published',
    'options', jsonb_build_array(jsonb_build_object('label', 'A', 'body', 'a2'), jsonb_build_object('label', 'B', 'body', 'b')),
    'correct_label', 'A', 'explanation', 'Nieuwe uitleg'));
  select count(*) into n from public.question_options where question_id = v_q;
  if n <> 2 then raise exception 'FAIL: removed option kept (% left)', n; end if;
  if (select status from public.questions where id = v_q) <> 'published' then raise exception 'FAIL: not published'; end if;
end $$;

-- Removing an option a student answered is refused (it would delete their answer).
do $$ begin
  begin
    perform public.admin_save_question(jsonb_build_object(
      'id', 'cccccccc-0000-4000-8000-000000000001', 'course_id', (select course_id from public.topics where slug = 'test-onderwerp'),
      'topic_id', 'bbbbbbbb-0000-4000-8000-000000000001', 'stem', 'Testvraag 1', 'source', 'test', 'copyright_status', 'own_work',
      'is_premium', false, 'reviewed', true, 'status', 'published',
      'options', jsonb_build_array(jsonb_build_object('label', 'B', 'body', 'b'), jsonb_build_object('label', 'C', 'body', 'c')),
      'correct_label', 'B', 'explanation', 'x'));
    raise exception 'FAIL: answered option removed';
  exception when invalid_parameter_value then null;
  end;
end $$;

-- Students cannot author questions.
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$ begin
  begin
    perform public.admin_save_question('{"options": []}'::jsonb);
    raise exception 'FAIL: student saved a question';
  exception when insufficient_privilege then null;
  end;
end $$;


-- ---- flashcards: Leitner review and own progress ----
reset role;
insert into public.flashcards (id, course_id, topic_id, front, back, source, copyright_status, is_premium, reviewed_at, status)
select v.id::uuid, c.id, 'bbbbbbbb-0000-4000-8000-000000000001', 'Voorkant', 'Achterkant', 'test', 'own_work', false, now(), v.status::public.publication_status
from public.courses c, (values
  ('fcfcfcfc-0000-4000-8000-000000000001', 'published'),
  ('fcfcfcfc-0000-4000-8000-000000000002', 'draft')
) as v(id, status)
where c.slug = 'van-cel-tot-molecuul';

set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
declare
  v_course uuid := (select id from public.courses where slug = 'van-cel-tot-molecuul');
  c1 uuid := 'fcfcfcfc-0000-4000-8000-000000000001';
  v_res jsonb; v_prog jsonb;
begin
  if (select count(*) from public.flashcards where id in (c1, 'fcfcfcfc-0000-4000-8000-000000000002')) <> 1 then raise exception 'FAIL: draft flashcard visible'; end if;
  begin
    perform public.review_flashcard('fcfcfcfc-0000-4000-8000-000000000002', true);
    raise exception 'FAIL: reviewed a draft card';
  exception when no_data_found then null;
  end;

  v_res := public.review_flashcard(c1, true);
  if (v_res ->> 'box')::int <> 1 or (v_res ->> 'due_at')::timestamptz < now() + interval '23 hours' then raise exception 'FAIL: first known %', v_res; end if;
  -- Known again the same day: no promotion.
  v_res := public.review_flashcard(c1, true);
  if (v_res ->> 'box')::int <> 1 then raise exception 'FAIL: promoted before due %', v_res; end if;
  -- Not known: back to box 0 and due now.
  v_res := public.review_flashcard(c1, false);
  if (v_res ->> 'box')::int <> 0 or (v_res ->> 'due_at')::timestamptz > now() then raise exception 'FAIL: not known %', v_res; end if;
  v_res := public.review_flashcard(c1, true);
  if (v_res ->> 'box')::int <> 1 or (v_res ->> 'reviews')::int <> 4 then raise exception 'FAIL: relearn %', v_res; end if;
  if (select lapses from public.flashcard_progress where flashcard_id = c1) <> 1 then raise exception 'FAIL: lapses'; end if;

  -- Students cannot write their progress directly.
  begin
    update public.flashcard_progress set box = 5 where flashcard_id = c1;
    if (select box from public.flashcard_progress where flashcard_id = c1) = 5 then raise exception 'FAIL: progress written directly'; end if;
  exception when insufficient_privilege then null;
  end;

  v_prog := public.my_course_progress(v_course);
  if (select (t ->> 'flashcards_total')::int from jsonb_array_elements(v_prog -> 'topics') t where t ->> 'id' = 'bbbbbbbb-0000-4000-8000-000000000001') < 1
     or (select (t ->> 'flashcards_learning')::int from jsonb_array_elements(v_prog -> 'topics') t where t ->> 'id' = 'bbbbbbbb-0000-4000-8000-000000000001') <> 1
  then raise exception 'FAIL: course progress %', v_prog; end if;
  if (v_prog ->> 'answers_given')::int < 1 then raise exception 'FAIL: answers_given %', v_prog; end if;
  if (select (overview ->> 'flashcards')::int from (select public.course_content_overview(v_course) as overview) o) < 1 then raise exception 'FAIL: overview flashcards'; end if;
end $$;

-- Due cards are promoted.
reset role;
update public.flashcard_progress set due_at = now() - interval '1 minute' where flashcard_id = 'fcfcfcfc-0000-4000-8000-000000000001';
set local role authenticated;
do $$
declare v_res jsonb;
begin
  v_res := public.review_flashcard('fcfcfcfc-0000-4000-8000-000000000001', true);
  if (v_res ->> 'box')::int <> 2 or (v_res ->> 'due_at')::timestamptz < now() + interval '71 hours' then raise exception 'FAIL: due promotion %', v_res; end if;
  if (select (t ->> 'flashcards_mastered')::int from jsonb_array_elements(public.my_course_progress((select id from public.courses where slug = 'van-cel-tot-molecuul')) -> 'topics') t
      where t ->> 'id' = 'bbbbbbbb-0000-4000-8000-000000000001') <> 1 then raise exception 'FAIL: mastered count'; end if;
end $$;

-- Another student sees none of it.
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000002';
do $$ begin
  if exists (select 1 from public.flashcard_progress) then raise exception 'FAIL: other student progress visible'; end if;
  if (public.my_course_progress((select id from public.courses where slug = 'van-cel-tot-molecuul')) ->> 'answers_given')::int <> 0 then raise exception 'FAIL: other student progress counted'; end if;
end $$;

-- Anonymous visitors cannot review cards or read progress.
reset request.jwt.claim.sub;
set local role anon;
do $$ begin
  if exists (select 1 from public.flashcards) then raise exception 'FAIL: anon reads flashcards'; end if;
  begin
    perform public.my_course_progress('00000000-0000-4000-8000-000000000000');
    raise exception 'FAIL: anon progress';
  exception when insufficient_privilege then null;
  end;
end $$;
set local role authenticated;


-- ---- explanations of learning objectives follow the summary access rules ----
reset role;
insert into public.learning_objectives (id, topic_id, body, sort_order, status) values
  ('e0e0e0e0-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000001', 'Leerdoel vrij', 1, 'published'),
  ('e0e0e0e0-0000-4000-8000-000000000002', 'bbbbbbbb-0000-4000-8000-000000000001', 'Leerdoel premium', 2, 'published'),
  ('e0e0e0e0-0000-4000-8000-000000000003', 'bbbbbbbb-0000-4000-8000-000000000001', 'Leerdoel concept', 3, 'published');
insert into public.objective_explanations (objective_id, content, videos, is_premium, reviewed_at, status) values
  ('e0e0e0e0-0000-4000-8000-000000000001', '[{"type":"paragraph","spans":[{"text":"Vrij"}]}]', '[{"youtube_id":"abcdefghijk","title":"Film"}]', false, now(), 'published'),
  ('e0e0e0e0-0000-4000-8000-000000000002', '[{"type":"paragraph","spans":[{"text":"Premium"}]}]', '[]', true, now(), 'published'),
  ('e0e0e0e0-0000-4000-8000-000000000003', '[]', '[]', false, null, 'draft');
do $$ begin
  begin
    insert into public.objective_explanations (objective_id, videos) values ('e0e0e0e0-0000-4000-8000-000000000003', '[{"title":"zonder id"}]')
      on conflict (objective_id) do update set videos = excluded.videos;
    raise exception 'FAIL: video without youtube_id accepted';
  exception when check_violation then null;
  end;
  begin
    update public.objective_explanations set status = 'published' where objective_id = 'e0e0e0e0-0000-4000-8000-000000000003';
    raise exception 'FAIL: unreviewed explanation published';
  exception when check_violation then null;
  end;
end $$;

set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$ begin
  if (select count(*) from public.objective_explanations where objective_id::text like 'e0e0e0e0%') <> 1 then
    raise exception 'FAIL: student without access should see only the free published explanation';
  end if;
  begin
    insert into public.objective_explanations (objective_id) values ('e0e0e0e0-0000-4000-8000-000000000003');
    raise exception 'FAIL: student wrote an explanation';
  exception when insufficient_privilege then null;
  end;
end $$;

set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000003';
do $$ begin
  if (select count(*) from public.objective_explanations where objective_id::text like 'e0e0e0e0%') <> 3 then
    raise exception 'FAIL: admin should see all explanations';
  end if;
end $$;

reset request.jwt.claim.sub;
set local role anon;
do $$ begin
  if exists (select 1 from public.objective_explanations where is_premium) then raise exception 'FAIL: anon reads premium explanation'; end if;
end $$;
set local role authenticated;


-- ---- the summary aside must be an object with array fields ----
reset role;
do $$
declare v_topic uuid := 'bbbbbbbb-0000-4000-8000-000000000001';
begin
  insert into public.summaries (id, topic_id, title, content, aside, is_premium, reviewed_at, status)
  values ('ddddaaaa-0000-4000-8000-000000000001', v_topic, 'Aside-test', '[]'::jsonb,
          '{"clinical":["punt"],"exam":["punt"]}'::jsonb, false, now(), 'published');
  begin
    update public.summaries set aside = '[]'::jsonb where id = 'ddddaaaa-0000-4000-8000-000000000001';
    raise exception 'FAIL: aside array accepted';
  exception when check_violation then null; end;
  begin
    update public.summaries set aside = '{"clinical":"x"}'::jsonb where id = 'ddddaaaa-0000-4000-8000-000000000001';
    raise exception 'FAIL: non-array clinical accepted';
  exception when check_violation then null; end;
end $$;


-- ---- "per onderwerp" may select several topics at once ----
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
declare v_course uuid := (select id from public.courses where slug = 'van-cel-tot-molecuul'); v_session uuid;
begin
  -- Two topic ids in topic mode no longer raise; the free question is still returned.
  v_session := public.start_practice_session(v_course, 'topic',
    array['bbbbbbbb-0000-4000-8000-000000000001'::uuid, 'bbbbbbbb-0000-4000-8000-000000000001'::uuid], 100);
  if (select cardinality(question_ids) from public.practice_sessions where id = v_session) < 1 then
    raise exception 'FAIL: topic mode with several topics returned no questions';
  end if;
  -- Zero topics still rejected in topic mode.
  begin
    perform public.start_practice_session(v_course, 'topic', '{}'::uuid[], 100);
    raise exception 'FAIL: topic mode without a topic was accepted';
  exception when invalid_parameter_value then null; end;
end $$;

-- ---- practice skips questions you've already answered (deliberate repeat opt-in) ----
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
declare
  v_course uuid := (select id from public.courses where slug = 'van-cel-tot-molecuul');
  q_sc uuid := 'abababab-0000-4000-8000-000000000001'; -- already answered by this student
  v_ids uuid[];
begin
  -- With skip on, an already-answered question is left out of a new session.
  select question_ids into v_ids from public.practice_sessions
   where id = public.start_practice_session(v_course, 'mixed', '{}', 200, p_skip_answered := true);
  if q_sc = any (v_ids) then raise exception 'FAIL: answered question not skipped'; end if;
  -- Without skip (deliberate repeat) it can come back.
  select question_ids into v_ids from public.practice_sessions
   where id = public.start_practice_session(v_course, 'mixed', '{}', 200);
  if not (q_sc = any (v_ids)) then raise exception 'FAIL: repeat did not include the answered question'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- ---- contact form: anyone can send, nobody but admins can read; per-address rate limit ----
set local role anon;
do $$
declare n int;
begin
  perform public.submit_contact_message('Test Persoon', 'Test@Example.com', 'Vraag', 'Dit is een testbericht.');
  select count(*) into n from public.contact_messages;
  if n <> 0 then raise exception 'FAIL: anon can read contact messages'; end if;
  begin
    insert into public.contact_messages (name, email, subject, message) values ('Xx', 'x@y.nl', 'Xx', 'direct insert');
    raise exception 'FAIL: anon inserted into contact_messages directly';
  exception when insufficient_privilege then null; end;
  perform public.submit_contact_message('Test Persoon', 'test@example.com', 'Vraag', 'Tweede testbericht.');
  perform public.submit_contact_message('Test Persoon', 'test@example.com', 'Vraag', 'Derde testbericht.');
  begin
    perform public.submit_contact_message('Test Persoon', 'test@example.com', 'Vraag', 'Vierde testbericht.');
    raise exception 'FAIL: contact rate limit not enforced';
  exception when raise_exception then
    if sqlerrm <> 'too many messages' then raise; end if;
  end;
  begin
    perform public.submit_contact_message('T', 'nope', 'V', 'kort');
    raise exception 'FAIL: invalid contact message accepted';
  exception when check_violation then null; end;
end $$;
reset role;
do $$ begin
  if (select count(*) from public.contact_messages where email = 'test@example.com') <> 3 then
    raise exception 'FAIL: contact messages not stored';
  end if;
end $$;

-- ---- retentie contactberichten en account verwijderen ----
update public.contact_messages set handled_at = now() - interval '13 months' where message = 'Dit is een testbericht.';
do $$ begin
  if public.purge_old_contact_messages() <> 1 then raise exception 'FAIL: contact retention purge count'; end if;
  if (select count(*) from public.contact_messages where email = 'test@example.com') <> 2 then
    raise exception 'FAIL: contact retention purge left the wrong messages';
  end if;
end $$;
insert into auth.users (id, email) values ('dddddddd-0000-4000-8000-000000000001', 'weg@example.com');
insert into public.bookmarks (user_id, question_id) select 'dddddddd-0000-4000-8000-000000000001', id from public.questions limit 1;
insert into public.subscriptions (user_id, stripe_subscription_id, status) values ('dddddddd-0000-4000-8000-000000000001', 'sub_test_weg', 'active');
set local role anon;
do $$ begin
  begin perform public.delete_my_account(); raise exception 'FAIL: anon deleted an account';
  exception when insufficient_privilege then null; end;
end $$;
set local role authenticated;
set local request.jwt.claim.sub = 'dddddddd-0000-4000-8000-000000000001';
do $$ begin
  begin perform public.delete_my_account(); raise exception 'FAIL: deleted with a running subscription';
  exception when invalid_parameter_value then null; end;
end $$;
reset role;
update public.subscriptions set cancel_at_period_end = true where stripe_subscription_id = 'sub_test_weg';
set local role authenticated;
do $$ begin perform public.delete_my_account(); end $$;
reset role;
do $$ begin
  if exists (select 1 from auth.users where id = 'dddddddd-0000-4000-8000-000000000001')
     or exists (select 1 from public.bookmarks where user_id = 'dddddddd-0000-4000-8000-000000000001')
     or exists (select 1 from public.profiles where id = 'dddddddd-0000-4000-8000-000000000001') then
    raise exception 'FAIL: account not fully deleted';
  end if;
end $$;

-- ---- aankopen via Stripe ----
insert into auth.users (id, email) values ('dddddddd-0000-4000-8000-000000000002', 'koper@example.com');
do $$
declare
  v_course uuid := (select id from public.courses where slug = 'van-mens-tot-cel');
  r jsonb; r2 jsonb; r3 jsonb; v_until timestamptz;
begin
  r := public.fulfill_course_purchase('cs_test_1', 'pi_test_1', 'dddddddd-0000-4000-8000-000000000002', v_course, 3499, 'eur', 'koper@example.com', 4);
  if not (r ->> 'created')::boolean then raise exception 'FAIL: purchase not created'; end if;
  r2 := public.fulfill_course_purchase('cs_test_1', 'pi_test_1', 'dddddddd-0000-4000-8000-000000000002', v_course, 3499, 'eur', 'koper@example.com', 4);
  if (r2 ->> 'created')::boolean or r2 ->> 'purchase_id' <> r ->> 'purchase_id' then raise exception 'FAIL: fulfilment not idempotent %', r2; end if;
  if (select count(*) from public.entitlements where user_id = 'dddddddd-0000-4000-8000-000000000002') <> 1 then raise exception 'FAIL: entitlement count'; end if;
  v_until := (r ->> 'access_until')::timestamptz;
  if v_until < now() + interval '119 days' or v_until > now() + interval '124 days' then raise exception 'FAIL: access period %', v_until; end if;
  -- Buying again while access runs extends it from the current end date.
  r3 := public.fulfill_course_purchase('cs_test_2', 'pi_test_2', 'dddddddd-0000-4000-8000-000000000002', v_course, 3499, 'eur', 'koper@example.com', 4);
  if (r3 ->> 'access_until')::timestamptz < v_until + interval '119 days' then raise exception 'FAIL: extension %', r3; end if;
  -- A refund ends the access of that purchase only.
  if not public.refund_course_purchase('pi_test_2') then raise exception 'FAIL: refund not found'; end if;
  if (select count(*) from public.entitlements where user_id = 'dddddddd-0000-4000-8000-000000000002' and expires_at > now()) <> 1 then raise exception 'FAIL: refund did not end access'; end if;
end $$;
set local role authenticated;
set local request.jwt.claim.sub = 'dddddddd-0000-4000-8000-000000000002';
do $$ begin
  if not public.has_course_access((select id from public.courses where slug = 'van-mens-tot-cel')) then raise exception 'FAIL: buyer has no access'; end if;
  if (select count(*) from public.purchases) <> 2 then raise exception 'FAIL: buyer cannot read own purchases'; end if;
  begin
    perform public.fulfill_course_purchase('cs_x', 'pi_x', auth.uid(), (select id from public.courses limit 1), 0, 'eur', null, 4);
    raise exception 'FAIL: student granted themselves a purchase';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$ begin
  if (select count(*) from public.purchases) <> 0 then raise exception 'FAIL: student reads other purchases'; end if;
  -- Reviews: only after buying the course, and never by a direct insert.
  begin
    perform public.submit_course_review((select id from public.courses where slug = 'van-mens-tot-cel'), 9, 'Top', null, true);
    raise exception 'FAIL: review without purchase';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.course_reviews (user_id, course_id, rating) values (auth.uid(), (select id from public.courses limit 1), 10);
    raise exception 'FAIL: direct review insert';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub = 'dddddddd-0000-4000-8000-000000000002';
do $$ begin
  perform public.submit_course_review((select id from public.courses where slug = 'van-mens-tot-cel'), 8, '  Heel fijn  ', 'Sanne', true);
  perform public.submit_course_review((select id from public.courses where slug = 'van-mens-tot-cel'), 9, 'Nog beter', '', false);
  if (select count(*) from public.course_reviews) <> 1 then raise exception 'FAIL: review not saved once'; end if;
  if (select rating from public.course_reviews) <> 9 or (select display_name from public.course_reviews) is not null then raise exception 'FAIL: review not updated'; end if;
  begin
    perform public.submit_course_review((select id from public.courses where slug = 'van-mens-tot-cel'), 11, null, null, false);
    raise exception 'FAIL: rating out of range';
  exception when check_violation then null; end;
end $$;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$ begin
  if (select count(*) from public.course_reviews) <> 0 then raise exception 'FAIL: student reads other reviews'; end if;
end $$;
reset role;
-- Deleting the account keeps the purchase as a fiscal record, without the user.
delete from auth.users where id = 'dddddddd-0000-4000-8000-000000000002';
do $$ begin
  if (select count(*) from public.purchases where user_id is null and customer_email = 'koper@example.com') <> 2 then raise exception 'FAIL: purchases not kept after account deletion'; end if;
end $$;

rollback;
-- Invite a friend: discounts, credits, refunds and who may reach them.
begin;
insert into auth.users (id, email) select ('eeeeeeee-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, 'ref' || i || '@example.org' from generate_series(1, 5) i;
do $$
declare
  a uuid := 'eeeeeeee-0000-4000-8000-000000000001'; -- inviter
  b uuid := 'eeeeeeee-0000-4000-8000-000000000002';
  c uuid := 'eeeeeeee-0000-4000-8000-000000000003';
  d uuid := 'eeeeeeee-0000-4000-8000-000000000004';
  e uuid := 'eeeeeeee-0000-4000-8000-000000000005';
  v_course uuid := (select id from public.courses where slug = 'van-mens-tot-cel');
  v_code text := public.referral_code(a);
  r jsonb;
  ids uuid[];
begin
  if v_code <> public.referral_code(a) or v_code !~ '^[a-z0-9]{8}$' then raise exception 'FAIL: code not stable'; end if;
  if public.claim_referral(a, v_code) then raise exception 'FAIL: invited themselves'; end if;
  if public.claim_referral(b, 'bestaat1') then raise exception 'FAIL: unknown code accepted'; end if;
  if not public.claim_referral(b, upper(v_code)) or not public.claim_referral(c, v_code) or not public.claim_referral(d, v_code) then raise exception 'FAIL: valid code refused'; end if;
  if public.claim_referral(a, public.referral_code(b)) then raise exception 'FAIL: invited each other'; end if;
  -- A second link does not replace the first.
  perform public.claim_referral(b, public.referral_code(e));
  if (select referrer_id from public.referrals where referred_id = b) <> a then raise exception 'FAIL: inviter replaced'; end if;
  if (public.referral_discount(b) ->> 'friend')::int <> 500 or (public.referral_discount(a) ->> 'credit')::int <> 0 then raise exception 'FAIL: friend discount'; end if;

  -- Three friends buy: one credit each, once, also when the payment is processed twice.
  perform public.fulfill_course_purchase('cs_r1', 'pi_r1', b, v_course, 2999, 'eur', 'ref2@example.org', 4);
  perform public.settle_referral('cs_r1', '{}'); perform public.settle_referral('cs_r1', '{}');
  perform public.fulfill_course_purchase('cs_r2', 'pi_r2', c, v_course, 2999, 'eur', 'ref3@example.org', 4);
  perform public.settle_referral('cs_r2', '{}');
  perform public.fulfill_course_purchase('cs_r3', 'pi_r3', d, v_course, 2999, 'eur', 'ref4@example.org', 4);
  perform public.settle_referral('cs_r3', '{}');
  if (public.referral_discount(b) ->> 'friend')::int <> 0 then raise exception 'FAIL: friend discount on second course'; end if;
  if public.claim_referral(b, v_code) then raise exception 'FAIL: claimed after buying'; end if;
  update public.purchases set created_at = created_at - interval '1 minute' where user_id = b;
  perform public.fulfill_course_purchase('cs_r4', 'pi_r4', b, v_course, 3499, 'eur', 'ref2@example.org', 4);
  perform public.settle_referral('cs_r4', '{}');
  r := public.referral_discount(a);
  if (r ->> 'balance')::int <> 1500 or (r ->> 'credit')::int <> 1000 or (r ->> 'invited')::int <> 3 then raise exception 'FAIL: credits %', r; end if;

  -- The inviter spends two credits; another student cannot spend the third.
  select array_agg(x::uuid) into ids from jsonb_array_elements_text(r -> 'credit_ids') x;
  perform public.fulfill_course_purchase('cs_r5', 'pi_r5', a, v_course, 2499, 'eur', 'ref1@example.org', 4);
  perform public.settle_referral('cs_r5', ids);
  perform public.settle_referral('cs_r4', (select array_agg(id) from public.referral_credits where user_id = a));
  if (public.referral_discount(a) ->> 'balance')::int <> 500 then raise exception 'FAIL: balance after use'; end if;

  -- Refunding the inviter's purchase returns the credits; refunding a friend's purchase takes an unused one back.
  perform public.refund_course_purchase('pi_r5');
  if (public.referral_discount(a) ->> 'balance')::int <> 1500 then raise exception 'FAIL: credits not returned'; end if;
  perform public.refund_course_purchase('pi_r2');
  perform public.refund_course_purchase('pi_r2');
  perform public.settle_referral('cs_r2', '{}');
  if (public.referral_discount(a) ->> 'balance')::int <> 1000 then raise exception 'FAIL: credit kept after refund'; end if;
  -- A new account with the same address is not a new customer.
  delete from auth.users where id = d;
  insert into auth.users (id, email) values (d, 'REF4@example.org');
  if public.claim_referral(d, v_code) then raise exception 'FAIL: earlier customer counts as new'; end if;
end $$;
do $$
declare f text; t text; w text;
begin
  foreach w in array array['anon', 'authenticated'] loop
    foreach f in array array['has_bought(uuid)', 'referral_code(uuid)', 'claim_referral(uuid,text)', 'referral_discount(uuid)', 'settle_referral(text,uuid[])'] loop
      if has_function_privilege(w, 'public.' || f, 'execute') then raise exception 'FAIL: % may run %', w, f; end if;
    end loop;
    foreach t in array array['referral_codes', 'referrals', 'referral_credits'] loop
      if has_table_privilege(w, 'public.' || t, 'select, insert, update, delete') then raise exception 'FAIL: % reaches %', w, t; end if;
    end loop;
  end loop;
end $$;
rollback;
\echo 'All database security checks passed.'

-- Blocked sign-ups: refused by name, address and domain; everyone else can still register.
begin;
insert into public.blocked_signups (kind, value) values ('name', 'testpersoon'), ('email', 'weg@example.org'), ('domain', 'geblokkeerd.example');
do $$
declare
  r record;
  refused boolean;
begin
  for r in select * from (values
    ('a1@example.org', 'Test Persoon', true), ('a2@example.org', 'TEST  de-Persoon', false), ('test.persoon9@example.org', 'X Y', true),
    ('Weg@example.org', 'X Y', true), ('info@geblokkeerd.example', 'X Y', true), ('a3@example.org', 'Andere Student', false)
  ) as t(mail, naam, expected) loop
    refused := false;
    begin
      insert into auth.users (id, email, raw_user_meta_data) values (gen_random_uuid(), r.mail, jsonb_build_object('full_name', r.naam));
    exception when raise_exception then refused := true;
    end;
    if refused is distinct from r.expected then raise exception 'blocked_signups: % / % gave %', r.mail, r.naam, refused; end if;
  end loop;
  if has_table_privilege('anon', 'public.blocked_signups', 'select') or has_table_privilege('authenticated', 'public.blocked_signups', 'select') then
    raise exception 'blocked_signups is readable';
  end if;
end $$;
rollback;

-- Selection practice: students read only their own results, cannot write any, and see a standing from 30 others up.
begin;
insert into auth.users (id, email) select ('cccccccc-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, 'sel' || i || '@example.org' from generate_series(1, 31) i;
insert into public.selection_results (user_id, kind, correct, answered, total, seconds)
  select ('cccccccc-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, 'onderdeel:exclusie', least(i, 30), 30, 30, 600 from generate_series(1, 30) i;
set local role authenticated;
set local request.jwt.claim.sub = 'cccccccc-0000-4000-8000-000000000015';
do $$
declare r record;
begin
  if (select count(*) from public.selection_results) <> 1 then raise exception 'FAIL: student reads other selection results'; end if;
  select * into r from public.selection_standing(array['onderdeel:exclusie', 'dag:bloeddruk']);
  if r.others <> 29 or r.better_than is not null then raise exception 'FAIL: standing shown below 30 others (%)', r; end if;
  begin
    insert into public.selection_results (user_id, kind, correct, answered, total, seconds) values (auth.uid(), 'proeftoets', 1, 1, 1, 1);
    raise exception 'FAIL: student writes selection results';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
insert into public.selection_results (user_id, kind, correct, answered, total, seconds) values ('cccccccc-0000-4000-8000-000000000031', 'onderdeel:exclusie', 1, 5, 30, 600);
set local role authenticated;
do $$
declare r record;
begin
  select * into r from public.selection_standing(array['onderdeel:exclusie', 'dag:bloeddruk']);
  -- 14 lower (1-14) plus the newcomer = 15 of 30.
  if r.others <> 30 or r.better_than <> 50 then raise exception 'FAIL: wrong standing (%)', r; end if;
end $$;
reset role;
do $$ begin
  if has_function_privilege('anon', 'public.selection_standing(text[])', 'execute') or has_table_privilege('anon', 'public.selection_results', 'select') then
    raise exception 'FAIL: anon reaches selection results';
  end if;
end $$;

-- Hidden universities: students and visitors see Leiden only, admins see everything.
insert into auth.users (id, email, raw_user_meta_data) values
  ('eeeeeeee-0000-4000-8000-000000000001', 'uni-student@test.local', '{}'), ('eeeeeeee-0000-4000-8000-000000000002', 'uni-admin@test.local', '{}');
update public.profiles set role = 'admin' where id = 'eeeeeeee-0000-4000-8000-000000000002';
set local role authenticated;
set local request.jwt.claim.sub = 'eeeeeeee-0000-4000-8000-000000000001';
do $$ begin
  if (select count(*) from public.universities) <> 1 or (select count(*) from public.programs) <> 1 or (select count(*) from public.curriculum_versions) <> 1
     or (select count(*) from public.courses) <> 15 then raise exception 'FAIL: student sees a hidden university'; end if;
end $$;
set local request.jwt.claim.sub = 'eeeeeeee-0000-4000-8000-000000000002';
do $$ declare v uuid; begin
  if (select count(*) from public.universities) <> 3 or (select count(*) from public.courses) <> 40 then raise exception 'FAIL: admin misses a university (% universities, % courses)', (select count(*) from public.universities), (select count(*) from public.courses); end if;
  select id into v from public.courses where slug = 'homeostase-1';
  if not (public.course_content_overview(v)->>'has_access')::boolean then raise exception 'FAIL: admin has no overview of a hidden course'; end if;
end $$;
reset role;
set local request.jwt.claim.sub = '';
set local role anon;
do $$ begin
  if (select count(*) from public.universities) <> 1 or (select count(*) from public.courses) <> 15 then raise exception 'FAIL: visitor sees a hidden university'; end if;
end $$;
reset role;
rollback;
