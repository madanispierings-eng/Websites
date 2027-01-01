-- Groningen, Utrecht, Nijmegen and Maastricht: hidden (draft), so only admins see them. Only courses that end in a knowledge exam.
-- Sources (2026-2027): toetsplan bachelor RUG, OER bachelor UU (appendix 1b), OER bachelor Radboud (appendix II), OER BA-GEN curriculum 2022 Maastricht (art. 2.2).
-- Utrecht: the new curriculum (DNUA), which replaces CRU+ year by year until 2028-2029.
-- Nijmegen: the exams "Klinische vraagstukken" give EC per level, not per cluster (A to E), so the clusters have no EC.
-- Maastricht gives its EC for the whole programme; the periods have a length in weeks.

insert into public.universities (id, slug, name, short_name, status) values
  ('00000000-0000-4000-8000-000000000004', 'rijksuniversiteit-groningen', 'Rijksuniversiteit Groningen', 'Groningen', 'draft'),
  ('00000000-0000-4000-8000-000000000005', 'universiteit-utrecht', 'Universiteit Utrecht', 'Utrecht', 'draft'),
  ('00000000-0000-4000-8000-000000000006', 'radboud-universiteit', 'Radboud Universiteit', 'Nijmegen', 'draft'),
  ('00000000-0000-4000-8000-000000000007', 'universiteit-maastricht', 'Universiteit Maastricht', 'Maastricht', 'draft');
insert into public.programs (id, university_id, slug, name, degree_level) values
  ('00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-000000000004', 'bachelor-geneeskunde', 'Bachelor Geneeskunde', 'bachelor'),
  ('00000000-0000-4000-8000-000000000015', '00000000-0000-4000-8000-000000000005', 'bachelor-geneeskunde', 'Bachelor Geneeskunde', 'bachelor'),
  ('00000000-0000-4000-8000-000000000016', '00000000-0000-4000-8000-000000000006', 'bachelor-geneeskunde', 'Bachelor Geneeskunde', 'bachelor'),
  ('00000000-0000-4000-8000-000000000017', '00000000-0000-4000-8000-000000000007', 'bachelor-geneeskunde', 'Bachelor Geneeskunde', 'bachelor');
insert into public.curriculum_versions (id, program_id, label, is_current) values
  ('00000000-0000-4000-8000-000000000024', '00000000-0000-4000-8000-000000000014', 'G2020', true),
  ('00000000-0000-4000-8000-000000000025', '00000000-0000-4000-8000-000000000015', 'De Nieuwe Utrechtse Arts', true),
  ('00000000-0000-4000-8000-000000000026', '00000000-0000-4000-8000-000000000016', 'Curriculum 2026-2027', true),
  ('00000000-0000-4000-8000-000000000027', '00000000-0000-4000-8000-000000000017', 'Curriculum 2022', true);

