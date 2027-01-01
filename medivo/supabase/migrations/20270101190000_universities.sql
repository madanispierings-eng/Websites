-- More than one university. Rotterdam and Amsterdam (UvA) start hidden: only admins see the university and its courses.
-- Opening one later: set the university and its courses to 'published'.
-- Only the courses that end in an exam. Rotterdam: the case-based blocks with a block test (block 1 has none).
-- Its exam regulations give no EC per block ("niet mogelijk ... het aantal te behalen EC uit te drukken"), only the length in weeks.

alter table public.universities add column status public.publication_status not null default 'draft';
update public.universities set status = 'published' where slug = 'universiteit-leiden';
-- The seed of a new project adds Leiden after the migrations and leaves the status to this default.
alter table public.universities alter column status set default 'published';

alter table public.courses add column weeks smallint check (weeks is null or weeks between 1 and 40);

drop policy "catalogue readable" on public.universities;
create policy "catalogue readable" on public.universities for select using (status = 'published' or public.is_admin());
drop policy "catalogue readable" on public.programs;
create policy "catalogue readable" on public.programs for select using (
  exists (select 1 from public.universities u where u.id = university_id));
drop policy "catalogue readable" on public.curriculum_versions;
create policy "catalogue readable" on public.curriculum_versions for select using (
  exists (select 1 from public.programs p where p.id = program_id));
