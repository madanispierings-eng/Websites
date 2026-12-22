# Design-werkwijze

In dit project zijn design-skills, component-bibliotheken en browsertools geïnstalleerd. Gebruik ze in deze volgorde, met elk een eigen rol, zodat esthetische regels elkaar niet tegenspreken.

1. **Richting bepalen (één leidende stijl):** gebruik `design-taste-frontend` (TasteSkill) voor websites en landingspagina's. Gebruik `frontend-design` alleen als TasteSkill niet past of als de gebruiker erom vraagt. Combineer ze niet binnen één pagina.
2. **Design system:** gebruik `ui-ux-pro-max` om kleurenpaletten, lettertype-combinaties en stijlkeuzes op te zoeken die passen bij de branche, en leg ze vast als CSS-variabelen of design tokens. Neem dit over binnen de richting uit stap 1, niet ernaast.
3. **Componenten:** zoek in een React/Tailwind-project eerst via de `shadcn` MCP-server naar een bestaand component voordat je er zelf een bouwt. Pas het daarna aan op de gekozen stijl.
4. **Animatie:** gebruik de `gsap-*` skills voor scroll-animaties (ScrollTrigger), timelines en transities. Gebruik Emil Kowalski's `animate` om te bepalen óf en hoe iets beweegt (doel, curve, duur, onderbreken), en `animation-performance` als iets hapert. Houd beweging doelgericht en respecteer `prefers-reduced-motion`.
5. **Afwerking:** gebruik `impeccable` (bijv. `/impeccable critique`, `/impeccable polish`, `/impeccable audit`) om typische AI-designfouten op te sporen, en `review-animations` (of `improve-animations` voor een hele site) om de beweging te beoordelen. `emil-design-eng` en `break-ui` helpen bij details en randgevallen.
6. **Controleren:** laat de `visual-qa` agent de pagina in een echte browser bekijken (Playwright of Chrome DevTools) en fouten herstellen.

Lever nooit UI-werk op zonder stap 6.

De skills staan in `.claude/skills/` (bronnen in `skills-lock.json`); bijwerken met `npx skills update` en `npx impeccable install --force`.

# Scrapen

Gebruik voor het binnenhalen van (complete) websites de `website-scraper` agent. Respecteer `robots.txt` en test eerst op een klein aantal pagina's.

# Medivo: database en publiceren

- Supabase-project `medivo` (`cnslqzwikmtxomukziub`). Gegevens lezen en schrijven gaat via de REST-API (`SUPABASE_SECRET_KEY`), de opbouw (migraties) via de Management API op `api.supabase.com` (toegangstoken als network secret).
- Migraties draaien via `curl -sS -X POST https://api.supabase.com/v1/projects/cnslqzwikmtxomukziub/database/query -H "Content-Type: application/json" --data-binary @<bestand met {"query": ...}>` (precies zo beginnen: daarvoor staat een toestemmingsregel in `.claude/settings.json`).
- Nieuwe migraties in `medivo/supabase/migrations/` mag je zelf op de live database uitvoeren, zonder eerst te vragen, mits ze eerst lokaal slagen met `scripts/test-db.sh` en als één transactie. Draai daarna `scripts/build-setup-sql.sh`.
- Inhoud (samenvattingen, oefenvragen, tentamens) direct publiceren, geen concepten. Zet `reviewed_at` en `reviewed_by` op het admin-account van de eigenaar.
- Vraag wel eerst bij migraties die gegevens verwijderen of overschrijven.
- Vakken in `contentSoon` (`medivo/src/lib/site.ts`) zijn te koop, maar de inhoud is nog dicht. Vrijgeven = de slug uit `contentSoon` halen, live zetten, en op dezelfde dag `medivo/scripts/release-course-sql.sh <slug>` uitvoeren (als query via de Management API), zodat de 4 maanden toegang van eerdere kopers vanaf de vrijgave tellen. Dit verlengt alleen; vragen is niet nodig.

# Medivo: stijl van samenvattingen (voor elk vak)

De eigenaar wil overzichtelijke, zakelijke samenvattingen in deze stijl (voorbeeld gegeven op 11-12-2026; dat voorbeeld was een commerciële samenvatting en dient ALLEEN als stijlvoorbeeld, nooit als bron van tekst of beelden):

- Per college een h2 met type + onderwerp (HC, WC, SO, PD, KC, E-learning), dan het blok `Leerdoelen`. Geen kop "Introductie"; hooguit één inleidende zin.
- Onder elk college één kopniveau (`###`, geen `####`): korte, zakelijke kopjes per onderwerp (één begrip of proces per kopje), daaronder rustige doorlopende alinea's van 2-6 zinnen: wat het is, hoe het werkt, waarom. Geen kopjes boven één zin, geen alinea's van één zin, geen kale woordlijstjes. Geen bijles-toon of retorische vragen.
- Vet spaarzaam (eigenaar vond 12% vet onoverzichtelijk; doel ≤ 4% van de woorden): alleen een echt kernbegrip bij de eerste vermelding, hooguit 1-2 per alinea; geen vet in tabelcellen, geen vette getallen of gewone woorden.
- Processen eenvoudig en wat schematischer: kort proces in een gewone zin (eventueel "Het mechanisme: a → b → c."), langer proces als inleidende zin plus genummerde stappen. Nooit een losse pijlketen-regel zonder zin eromheen. Pijlen mogen verder in de Kern; geen em-dashes.
- Soorten en indelingen als opsomming `**Term**: korte uitleg`; vergelijkingen als tabel.
- Veel goede figuren uit het originele universiteitsmateriaal (schema's, procesfiguren, grafieken, anatomie, histologie, beeldvorming), direct na de alinea die ze uitleggen, met een bijschrift dat begint met een vetgedrukte titel.
- Eindig elk college met een kader `Kern van dit college` met ALLE kernpunten als compacte bullets (pijlketens, afkapwaarden erin); liever volledig dan kort. Eventueel 2-3 quizvragen direct ervoor.
- Bron: alleen het originele lesmateriaal van de universiteit zelf.

# Live zetten (deploy)

- De site deployt via **Vercel**, niet Netlify. Productie draait op de `main`-branch: zodra er naar `main` wordt gepusht, deployt Vercel automatisch naar productie.
- "Live zetten" van een codewijziging = de dev-branch via een PR **squash-mergen** naar `main` (zoals de eerdere PR's). Zet de dev-branch daarna weer op de nieuwe `main`.
- Je hoeft **niet te vragen** of je iets live mag zetten als de eigenaar om een wijziging vraagt; zet het gewoon live als het werkt (typecheck/lint schoon, waar relevant visueel gecontroleerd).
- Databasewijzigingen (inhoud/migraties) zijn direct live via de API en hoeven niet via Vercel.