insert into public.courses (curriculum_version_id, slug, title, study_year, ec, weeks, sort_order, hero_image, status) values
  ('00000000-0000-4000-8000-000000000024', 'ontwikkeling-en-energiemetabolisme', 'Ontwikkeling en Energiemetabolisme', 1, 5, null, 1, '/images/vakken/van-cel-tot-molecuul.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'endocriene-regulatie-bloed-en-nieuwvorming', 'Endocriene Regulatie, Bloed en Nieuwvorming', 1, 7, null, 2, '/images/vakken/sturing-en-stofwisseling.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'infectie-en-afweer', 'Infectie en Afweer', 1, 6, null, 3, '/images/vakken/mechanisms-of-disease-1.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'ischemie', 'Ischemie', 1, 5, null, 4, '/images/hartmodel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'letsel-abcde', 'Letsel (ABCDE)', 1, 5, null, 5, '/images/vakken/vraagstukken-spoedeisende-zorg.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'veroudering-kwetsbaarheid-en-ziekte', 'Veroudering, Kwetsbaarheid en Ziekte', 1, 7, null, 6, '/images/vakken/vraagstukken-latere-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'systeemziekten', 'Systeemziekten', 2, 5, null, 1, '/images/vakken/van-mens-tot-cel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'benauwd-en-moe', 'Benauwd en Moe', 2, 6, null, 2, '/images/vakken/van-basis-tot-homeostase.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'tractus-digestivus-en-nieuwvormingen', 'Tractus Digestivus en Nieuwvormingen', 2, 7, null, 3, '/images/vakken/mechanisms-of-disease-2.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'hormonen-en-voortplanting', 'Hormonen en Voortplanting', 2, 5, null, 4, '/images/vakken/vraagstukken-buik.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'vrouw-en-kind', 'Vrouw en Kind', 2, 5, null, 5, '/images/vakken/zwangerschap.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'groei-en-ontwikkeling', 'Groei en Ontwikkeling', 2, 8, null, 6, '/images/vakken/kind-blokken.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'waarnemen-en-reageren', 'Waarnemen en Reageren', 3, 6, null, 1, '/images/microscoop.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'hersenen-en-cognitie', 'Hersenen en Cognitie', 3, 6, null, 2, '/images/vakken/hersenen-en-aansturing.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'psychiatrische-gezondheid-en-ziekte', 'Psychiatrische Gezondheid en Ziekte', 3, 6, null, 3, '/images/vakken/vraagstukken-psychische-gezondheid-en-hormonen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'acute-geneeskunde-1', 'Acute Geneeskunde I', 3, 4, null, 4, '/images/vakken/ecg-strook.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000024', 'acute-geneeskunde-2', 'Acute Geneeskunde II', 3, 4, null, 5, '/images/medicatie.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'basis-van-gezondheid-en-ziekte', 'Basis van Gezondheid en Ziekte', 1, 10, null, 1, '/images/vakken/van-cel-tot-molecuul.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'circulatie-en-respiratie', 'Circulatie & Respiratie', 1, 9.5, null, 2, '/images/hartmodel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'zenuwstelsel-en-psyche', 'Zenuwstelsel & Psyche', 1, 9.5, null, 3, '/images/vakken/hersenen-en-aansturing.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'metabolisme-en-spijsvertering', 'Metabolisme & Spijsvertering', 1, 9.5, null, 4, '/images/vakken/sturing-en-stofwisseling.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'urogenitaal-en-hormonaal-systeem', 'Urogenitaal & Hormonaal Systeem', 2, 10, null, 1, '/images/vakken/vraagstukken-buik.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'bewegen-en-waarnemen', 'Bewegen & Waarnemen', 2, 10, null, 2, '/images/vakken/vraagstukken-bewegen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'levensloop', 'Levensloop', 2, 10, null, 3, '/images/vakken/vraagstukken-latere-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'klinische-uitdagingen-en-complexe-zorg', 'Klinische Uitdagingen & Complexe Zorg', 3, 13, null, 1, '/images/vakken/van-basis-tot-homeostase.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000025', 'hematologie-en-oncologie', 'Hematologie & Oncologie', 3, 6, null, 2, '/images/vakken/mechanisms-of-disease-2.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q1-verwondering', 'MGZ Q1: Verwondering', 1, 6.5, null, 1, '/images/vakken/van-mens-tot-cel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q2-nature-and-nurture', 'MGZ Q2: Nature and Nurture', 1, 6.5, null, 2, '/images/vakken/van-cel-tot-molecuul.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q3-homeostase', 'MGZ Q3: Homeostase', 1, 6.5, null, 3, '/images/vakken/van-basis-tot-homeostase.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q4-aanval-en-verdediging', 'MGZ Q4: Aanval en Verdediging', 1, 6.5, null, 4, '/images/vakken/mechanisms-of-disease-1.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q5-levensfasen-en-nieuwvorming', 'MGZ Q5: Levensfasen en Nieuwvorming', 2, 6.5, null, 1, '/images/vakken/vraagstukken-voortplanting-en-vroege-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q6-beweging-en-stroming', 'MGZ Q6: Beweging en Stroming', 2, 6.5, null, 2, '/images/vakken/vraagstukken-bewegen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'mgz-q7-en-q8', 'MGZ Q7 en Q8', 2, 1.5, null, 3, '/images/microscoop.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'kvs-a-circulatie-respiratie-en-nierfalen', 'KVS A: Circulatie, Respiratie en Nierfalen', 2, null, null, 4, '/images/hartmodel.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'kvs-b-zenuwstelsel-zintuigen-en-bewegingsapparaat', 'KVS B: Zenuwstelsel, Zintuigen en Bewegingsapparaat', 2, null, null, 5, '/images/vakken/hersenen-en-aansturing.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'kvs-c-abdomen-kleine-bekken-en-urogenitaal-stelsel', 'KVS C: Abdomen, Kleine Bekken en Urogenitaal Stelsel', 3, null, null, 1, '/images/vakken/vraagstukken-buik.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'kvs-d-zenuwstelsel-psychoproblematiek-en-huid', 'KVS D: Zenuwstelsel, Psychoproblematiek en Huid', 3, null, null, 2, '/images/vakken/vraagstukken-psychische-gezondheid-en-hormonen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000026', 'kvs-e-algemeen-en-integratie', 'KVS E: Algemeen en Integratie', 3, null, null, 3, '/images/medicatie.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'acute-zorg-1', 'Acute Zorg I', 1, null, 10, 1, '/images/vakken/vraagstukken-spoedeisende-zorg.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'kortdurende-zorg-1', 'Kortdurende Zorg I', 1, null, 10, 2, '/images/vakken/mechanisms-of-disease-1.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'chronische-zorg-1', 'Chronische Zorg I', 1, null, 10, 3, '/images/vakken/sturing-en-stofwisseling.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'gezondheidszorg', 'Gezondheidszorg', 1, null, 10, 4, '/images/vakken/kind-blokken.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'kortdurende-zorg-2', 'Kortdurende Zorg II', 2, null, 10, 1, '/images/vakken/vraagstukken-buik.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'acute-zorg-2', 'Acute Zorg II', 2, null, 10, 2, '/images/vakken/ecg-strook.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'preventie', 'Preventie', 2, null, 10, 3, '/images/vakken/van-basis-tot-homeostase.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'chronische-zorg-2', 'Chronische Zorg II', 2, null, 10, 4, '/images/vakken/vraagstukken-latere-levensfasen.webp', 'draft'),
  ('00000000-0000-4000-8000-000000000027', 'geintegreerde-zorg', 'Geïntegreerde Zorg', 3, null, 20, 1, '/images/vakken/vraagstukken-psychische-gezondheid-en-hormonen.webp', 'draft');

