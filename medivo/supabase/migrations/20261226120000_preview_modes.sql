-- The "Gratis kijkje" can also show a small part of the other modes: a few core medications, a few disorders
-- (with their cases) and one anatomy plate. Those rows are opened up with is_premium = false; the preview
-- points at them so the page shows exactly these, also to students who already bought the course.
-- Reading a free row no longer needs an account (like the free summary); practising still does, because
-- progress and answers are stored per student.

alter table public.course_previews
  add column medication_ids uuid[] not null default '{}',
  add column disorder_ids uuid[] not null default '{}',
  add column anatomy_image_id uuid references public.anatomy_images (id) on delete set null;

drop policy "core medications readable with access" on public.core_medications;
create policy "core medications readable with access" on public.core_medications for select using (
  public.is_admin() or (
    status = 'published'
    and (not is_premium or (auth.uid() is not null and public.has_course_access(course_id)))
  )
);

drop policy "disorders readable with access" on public.disorders;
create policy "disorders readable with access" on public.disorders for select using (
  public.is_admin() or (
    status = 'published'
    and (not is_premium or (auth.uid() is not null and public.has_course_access(course_id)))
  )
);

drop policy "anatomy structures readable with access" on public.anatomy_structures;
create policy "anatomy structures readable with access" on public.anatomy_structures for select using (
  public.is_admin() or (status = 'published' and (not is_premium or (auth.uid() is not null and public.has_course_access(course_id))))
);

drop policy "anatomy images readable with access" on public.anatomy_images;
create policy "anatomy images readable with access" on public.anatomy_images for select using (
  public.is_admin() or (status = 'published' and (not is_premium or (auth.uid() is not null and public.has_course_access(course_id))))
);
