-- Free course content (<course uuid>/free/…, e.g. the images of the "Gratis kijkje") is readable without an
-- account too, so a visitor can try a course before signing up. Premium files still need access.
-- Skipped on plain Postgres (tests), where the storage schema does not exist.

do $migration$
begin
  if not exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    raise notice 'storage schema not found, skipping storage policy';
    return;
  end if;

  execute $p$
    create policy "free course content readable by visitors" on storage.objects for select to anon using (
      bucket_id = 'course-content'
      and (storage.foldername(name))[2] = 'free'
      and exists (
        select 1 from public.courses c
        where c.id::text = (storage.foldername(name))[1] and c.status = 'published'
      )
    )
  $p$;
end
$migration$;
