import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { StudySkills } from "@/components/selectie/study-skills";
import { TipList } from "@/components/selectie/tip-list";
import { studyTips, type Tip } from "@/lib/selectie/gids";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

const base = "/selectie-geneeskunde-leiden";
export const metadata: Metadata = {
  title: "Studievaardighedentest Geneeskunde Leiden oefenen",
  description: "Wen aan de vraagvorm van de studievaardighedentest Geneeskunde Leiden: zes soorten stellingen, uitleg van de tien schalen en een oefentest van 15 minuten.",
  alternates: { canonical: `${base}/studievaardigheden` },
};

const known: Tip[] = [
  { title: "De vraagvorm", text: "NOA vraagt in persoonlijkheidstests of je het eens bent met een uitspraak. Je kiest uit vijf antwoorden, van helemaal oneens tot helemaal eens. Leiden laat zelf geen vragen zien." },
  { title: "De inhoud", text: "Tien schalen, zoals zelfdiscipline, leergierigheid en zelfvertrouwen. Alle vragen gaan over studeren. Kennis heb je er niet voor nodig." },
  { title: "De controle", text: "Wie antwoordt wat goed klinkt, spreekt zichzelf over de hele lijst snel tegen. Leiden heeft uitgelegd dat dit tot een lagere score leidt. Hoe dat precies wordt berekend, is geheim." },
  { title: "Hoe zwaar het telt", text: "Van alle afvallers in ronde 1 valt een kwart af op deze test. In 2025 waren dat 181 van de 1225 kandidaten. Je score wordt vergeleken met die van de andere kandidaten." },
  { title: "De duur", text: "NOA noemt 10 tot 15 minuten. Het aantal vragen staat nergens." },
  { title: "Voorbereiden", text: "Volgens Leiden kun je je niet voorbereiden, omdat het gaat om hoe je bent. NOA raadt aan om eerlijk en spontaan te antwoorden en tijdens een test geen pauze te nemen." },
];

const sources = [
  { href: "https://noa-vu.nl/support/support-kandidaten/informatie-online-tests/", label: "NOA: uitleg van de vraagvormen voor kandidaten" },
  { href: "https://noa-vu.nl/media/b0lbmyot/persoonlijkheid-mpt-studie.pdf", label: "NOA: folder over de tien schalen" },
  { href: "https://noa-vu.nl/producten/online-assessments/losse-tests/persoonlijkheidstests/", label: "NOA: over eerlijk antwoorden en de duur" },
  { href: "https://www.universiteitleiden.nl/onderwijs/opleidingen/bachelor/geneeskunde/toelating-en-aanmelding/eerste-ronde", label: "Universiteit Leiden: eerste selectieronde" },
  { href: "https://www.organisatiegids.universiteitleiden.nl/binaries/content/assets/ul2staff/organisatiegids/universitaire-commissies/cbb/selectie--plaatsing/advies-cbb-s-25-010.pdf", label: "Universiteit Leiden: uitleg over strategisch antwoorden in een bezwaarzaak" },
];

export default async function StudySkillsPage() {
  const viewer = await getViewer();
  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <Breadcrumbs items={[{ href: base, label: "Selectie Geneeskunde Leiden" }, { label: "Studievaardighedentest" }]} back />
      <h1 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">Studievaardighedentest oefenen</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-ink">
        Een vragenlijst van ongeveer een kwartier over hoe jij studeert. Hier wen je aan de vraagvorm, zodat je op de testdag rustig en consequent kunt antwoorden.
      </p>
      <p className="mt-5 max-w-3xl rounded-lg border border-warn-line bg-warn-soft p-4 leading-relaxed text-navy">
        <strong>Een winnende strategie bestaat niet.</strong> Volgens Leiden leidt strategisch antwoorden tot tegenspraak, en dat kan je score verlagen. Je oefent hier dus hoe je de vragen leest, niet wat je moet invullen. Kies op de testdag wat bij jou past.
      </p>
      <div className="mt-8"><StudySkills signedIn={Boolean(viewer)} next={`${base}/studievaardigheden`} /></div>
      <section className="mt-14" aria-labelledby="bekend">
        <h2 id="bekend" className="mb-6 text-2xl font-semibold text-navy">Wat er bekend is over de test</h2>
        <TipList tips={known} />
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-ink">Alle stellingen en situaties op deze pagina hebben we zelf geschreven. Dit staat in de bronnen:</p>
        <ul className="mt-3 space-y-2">{sources.map((x) => <li key={x.href}><a href={x.href} target="_blank" rel="noopener noreferrer" className="font-medium text-blue hover:underline">{x.label}</a></li>)}</ul>
      </section>
      <section className="mt-14" aria-labelledby="tips"><h2 id="tips" className="mb-6 text-2xl font-semibold text-navy">Op de testdag</h2><TipList tips={studyTips} /></section>
    </main>
  );
}
