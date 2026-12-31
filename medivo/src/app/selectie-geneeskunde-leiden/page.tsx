import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqList } from "@/components/faq-list";
import { AccountNote } from "@/components/selectie/account-note";
import { NoteGuide } from "@/components/selectie/note-guide";
import { SampleQuestions } from "@/components/selectie/sample-questions";
import { TipList } from "@/components/selectie/tip-list";
import { Button } from "@/components/ui/button";
import { parts } from "@/lib/selectie";
import { amsterdamToday, dayLabel, daysBetween, selectionDates } from "@/lib/selectie/dates";
import { dayTips, plan, roundTwoTips } from "@/lib/selectie/gids";
import { roundSize, STEPS } from "@/lib/selectie/ladder";
import { openStep, streak, totalQuestions } from "@/lib/selectie/rounds";
import { getRounds, getSelectionResults } from "@/lib/selectie/server";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

const base = "/selectie-geneeskunde-leiden";
export const metadata: Metadata = {
  title: { absolute: "Decentrale selectie Geneeskunde Leiden 2027: gratis oefenen" },
  description: "Oefen gratis voor de decentrale selectie Geneeskunde in Leiden: alle acht onderdelen van de capaciteitentest, de studievaardighedentest en een toets op tijd.",
  alternates: { canonical: base },
};

const official = "https://www.universiteitleiden.nl/onderwijs/opleidingen/bachelor/geneeskunde/toelating-en-aanmelding";
const sources = [
  { href: `${official}/stappen`, label: "Universiteit Leiden: stappen en data" },
  { href: `${official}/eerste-ronde`, label: "Universiteit Leiden: eerste ronde" },
  { href: `${official}/tweede-ronde`, label: "Universiteit Leiden: tweede ronde" },
  { href: "https://noa-vu.nl/support/oefen-capaciteitentests/oefenen-met-de-mct-h/", label: "NOA: oefenomgeving van de capaciteitentest" },
  { href: "https://noa-vu.nl/producten/online-tests/losse-tests/persoonlijkheidtests/mpt-bs-studie/", label: "NOA: de studievaardighedenvragenlijst" },
  { href: "https://noa-vu.nl/support/support-kandidaten/informatie-online-tests/", label: "NOA: uitleg van de vraagvormen voor kandidaten" },
];

const faq = [
  { q: "Kun je oefenen voor de decentrale selectie Geneeskunde in Leiden?", a: "Ja, vooral voor de capaciteitentest in ronde 1. Je kunt alle acht vraagvormen oefenen en leren om sneller te werken. Bij de studievaardighedentest kun je wennen aan de vraagvorm, maar een trucje bestaat niet. De onderwerpen van de colleges in ronde 2 zijn vooraf niet bekend, maar je kunt wel oefenen hoe je op één dag veel leert." },
  { q: "Wanneer is de selectie Geneeskunde Leiden in 2027?", a: "Aanmelden in Studielink kan tot en met 15 januari 2027. Ronde 1 met de tests is op 12 februari 2027 en ronde 2, de onderwijsdag, op 12 maart 2027. Je rangnummer krijg je op 15 april 2027." },
  { q: "Kun je de studievaardighedentest oefenen?", a: "De vraagvorm wel, de antwoorden niet. Je kunt leren om omgekeerde stellingen en ontkenningen goed te lezen en om vlot te antwoorden. Een winnende strategie bestaat niet. Volgens Leiden leidt strategisch antwoorden tot tegenspraak, en dat kan je score verlagen." },
  { q: "Is dit echt gratis?", a: "Ja. Level 1 van elk onderdeel doe je zonder account. Voor de andere levels en de toetsen maak je een gratis account. Dan slaan we ook je voortgang op. Je betaalt niets." },
  { q: "Zijn dit de echte vragen?", a: "Nee. De echte vragen zijn geheim. We hebben alle vragen zelf gemaakt in de vorm die NOA, de maker van de test, op zijn eigen site laat zien." },
  { q: "Heeft oefenen wel zin?", a: "Je leert de vraagvormen en je tempo kennen, zodat je op de dag zelf geen tijd verliest aan uitzoeken wat de bedoeling is. Hoeveel punten dat oplevert, verschilt per persoon. Een plaats kunnen we niet beloven." },
  { q: "Wat is het verschil tussen route A en route B?", a: "Route A is voor kandidaten die in mei 2027 voor het eerst een volledig vwo-examen doen. Bij hen tellen de cijfers van 5 vwo mee voor het rangnummer. Alle andere kandidaten vallen onder route B. Bij hen telt de score op de capaciteitentest mee." },
  { q: "Hoe vaak mag ik meedoen?", a: "Je mag twee keer meedoen in Leiden, en drie keer in heel Nederland." },
  { q: "Hoort MijnMedivo bij de universiteit?", a: "Nee. MijnMedivo is een onafhankelijk studieplatform. Controleer data en regels altijd op de site van de Universiteit Leiden." },
];

