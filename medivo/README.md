# Medivo

Studieplatform voor de bachelor Geneeskunde aan de Universiteit Leiden. Next.js (App Router), TypeScript, Tailwind CSS,
shadcn/ui, Motion, Supabase (Postgres, Auth, Storage) en Zod.

## Status

| Onderdeel | Status |
| --- | --- |
| Design system, navigatie, homepage, vakkenoverzicht (zoeken + jaarfilter), over ons, FAQ, privacy | klaar |
| Vakdashboard `/vakken/[slug]` met de vier onderdelen | klaar |
| Samenvattingslezer (inhoudsopgave, zoeken, leesvoortgang, veilige gestructureerde inhoud, signed URLs) | klaar |
| Leerdoelen afvinken met voortgang | klaar |
| Overzicht oude tentamens (alleen met rechten, met bron) | klaar |
| Oefenomgeving: per onderwerp, gemengd, tentamenmodus met timer, fout beantwoorde vragen, markeren | klaar |
| Auth: registreren, inloggen, e-mailbevestiging, wachtwoord herstellen, uitloggen, beschermde routes | klaar |
| Studentendashboard (recent, voortgang, sessies, opgeslagen vragen, abonnement, profiel) | klaar |
| Beheer `/admin`: overzicht en vakbeheer (beschrijving, EC, publicatiestatus) | eerste versie |
| Beheer van onderwerpen, samenvattingen, leerdoelen en vragen via de UI | volgende fase |
| Stripe Checkout, webhooks, Customer Portal | volgende fase (schema `subscriptions`, `entitlements`, `products` staat klaar) |
| Account verwijderen vanuit het dashboard | volgende fase (vereist een server-side service-role functie) |

Er staat **geen medische inhoud** in de code of de seed, op één uitzondering na: MijnMedivo City (`src/lib/city/packs`), waar alle stof als concept is gemarkeerd. Onderwerpen, samenvattingen, leerdoelen en vragen worden via de
database toegevoegd en kunnen pas gepubliceerd worden na een vastgelegde review (`reviewed_at`). Tentamens en vragen
kunnen alleen gepubliceerd worden met geregelde rechten (`licensed`, `own_work` of `public_domain`); de database dwingt dat af.

## Architectuur

- **Catalogus**: `universities → programs → curriculum_versions → courses → topics → learning_objectives / summaries / questions`.
  Vakken hebben stabiele UUID's; de slug is per curriculumversie uniek.
- **Zonder Supabase** draait de publieke site op de ingebouwde catalogus (`src/lib/data/catalog-fallback.ts`, gelijk aan
  `supabase/seed.sql`, bewaakt door `tests/catalog.test.ts`). Accounts en leerinhoud tonen dan een eerlijke lege staat.
- **Antwoorden** staan in `question_answer_keys`, een tabel zonder leesrecht voor studenten. Antwoorden worden gecontroleerd
  door `submit_answer()` (security definer): één antwoord per vraag per sessie, herhaalde inzendingen geven het eerste antwoord
  terug, en in tentamenmodus blijft feedback verborgen tot `finish_practice_session()`.
- **Toegang** tot premium-inhoud loopt via `has_course_access()` (entitlement per vak of per opleiding) in RLS-policies,
  inclusief Storage. Bestanden staan in een privébucket en worden via kortlevende signed URLs geserveerd.
- **Rollen**: `profiles.role` (`student`/`admin`). Studenten kunnen hun rol niet wijzigen (kolomrechten); admin-routes
  controleren de rol server-side en RLS controleert alles nogmaals.
- **Inhoud** is gestructureerde JSON (Zod-schema in `src/lib/content/blocks.ts`), nooit HTML.

## Lokaal draaien

```bash
npm install
cp .env.example .env.local   # vul Supabase-gegevens in, of laat leeg voor alleen de publieke site
npm run dev
```

`/dev/oefenen` toont het oefenscherm met opvultekst en een nep-API, voor ontwikkeling en visuele controle.

## Online (Vercel)

Het Vercel-project gebruikt `medivo` als Root Directory en publiceert `main` automatisch. Tot de lancering staat de site
buiten zoekmachines (`robots.txt` en `X-Robots-Tag`) en is `/dev/oefenen` beschikbaar. Zet bij de lancering
`MEDIVO_LAUNCHED=1` in de Vercel-omgevingsvariabelen; `/dev/oefenen` geeft dan een 404 en de site wordt indexeerbaar.

## Supabase opzetten

