import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, type LegalSection } from "@/components/legal-doc";
import { company } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Waar je de inhoud van MijnMedivo wel en niet voor kunt gebruiken.",
  alternates: { canonical: "/disclaimer" },
};

const link = "font-medium text-navy underline underline-offset-2";

const sections: LegalSection[] = [
  {
    title: "Een studiehulpmiddel",
    items: [
      "MijnMedivo biedt samenvattingen, leerdoelen, oefenvragen en oefententamens als hulpmiddel bij je studie. De inhoud is een aanvulling op de colleges, werkgroepen en de officiële studiestof van je opleiding en vervangt die niet.",
      "Bij verschillen of twijfel is de officiële studiestof van de opleiding altijd leidend.",
    ],
  },
  {
    title: "Geen garantie",
    items: [
      "We stellen alle inhoud zorgvuldig samen en controleren die, maar we kunnen niet garanderen dat alles foutloos, volledig en actueel is. Aan de inhoud kunnen geen rechten worden ontleend.",
      "Oefenvragen en oefententamens zijn bedoeld om te oefenen. Ze voorspellen niet welke vragen er op een echt tentamen komen of wat je uitslag zal zijn. MijnMedivo garandeert geen studieresultaat.",
      <>
        MijnMedivo is niet aansprakelijk voor schade door het gebruik van de inhoud, zoals het niet halen van een tentamen. Wat precies geldt,
        staat in de <Link href="/voorwaarden" className={link}>algemene voorwaarden</Link>.
      </>,
    ],
  },
  {
    title: "Geen medisch advies",
    items: [
      "De inhoud is bedoeld voor onderwijs. Het is geen medisch advies en is niet bedoeld voor beslissingen over de diagnose of behandeling van patiënten of over je eigen gezondheid. Raadpleeg daarvoor een arts of de geldende richtlijnen.",
    ],
  },
  {
    title: "Onafhankelijk",
    items: [
      "MijnMedivo is een onafhankelijk studieplatform. We zijn niet verbonden aan en niet goedgekeurd door de Universiteit Leiden, het LUMC of een andere onderwijsinstelling. Namen van vakken en onderdelen gebruiken we alleen om aan te geven bij welk onderwijs de inhoud hoort.",
    ],
  },
  {
    title: "Fouten en rechten van anderen",
    items: [
      <>
        Zie je een fout, of denk je dat er inhoud op staat waarop jij rechten hebt? Laat het ons weten via{" "}
        <a href={`mailto:${company.email}`} className={link}>{company.email}</a> of het{" "}
        <Link href="/contact" className={link}>contactformulier</Link>. We bekijken elke melding binnen vijf werkdagen.
      </>,
    ],
  },
];

export default function DisclaimerPage() {
  return <LegalDoc title="Disclaimer" updated="7 december 2026" sections={sections} numbered={false} />;
}