-- An exam of a hidden course stays hidden too, also when the exam itself is already published.
drop policy "exam metadata readable" on public.exams;
create policy "exam metadata readable" on public.exams for select using (
  (status = 'published' and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')) or public.is_admin());

-- Admins can fill and try out a course before it is public.
create or replace function public.course_content_overview(p_course_id uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'summaries', (select count(*) from public.summaries s join public.topics t on t.id = s.topic_id
                  where t.course_id = p_course_id and s.status = 'published' and t.status = 'published'),
    'objectives', (select count(*) from public.learning_objectives o join public.topics t on t.id = o.topic_id
                   where t.course_id = p_course_id and o.status = 'published' and t.status = 'published'),
    'exams', (select count(*) from public.exams e where e.course_id = p_course_id and e.status = 'published'),
    'questions', (select count(*) from public.questions q
                  where q.course_id = p_course_id and q.status = 'published' and q.exam_id is null),
    'flashcards', (select count(*) from public.flashcards f where f.course_id = p_course_id and f.status = 'published'),
    'core_medications', (select count(*) from public.core_medications m where m.course_id = p_course_id and m.status = 'published'),
    'anatomy', (select count(distinct s.id) from public.anatomy_structures s
                join public.anatomy_markers mk on mk.structure_id = s.id
                join public.anatomy_images i on i.id = mk.image_id and i.status = 'published'
                where s.course_id = p_course_id and s.status = 'published'),
    'anatomy_units', (select count(*) from public.anatomy_units u where u.course_id = p_course_id and u.status = 'published'),
    'disorders', (select count(*) from public.disorders d where d.course_id = p_course_id and d.status = 'published'),
    'microorganisms', (select count(*) from public.microorganisms m
                       where m.course_id = p_course_id and m.status = 'published' and m.in_table),
    'has_access', public.has_course_access(p_course_id)
  )
  where exists (select 1 from public.courses where id = p_course_id and (status = 'published' or public.is_admin()));
$$;

create or replace function public.topic_question_counts(p_course_id uuid)
returns table (topic_id uuid, question_count bigint)
language sql stable security definer set search_path = public as $$
  select q.topic_id, count(*)
  from public.questions q
  join public.courses c on c.id = q.course_id and (c.status = 'published' or public.is_admin())
  where q.course_id = p_course_id and q.status = 'published' and q.exam_id is null
  group by q.topic_id;
$$;

create or replace function public.topics_with_summary(p_course_id uuid)
returns setof uuid
language sql stable security definer set search_path = public as $$
  select distinct s.topic_id
  from public.summaries s
  join public.topics t on t.id = s.topic_id and t.course_id = p_course_id
  join public.courses c on c.id = t.course_id and (c.status = 'published' or public.is_admin())
  where s.status = 'published';
$$;

insert into public.universities (id, slug, name, short_name, status) values
  ('00000000-0000-4000-8000-000000000002', 'erasmus-universiteit-rotterdam', 'Erasmus Universiteit Rotterdam', 'Rotterdam', 'draft'),
  ('00000000-0000-4000-8000-000000000003', 'universiteit-van-amsterdam', 'Universiteit van Amsterdam', 'UvA', 'draft');
insert into public.programs (id, university_id, slug, name, degree_level) values
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000002', 'bachelor-geneeskunde', 'Bachelor Geneeskunde', 'bachelor'),
  ('00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000003', 'bachelor-geneeskunde', 'Bachelor Geneeskunde', 'bachelor');
insert into public.curriculum_versions (id, program_id, label, is_current) values
  ('00000000-0000-4000-8000-000000000022', '00000000-0000-4000-8000-000000000012', 'Erasmusarts 2030', true),
  ('00000000-0000-4000-8000-000000000023', '00000000-0000-4000-8000-000000000013', 'Huidig curriculum', true);

insert into public.courses (curriculum_version_id, slug, title, study_year, ec, weeks, sort_order, hero_image, status) values
  ('00000000-0000-4000-8000-000000000022', 'groei-en-ontwikkeling-1', 'Groei en Ontwikkeling I', 1, null, 6, 1, '/images/vakken/van-cel-tot-molecuul.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'groei-en-ontwikkeling-2', 'Groei en Ontwikkeling II', 1, null, 8, 2, '/images/vakken/kind-blokken.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'afweer-en-aanpak-van-infecties', 'Afweer en Aanpak van Infecties', 1, null, 7, 3, '/images/vakken/mechanisms-of-disease-1.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'bedreigingen-van-binnenuit-en-buitenaf', 'Bedreigingen van Binnenuit en Buitenaf', 1, null, 8, 4, '/images/vakken/mechanisms-of-disease-2.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'homeostase-1', 'Homeostase I', 2, null, 6, 1, '/images/hartmodel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'regulatie', 'Regulatie', 2, null, 7, 2, '/images/vakken/sturing-en-stofwisseling.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'voortplanting-en-gynaecologie', 'Voortplanting en Gynaecologie', 2, null, 6, 3, '/images/vakken/zwangerschap.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'homeostase-2', 'Homeostase II', 2, null, 6, 4, '/images/vakken/van-basis-tot-homeostase.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'voedselopname-en-verwerking', 'Voedselopname en Verwerking', 2, null, 6, 5, '/images/vakken/vraagstukken-buik.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'houding-en-beweging', 'Houding en Beweging', 3, null, 6, 1, '/images/vakken/vraagstukken-bewegen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'hersenen-en-zintuigen', 'Hersenen en Zintuigen', 3, null, 8, 2, '/images/vakken/hersenen-en-aansturing.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000022', 'veroudering-en-laatste-levensfase', 'Veroudering en Laatste Levensfase', 3, null, 5, 3, '/images/vakken/vraagstukken-latere-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'ontwikkeling-voortplanting-en-veroudering-1', 'Ontwikkeling, Voortplanting en Veroudering 1', 1, 10, null, 1, '/images/vakken/vraagstukken-voortplanting-en-vroege-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'waarnemen-denken-doen-1', 'Waarnemen, Denken, Doen 1', 1, 10, null, 2, '/images/vakken/hersenen-en-aansturing.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'regulatie-en-afweer-1', 'Regulatie en Afweer 1', 1, 10, null, 3, '/images/vakken/sturing-en-stofwisseling.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'circulatie-en-milieu-interieur-1', 'Circulatie en Milieu Interieur 1', 1, 10, null, 4, '/images/hartmodel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'ontwikkeling-voortplanting-en-veroudering-2', 'Ontwikkeling, Voortplanting en Veroudering 2', 2, 10, null, 1, '/images/vakken/zwangerschap.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'regulatie-en-afweer-2', 'Regulatie en Afweer 2', 2, 10, null, 2, '/images/vakken/mechanisms-of-disease-2.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'circulatie-en-milieu-interieur-2', 'Circulatie en Milieu Interieur 2', 2, 5, null, 3, '/images/vakken/van-basis-tot-homeostase.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'waarnemen-denken-doen-2', 'Waarnemen, Denken, Doen 2', 2, 5, null, 4, '/images/vakken/vraagstukken-bewegen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'regulatie-en-afweer-3', 'Regulatie en Afweer 3', 2, 5, null, 5, '/images/vakken/mechanisms-of-disease-1.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'waarnemen-denken-doen-3', 'Waarnemen, Denken, Doen 3', 3, 10, null, 1, '/images/vakken/vraagstukken-psychische-gezondheid-en-hormonen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'ontwikkeling-voortplanting-en-veroudering-3', 'Ontwikkeling, Voortplanting en Veroudering 3', 3, 5, null, 2, '/images/vakken/vraagstukken-latere-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'circulatie-en-milieu-interieur-3', 'Circulatie en Milieu Interieur 3', 3, 5, null, 3, '/images/vakken/ecg-strook.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000023', 'regulatie-en-afweer-4', 'Regulatie en Afweer 4', 3, 5, null, 4, '/images/vakken/van-mens-tot-cel.webp', 'draft');
