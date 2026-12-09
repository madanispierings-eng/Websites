-- Short explanation (2-3 sentences) shown in the image recognition mode after each answer:
-- how the organism causes disease and which picture it gives.
alter table public.microorganisms add column if not exists quiz_summary text not null default '';
