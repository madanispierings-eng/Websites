-- A free look inside a course ("Gratis kijkje"): one complete lecture from the summary, readable by everyone.
-- The lecture's practice questions, flashcards and one worked-out learning objective are opened up by setting
-- is_premium = false on those rows; this table only holds the summary excerpt and points at the rest.

create table public.course_previews (
  course_id uuid primary key references public.courses (id) on delete cascade,
  -- The lecture whose practice questions and flashcards are free.
  topic_id uuid not null references public.topics (id) on delete restrict,
  -- One learning objective whose explanation is free (optional).
  objective_id uuid references public.learning_objectives (id) on delete set null,
  title text not null,
  -- Summary blocks of that lecture (same schema as summaries.content); images live under <course>/free/.
  summary jsonb not null default '[]'::jsonb check (jsonb_typeof(summary) = 'array'),
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint course_previews_reviewed_before_publish check (status <> 'published' or reviewed_at is not null)
);
create trigger course_previews_touch before update on public.course_previews
  for each row execute function public.touch_updated_at();

alter table public.course_previews enable row level security;
create policy "published previews readable" on public.course_previews for select using (status = 'published' or public.is_admin());
create policy "admins manage" on public.course_previews for all using (public.is_admin()) with check (public.is_admin());
