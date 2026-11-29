-- Ziektebeelden per vak op de eigen manier van dat vak: een eigen niveaulijst (bijvoorbeeld A, B en C
-- in plaats van 1 en 2) en een eigen indeling (bijvoorbeeld per vakgebied in plaats van per thema).
-- Niveau 3 = "weet van het bestaan". Zonder schema blijft alles zoals het was.
alter table public.disorders drop constraint if exists disorders_level_check;
alter table public.disorders add constraint disorders_level_check check (level in (1, 2, 3));

-- Vakgebieden (of andere categorieën) waartoe een ziektebeeld hoort; de volgorde staat in het schema.
alter table public.disorders add column categories text[] not null default '{}';

-- {"levels": {"1": {"short","tag","what"}, ...}, "groupNoun": ["vakgebied","vakgebieden"], "categories": [...]}
alter table public.courses add column disorder_scheme jsonb;
alter table public.courses add constraint courses_disorder_scheme_object
  check (disorder_scheme is null or jsonb_typeof(disorder_scheme) = 'object');
