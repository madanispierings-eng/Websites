-- Tentamenbijlage (formules, referentiewaarden, ECG-criteria) die studenten tijdens het tentamen mogen raadplegen.
-- Pad in de bucket course-content; de site serveert het via /inhoud/… met de RLS van de bezoeker.
alter table public.exams add column appendix_path text;
