import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { container, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Over ons",
  description: "Alles wat je nodig hebt voor je studie geneeskunde, overzichtelijk op één plek.",
  alternates: { canonical: "/over-ons" },
};

const sections = [
  {
    title: "Eén platform voor jouw tentamenvoorbereiding",
    body: [
      "Met MijnMedivo brengen we alles samen wat je nodig hebt om je optimaal voor te bereiden op je tentamens. Van uitgebreide, helder opgebouwde samenvattingen en leerdoelen tot oefenvragen, oefententamens en uitgebreide antwoordmodellen. Alle materialen zijn per vak georganiseerd, zodat je direct vindt wat je zoekt en je volledig kunt richten op het begrijpen en beheersen van de studiestof.",
    ],
  },
  {
    title: "Oefenen op het niveau van je tentamen",
    body: [
      "Een belangrijk uitgangspunt van MijnMedivo is dat alleen de stof doorlezen niet voldoende is. Juist door actief te oefenen ontdek je wat je al beheerst en welke onderwerpen extra aandacht verdienen.",
      "Omdat er voor veel vakken onvoldoende representatief oefenmateriaal beschikbaar is, besteden wij hier bijzondere aandacht aan. Onze oefenvragen en oefententamens worden ontwikkeld met het niveau, de vraagstelling en de moeilijkheidsgraad van universitaire tentamens als uitgangspunt. Uitgebreide antwoordmodellen helpen je niet alleen om het juiste antwoord te vinden, maar vooral om de onderliggende medische redenering te begrijpen.",
    ],
  },
  {
    title: "Ontwikkeld vanuit de behoeften van geneeskundestudenten",
    body: [
      "Wij weten hoe belangrijk het is dat complexe medische onderwerpen begrijpelijk worden uitgelegd, zonder dat essentiële details verloren gaan. Daarom richten we onze studiematerialen zo in dat ze niet alleen helpen bij het onthouden van informatie, maar ook bij het ontwikkelen van medisch inzicht.",
      "MijnMedivo is gericht op studenten van de bachelor Geneeskunde aan de Universiteit Leiden. Door onze materialen af te stemmen op de vakinhoud, leerdoelen en het verwachte tentamenniveau, bieden we een gestructureerde en doelgerichte manier van studeren.",
    ],
  },
];

export default function AboutPage() {
  return (
    <main id="inhoud" className="flex-1">
      <section className="bg-gradient-to-b from-[#eef4fb] to-canvas">
        <div className={cn(container, "grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20")}>
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.03em] text-navy sm:text-5xl">Over MijnMedivo</h1>
            <p className="mt-5 text-lg font-semibold leading-relaxed text-navy">
              Alles wat je nodig hebt voor je studie geneeskunde, overzichtelijk op één plek.
            </p>
            <p className="mt-4 leading-relaxed text-muted-ink">
              Een studie geneeskunde vraagt om veel kennis, inzicht en voorbereiding. Met talloze hoorcolleges, uitgebreide studiestof en
              beperkte mogelijkheden om op tentamenniveau te oefenen, kan het lastig zijn om overzicht te houden en je gericht voor te bereiden.
            </p>
            <p className="mt-4 leading-relaxed text-muted-ink">
              Vanuit die behoefte is <strong className="font-semibold text-navy">MijnMedivo</strong> ontstaan. Wij geloven dat effectief
              studeren begint met structuur, betrouwbare studiematerialen en voldoende mogelijkheden om je kennis toe te passen.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-[var(--shadow-lift)]">
            <Image src="/images/leiden-universiteit.webp" alt="Universiteitsgebouw aan het water in Leiden" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className={cn(container, "py-14 lg:py-20")} aria-label="Wat MijnMedivo biedt">
        <div className="divide-y divide-line">
          {sections.map((sec) => (
            <div key={sec.title} className="grid gap-4 py-10 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-navy">{sec.title}</h2>
              <div className="space-y-4">
                {sec.body.map((t) => (
                  <p key={t.slice(0, 24)} className="leading-relaxed text-muted-ink">{t}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-navy text-white" aria-labelledby="missie-titel">
        <div className={cn(container, "py-14 lg:py-20")}>
          <h2 id="missie-titel" className="text-sm font-semibold uppercase tracking-[0.12em] text-white/70">Onze missie</h2>
          <p className="mt-4 max-w-3xl text-2xl font-bold leading-snug tracking-[-0.02em] sm:text-3xl">
            Wij willen tentamenvoorbereiding overzichtelijker, toegankelijker en effectiever maken.
          </p>
          <p className="mt-5 max-w-3xl leading-relaxed text-white/80">
            Door kwalitatieve studiematerialen en uitgebreid oefenmateriaal samen te brengen op één platform, geven we studenten de
            mogelijkheid om met meer structuur, inzicht en vertrouwen te studeren.
          </p>
          <p className="mt-8 text-lg font-semibold">MijnMedivo. Meer overzicht. Beter voorbereid.</p>
        </div>
      </section>

      <section className="bg-white">
        <div className={cn(container, "grid gap-8 py-14 lg:grid-cols-[1fr_auto] lg:items-center")}>
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-navy">Onafhankelijk</h2>
            <p className="mt-3 leading-relaxed text-muted-ink">{site.disclaimer} Officiële informatie over vakken, toetsing en regelingen vind je altijd in de studiegids en via je opleiding.</p>
          </div>
          <Button asChild size="lg" className="h-12 px-6 font-semibold">
            <Link href="/vakken">Bekijk alle vakken <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