1. Maak een project aan (regio in de EU) en zet `NEXT_PUBLIC_SUPABASE_URL` en `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (lokaal in `.env.local`, online in Vercel → Settings → Environment Variables, daarna opnieuw deployen).
2. Nieuw project: plak `supabase/setup.sql` (alle migraties plus de vakkenlijst) in de SQL Editor en klik op Run.
   Bestaand project: voer alleen nieuwe bestanden uit `supabase/migrations/` uit, of gebruik `supabase db push`.
   Na een nieuwe migratie: `scripts/build-setup-sql.sh` opnieuw draaien.
3. Authentication → URL Configuration: zet de Site URL op het websiteadres en voeg `<site>/**` toe als Redirect URL.
   De standaard e-mailtemplates werken (de links komen via `/auth/confirm` binnen).
4. Maak een beheerder nadat diegene zich heeft geregistreerd:
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = '<e-mail>');`

## Tests

```bash
npm test             # engine, catalogus/seed, redirect-veiligheid
npm run typecheck
npm run lint
PGHOST=localhost PGPORT=5432 PGUSER=postgres scripts/test-db.sh   # migraties + RLS/oefenengine op een lege scratch-Postgres
```

`scripts/test-db.sh` installeert een minimale Supabase-stub (rollen, `auth.users`, `auth.uid()`) en controleert onder meer
dat studenten geen antwoorden kunnen lezen, hun rol niet kunnen wijzigen, geen data van anderen zien, dubbele inzendingen
geen resultaten veranderen en tentamenmodus geen feedback lekt. Nooit tegen een echt Supabase-project draaien.

## MijnMedivo City (`/stad`)

Een stad die groeit door geneeskunde te oefenen. Alle leerstof is nog concept, daarom is `/stad` in productie alleen zichtbaar
voor beheerders. `CITY_PREVIEW=1` opent hem voor iedereen; lokaal staat hij altijd open.

```bash
npm run dev                          # http://localhost:3000/stad en http://localhost:3000/stad/teststand
npx vitest run tests/city            # spelregels, inhoud, spelvormen en patiëntenroutes
npm run stad:rapport                 # inhoudsrapport; met "-- --schrijf" naar docs/stad-voortgang.md
```

- **Spelregels** staan in `src/lib/city` en kennen geen scherm. Bedragen staan alleen in `economy.ts`. Elke wijziging loopt via een
  functie die een nieuwe stand of een foutmelding teruggeeft; `storage.ts` leest, rekent en schrijft in één IndexedDB-transactie.
- **Opslag** is lokaal in de browser (gastmodus), met export en import bij Profiel. Er is geen koppeling met studievoortgang of
  accounts. Voor online spelen moeten beoordeling, prijzen en uitbetaling eerst naar de server.
- **Teststand** (`/stad/teststand`): voorbeeldsteden (nieuw, 195 botten, 996 munten, proeve klaar, gestopt bij vraag 137, herhalen,
  buikroute), het spelvormenlab en alle gebouwen. Bestaat niet op de productiesite.

**Inhoud toevoegen.** Maak `src/lib/city/packs/<gebouw>.ts` met `export const pack: ContentPack` en meld het aan in `packs/index.ts`.
Elk begrip heeft een vast id, één gebied, minstens twee varianten, een uitleg en een bron. Tien begrippen met een werkende opdracht
maken een gebouw koopbaar; de proeve opent pas als de hele kernset uit de catalogus een toetsvraag heeft. Wijzig nooit een bestaand id:
daar hangt de voortgang van spelers aan. `validatePack` controleert sleutels, beelden en bronnen. Patiëntenroutes staan in
`src/lib/city/routes-data` en worden gecontroleerd door `validateRoute`.

**Rondes en routes.** Oefenronde, mix, herhalen, fouten, praktijkuitdaging, grote proeve en oefenmix (uitslag achteraf, met optionele klok).
Een tentamenmodus bestaat niet: daarvoor is een gecontroleerde toetsmatrijs nodig. Elke kennismakingsroute heeft twee varianten.

**Publiceren.** `reviewStatus` gaat van `draft` naar `reviewed` naar `published`. Dat doet een mens die de vraag, het beeld
(`reviewedAt`) en de bron heeft nagekeken. In de publieke stand telt alleen `published`; testinhoud heeft altijd een eigen opslag.

**Openstaand.** Medische beoordeling van alle vragen, beelden en casussen. De volledige stand per gebouw staat in
`docs/stad-voortgang.md`. Volgende mijlpaal: de skeletset laten nakijken en publiceren, en de kernset van de Spierarena afmaken
zodat ook daar de proeve opengaat.

## Beeld

Foto's van Unsplash (Unsplash-licentie); naamsvermelding staat in de footer (`src/lib/site.ts`).
De anatomische beelden in de stad zijn eigen weergaven van BodyParts3D 4.0 (CC BY 4.0); zie `scripts/stad/beelden/README.md`.
