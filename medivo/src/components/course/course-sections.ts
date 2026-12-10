import { ClipboardList, FileText, Layers, ListChecks, Target, type LucideIcon } from "lucide-react";
import type { CourseOverview } from "@/lib/data/learning";
import { comingSoon } from "@/lib/site";

export type CourseSection = {
  key: "samenvatting" | "leerdoelen" | "tentamens" | "flashcards" | "oefenen";
  title: string;
  body: string;
  icon: LucideIcon;
  /** Photograph for the course page (Unsplash; credited in the footer through photoCredits). */
  image: string;
  count: (o: CourseOverview) => number;
  countLabel: (n: number) => string;
};

export const courseSections: CourseSection[] = [
  {
    key: "samenvatting",
    title: "Volledige samenvatting",
    body: "Uitgebreid en overzichtelijk, per onderwerp.",
    icon: FileText,
    image: "/images/onderdelen/samenvatting.webp",
    count: (o) => o.summaries,
    countLabel: (n) => (n === 1 ? "1 hoofdstuk" : `${n} hoofdstukken`),
  },
  {
    key: "leerdoelen",
    title: "Leerdoelen",
    body: "Alle leerdoelen per onderwerp, om af te vinken.",
    icon: Target,
    image: "/images/onderdelen/leerdoelen.webp",
    count: (o) => o.objectives,
    countLabel: (n) => (n === 1 ? "1 leerdoel" : `${n} leerdoelen`),
  },
  {
    key: "tentamens",
    title: "Oefententamens",
    body: "Complete tentamens, gebaseerd op oude tentamenvragen.",
    icon: ClipboardList,
    image: "/images/onderdelen/tentamens.webp",
    count: (o) => o.exams,
    countLabel: (n) => (n === 1 ? "1 tentamen" : `${n} tentamens`),
  },
  {
    key: "flashcards",
    title: "Flashcards",
    body: "Kennisvragen actief herhalen, per onderwerp.",
    icon: Layers,
    image: "/images/onderdelen/flashcards.webp",
    count: (o) => o.flashcards,
    countLabel: (n) => (n === 1 ? "1 kaart" : `${n} kaarten`),
  },
  {
    key: "oefenen",
    title: "Oefenen per onderwerp",
    body: "Tentamenvragen met uitleg bij elk antwoord.",
    icon: ListChecks,
    image: "/images/onderdelen/oefenen.webp",
    count: (o) => o.questions,
    countLabel: (n) => (n === 1 ? "1 oefenvraag" : `${n} oefenvragen`),
  },
];

/** One part of a course as shown on the course page and on the paywall. */
export type CourseCard = {
  key: string;
  title: string;
  body: string;
  /** A fuller description, shown on the paywall of that part. */
  pitch: string;
  image: string;
  n: number;
  countLabel: (n: number) => string;
};

const pitches: Record<string, string> = {
  samenvatting:
    "Alle colleges uitgewerkt tot één samenhangende samenvatting, met figuren, formules en rekenvoorbeelden. De moeilijke onderwerpen worden stap voor stap uitgelegd en elk college sluit af met de kern en controlevragen.",
  leerdoelen: "Alle officiële leerdoelen van het vak per onderwerp, met uitleg waar dat helpt. Vink af wat je beheerst, zodat je ziet wat nog openstaat.",
  tentamens:
    "Complete oefententamens in de vorm van het echte tentamen, gebaseerd op oude tentamenvragen, met dezelfde vraagtypen en tijdsdruk. Bij elke vraag lees je waarom het goede antwoord klopt.",
  flashcards: "De kennis die je paraat moet hebben als flashcards per onderwerp. Kaarten die je nog niet zeker weet, komen vaker terug.",
  oefenen: "Tentamenvragen per onderwerp, met uitleg bij elk antwoord. Zo oefen je gericht op de onderwerpen waar je nog punten laat liggen.",
  kernmedicatie: "De kernmedicatielijst van het vak, per middel uitgewerkt: werking, indicaties en belangrijkste bijwerkingen. Te oefenen als flashcards.",
  ziektebeelden:
    "Alle ziektebeelden van de lijst, uitgewerkt op het niveau dat je voor het tentamen moet kennen. Met flashcards en tentamencasussen om mee te oefenen.",
  anatomie:
    "Per practicum de structuren die je moet kennen, en oefenen op anatomische platen. Wat je fout hebt, komt vaker terug.",
  "micro-organismen":
    "Alle micro-organismen van de Selfstudy Table, per organisme uitgewerkt: klinisch beeld, pathogenese en virulentiefactoren, afweerstoornis, diagnostiek en behandeling. Te oefenen als flashcards en met beeldherkenning op microscopie- en klinische beelden.",
  voortgang: "Je voortgang per onderwerp: hoeveel van de stof je hebt doorgewerkt en hoe goed het oefenen gaat.",
};

/** The parts of a course: the five standard ones, plus the extra modes this course has content for. */
export function courseCards(o: CourseOverview): CourseCard[] {
  const extra = (key: string, title: string, body: string, image: string, n: number, one: string, many: string): CourseCard[] =>
    n > 0 ? [{ key, title, body, pitch: pitches[key], image, n, countLabel: (x) => `${x} ${x === 1 ? one : many}` }] : [];
  return [
    ...courseSections.map((s) => ({ key: s.key as string, title: s.title, body: s.body, pitch: pitches[s.key], image: s.image, n: s.count(o), countLabel: s.countLabel })),
    ...extra("kernmedicatie", "Kernmedicatielijst", "De kernmedicatie van dit vak, als flashcards of met uitleg.", "/images/onderdelen/kernmedicatie.webp", o.coreMeds, "middel", "middelen"),
    ...extra("ziektebeelden", "Ziektebeelden", "Alle ziektebeelden van het vak, met uitleg op het niveau dat je moet kennen, flashcards en oefencasussen.", "/images/onderdelen/ziektebeelden.webp", o.disorders, "ziektebeeld", "ziektebeelden"),
    ...extra("micro-organismen", "Essential Microorganisms", "Alle micro-organismen die je moet kennen: flashcards, uitleg per organisme en beeldherkenning.", "/images/onderdelen/micro-organismen.webp", o.microbes, "micro-organisme", "micro-organismen"),
    ...extra("anatomie", "Anatomie", "Per practicum: wat je moet kennen, en oefenen op anatomische platen.", "/images/onderdelen/anatomie.webp", o.anatomyUnits, "practicum", "practica"),
  ];
}

/** A course is for sale once it has real study material (learning objectives alone are not enough) and is not held back in `comingSoon`. */
export function isForSale(o: CourseOverview, slug: string) {
  if (comingSoon.includes(slug)) return false;
  return courseCards(o).some((c) => c.key !== "leerdoelen" && c.n > 0);
}

export function sectionPitch(key: string) {
  return pitches[key] ?? pitches.samenvatting;
}
