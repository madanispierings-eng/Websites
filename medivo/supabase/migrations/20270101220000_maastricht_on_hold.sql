-- Maastricht on hold: it is not clear yet which periods end in a knowledge exam. Nothing is removed.
-- Bringing it back: set the university and its courses to 'draft' (admins only) or 'published'.
update public.universities set status = 'archived' where slug = 'universiteit-maastricht';
update public.courses set status = 'archived'
where curriculum_version_id = '00000000-0000-4000-8000-000000000027';