const h2 = "text-2xl font-bold tracking-[-0.02em] text-navy sm:text-3xl";

export default async function SelectionPage() {
  const [viewer, results, rounds] = await Promise.all([getViewer(), getSelectionResults(), getRounds()]);
  const latest = new Map<string, (typeof results)[number]>();
  for (const r of results) if (!latest.has(r.kind)) latest.set(r.kind, r);
  const today = amsterdamToday();
  const next = selectionDates.find((d) => d.date >= today);
  const wait = next ? daysBetween(today, next.date) : 0;
  const test = latest.get("proeftoets") ?? latest.get("halve-proeftoets");
  const made = rounds.reduce((t, r) => t + roundSize(r.part), 0), inARow = streak(rounds, today);
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };

  return (
    <main id="inhoud">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="border-b border-line bg-white">
        <div className={cn(container, "grid gap-10 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:py-16")}>
          <div>
            <h1 className="text-[2.1rem] font-bold leading-[1.1] tracking-[-0.03em] text-navy sm:text-5xl">Decentrale selectie Geneeskunde Leiden oefenen</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-ink">
              Een pittige selectie: ruim 1300 kandidaten voor 320 plaatsen. Oefen gratis en zo veel als je wilt, tot je sneller en nauwkeuriger bent dan de rest.
            </p>
            {next ? (
              <p className="mt-6 text-navy"><strong className="text-xl">{next.when ? "Binnenkort" : wait === 0 ? "Vandaag" : wait === 1 ? "Nog 1 dag" : `Nog ${wait} dagen`}</strong><span className="block text-muted-ink">{next.label}, {next.when?.toLowerCase() ?? dayLabel(next.date)}</span></p>
            ) : null}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg" className="h-12 px-6 text-[0.95rem] font-semibold"><Link href="#capaciteitentest">Kies een onderdeel <ArrowRight aria-hidden="true" /></Link></Button>
              <a href="#aanpak" className="font-semibold text-blue hover:underline">Bekijk de aanpak</a>
            </div>
            {viewer ? null : <p className="mt-5 max-w-xl leading-relaxed text-navy">Level 1 doe je zonder account. Met een <Link href={`/registreren?volgende=${encodeURIComponent(base)}`} className="font-semibold text-blue hover:underline">gratis account</Link> slaan we je voortgang op en kun je alle levels maken.</p>}
          </div>
          <Image src="/images/lumc.webp" alt="Het gebouw van het LUMC in Leiden" width={1600} height={1200} priority sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] w-full rounded-xl object-cover" />
        </div>
      </section>

      <section className={cn(container, "pt-14 lg:pt-20")} aria-labelledby="voorbeeld">
        <h2 id="voorbeeld" className={h2}>Voorbeeldvragen van de capaciteitentest</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-ink">Zo zien vier van de acht onderdelen eruit. We hebben deze vragen zelf gemaakt. Kies een antwoord, dan zie je meteen of het klopt.</p>
        <SampleQuestions />
      </section>

      <section className={cn(container, "py-14 lg:py-20")} aria-labelledby="werking">
        <h2 id="werking" className={h2}>Zo werkt de selectie</h2>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div className="max-w-xl space-y-4 leading-relaxed text-navy/90">
            <p>In 2026 deden 1355 mensen mee aan de eerste ronde. Daarvan gingen er 500 door. Uiteindelijk zijn er 320 plaatsen.</p>
            <p><strong>Ronde 1</strong> bestaat uit twee tests op één dag. Van alle afvallers valt eerst een kwart af op de studievaardighedentest. De rest valt af op de capaciteitentest. De capaciteitentest weegt dus het zwaarst, maar de andere test kan je ook uitschakelen.</p>
            <p><strong>Ronde 2</strong> is een onderwijsdag. Je krijgt drie korte colleges, werkt de stof uit in een groep en maakt een eindtoets.</p>
            <p><strong>Je rangnummer</strong> hangt vooral af van ronde 2. Hoor je daar bij de beste 25%, dan krijg je zeker een plaats. Bij de middelste helft telt ook iets anders mee: bij route A je cijfers van 5 vwo, bij route B je capaciteitentest.</p>
          </div>
          <ol className="divide-y divide-line rounded-xl border border-line bg-white px-5 shadow-[var(--shadow-card)] sm:px-7">
            {selectionDates.map((d) => (
              <li key={d.date} className={cn("grid grid-cols-[6.5rem_1fr] gap-4 py-4", d.date < today && "opacity-55")}>
                <time dateTime={d.date} className="font-semibold text-blue">{d.when ?? dayLabel(d.date)}</time>
                <span><span className="block font-semibold text-navy">{d.label}</span><span className="mt-0.5 block text-sm leading-relaxed text-muted-ink">{d.detail}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="aanpak" className="scroll-mt-20 border-y border-line bg-sky" aria-labelledby="aanpak-t">
        <div className={cn(container, "grid gap-10 py-14 lg:grid-cols-2 lg:py-20")}>
          <div className="max-w-xl">
            <h2 id="aanpak-t" className={h2}>Begin minstens een maand van tevoren</h2>
            <div className="mt-4 space-y-4 leading-relaxed text-navy/90">
              <p><strong>In 2026 viel 63% van de kandidaten af in de eerste ronde.</strong> Driekwart van hen viel af op de capaciteitentest. Dit is dus een pittige selectie, waarin je het opneemt tegen anderen die net zo graag arts willen worden.</p>
              <p>Snelheid bouw je niet op in een weekend. Wie een maand van tevoren begint en elke dag oefent, herkent de vraagvormen sneller en houdt tijd over voor de vragen waar anderen op vastlopen. Zo speel je je competitie weg.</p>
              <p>Hoeveel je per dag doet, bepaal je zelf. Zorg vooral dat je zo veel mogelijk hebt geoefend voordat de testdag er is.</p>
            </div>
            {made ? <p className="mt-6 font-medium text-navy">Je hebt al {made} vragen geoefend{inARow > 1 ? `, ${inARow} dagen op rij` : ""}.</p> : null}
          </div>
          <ol className="space-y-6">
            {plan.map((p, i) => (
              <li key={p.title} className="grid grid-cols-[2rem_1fr] gap-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-blue text-sm font-semibold text-white" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="pt-0.5 text-lg font-semibold text-navy">{p.title}</h3>
                  <p className="mt-1 leading-relaxed text-navy/90">{p.text}</p>
                  {p.link ? <Link href={p.link.href} className="mt-1.5 inline-block font-semibold text-blue hover:underline">{p.link.label}</Link> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="capaciteitentest" className={cn(container, "scroll-mt-20 py-14 lg:py-20")} aria-labelledby="cap-t">
        <h2 id="cap-t" className={h2}>Ronde 1: de capaciteitentest</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-ink">Acht onderdelen met elk tien levels, samen ruim {Math.floor(totalQuestions / 500) * 500} vragen. Bij elk onderdeel lees je eerst de theorie met trucjes. Daarna begin je op het makkelijkste level. Een level hoger kom je pas als je genoeg goed hebt én snel genoeg bent.</p>
        {viewer ? null : <AccountNote className="mt-8" next={`${base}#capaciteitentest`} text="Level 1 van elk onderdeel oefen je zonder account. Met een gratis account slaan we je voortgang op en kun je alle tien de levels en de toetsen maken." />}
        <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
          {parts.map((p) => {
            const r = latest.get(`onderdeel:${p.id}`);
            return (
              <li key={p.id} className="border-b border-line">
                <Link href={`${base}/oefenen/${p.id}`} className="group flex h-full items-center justify-between gap-4 py-5">
                  <span><span className="block text-lg font-semibold text-navy group-hover:text-blue">{p.title}</span><span className="mt-0.5 block leading-relaxed text-muted-ink">{p.task}</span>
                    <span className="mt-1 block text-sm font-medium text-navy">Level {openStep(p.id, rounds)} van {STEPS}{r ? `, laatste toets ${r.correct} van de ${r.total} goed` : ""}</span></span>
                  <ArrowRight className="size-5 shrink-0 text-blue transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-xl bg-navy p-6 text-white sm:p-8 lg:flex-row lg:items-center">
          <div><h3 className="text-xl font-semibold">Toetsmodus</h3><p className="mt-1.5 max-w-xl leading-relaxed text-white/85">De acht onderdelen na elkaar, elk met een eigen tijd en vragen die steeds moeilijker worden. Je score zie je pas na afloop, samen met je plek tegenover andere oefenaars.{test ? ` Je laatste toets: ${test.correct} van de ${test.total} goed.` : ""}</p></div>
          <Button asChild size="lg" variant="secondary"><Link href={`${base}/toetsmodus`}>Naar de toetsmodus</Link></Button>
        </div>
      </section>

      <section className="border-y border-line bg-white" aria-labelledby="stu-t">
        <div className={cn(container, "grid gap-8 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:py-20")}>
          <div>
            <h2 id="stu-t" className={h2}>Ronde 1: de studievaardighedentest</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-navy/90">Een vragenlijst over hoe jij studeert, geen kennistoets. Een winnende strategie bestaat niet: eerlijk en consequent antwoorden werkt het best. Wel kun je wennen aan de vraagvorm, zodat je elke stelling goed leest.</p>
            <Button asChild size="lg" className="mt-6"><Link href={`${base}/studievaardigheden`}>Oefen de studievaardighedentest</Link></Button>
          </div>
          <blockquote className="self-center rounded-xl bg-canvas p-6 sm:p-8">
            <p className="text-lg font-medium text-navy">Als een opdracht onduidelijk is, wacht ik tot iemand anders het navraagt.</p>
            <p className="mt-4 leading-relaxed text-navy/90"><strong>Dit is een omgekeerde stelling.</strong> Wie altijd zelf naar de docent gaat, kiest hier oneens. Op onze site leer je zes van zulke vraagvormen herkennen.</p>
          </blockquote>
        </div>
      </section>

      <section id="onderwijsdag" className={cn(container, "scroll-mt-20 py-14 lg:py-20")} aria-labelledby="ow-t">
        <h2 id="ow-t" className={h2}>Ronde 2: de onderwijsdag</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-ink">De onderwerpen van de colleges zijn vooraf niet bekend. Je kunt de stof dus niet vooraf leren. Wel kun je oefenen hoe je op één dag veel leert.</p>
        <div className="mt-10"><NoteGuide /></div>
        <div className="mt-10"><TipList tips={roundTwoTips} /></div>
      </section>

      <section className="border-y border-line bg-white" aria-labelledby="dag-t">
        <div className={cn(container, "py-14 lg:py-20")}><h2 id="dag-t" className={cn(h2, "mb-7")}>Op de testdag</h2><TipList tips={dayTips} /></div>
      </section>

      <section className={cn(container, "grid gap-10 py-14 lg:grid-cols-2 lg:py-20")} aria-labelledby="zeker-t">
        <div>
          <h2 id="zeker-t" className={h2}>Wat we zeker weten en wat niet</h2>
          <div className="mt-5 max-w-xl space-y-4 leading-relaxed text-navy/90">
            <p>Leiden verwijst kandidaten naar de oefenomgeving van NOA. Die bestaat uit precies deze acht onderdelen, en NOA laat de vraagvormen zelf zien. Daarop hebben we onze vragen gebaseerd.</p>
            <p>Niet bekend zijn het precieze aantal vragen, de tijd per onderdeel en de manier waarop de studievaardighedentest wordt berekend. Leiden laat geen vragen van die test zien. Wij gebruiken stellingen met vijf keuzes, omdat NOA de eigen persoonlijkheidstest zo uitlegt aan kandidaten. Ook de vorm van de eindtoets in ronde 2 is niet bekend. De levels en de streeftijden hebben we zelf gekozen. De tips zijn ons eigen advies.</p>
          </div>
          <ul className="mt-5 space-y-2">{sources.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className="font-medium text-blue hover:underline">{s.label}</a></li>)}</ul>
        </div>
        <div><h2 className={cn(h2, "mb-5")}>Veelgestelde vragen</h2><FaqList items={faq} /></div>
      </section>
    </main>
  );
}
