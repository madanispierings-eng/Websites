-- Essential microorganisms: de micro-organismen die een student van een vak moet kennen (bij MOD1 de
-- "Selfstudy Table Microorganisms"). Per organisme de vijf kolommen van die tabel (infectie en
-- klinisch beeld, pathogenese en virulentiefactoren, afweerstoornis, diagnostiek, behandeling), een
-- korte typering, een uitleg in de summary-markup en beelden (microscopie, klinisch). Getoond als
-- flashcards, als uitklapbaar overzicht en als beeldherkenning (beeld zien, naam typen; aliases
-- zijn de andere goed gerekende antwoorden).
create table public.microorganisms (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  slug text not null,
  -- Groep (bv. "Bacteria", "Viruses") met de volgorde van de groepen.
  category text not null,
  category_sort integer not null default 0,
  name text not null,
  sort_order integer not null default 0,
  aliases text[] not null default '{}',
  characteristics text not null default '',
  clinical text not null,
  pathogenesis text not null,
  host_defense text not null,
  diagnostics text not null,
  treatment text not null,
  explanation text not null default '',
  -- [{ "path": "<opslagpad in course-content>", "kind": "microscopy|clinical|culture|schematic",
  --    "caption": "...", "source": "...", "quiz": true }]
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  -- False: geen rij van de tabel zelf, alleen beeldherkenning (bv. een extra organisme uit de colleges).
  in_table boolean not null default true,
  is_premium boolean not null default true,
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, slug),
  constraint microorganisms_publishable check (status <> 'published' or reviewed_at is not null)
);
create index microorganisms_course on public.microorganisms (course_id, category_sort, sort_order);

alter table public.microorganisms enable row level security;

create policy "microorganisms readable with access" on public.microorganisms for select using (
  public.is_admin() or (
    status = 'published' and auth.uid() is not null
    and (not is_premium or public.has_course_access(course_id))
  )
);
create policy "admins manage microorganisms" on public.microorganisms for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Het tabblad en de kaart Essential Microorganisms verschijnen alleen bij een vak met gepubliceerde
-- micro-organismen.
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
  where exists (select 1 from public.courses where id = p_course_id and status = 'published');
$$;
