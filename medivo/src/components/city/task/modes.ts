import type { ModeId } from "@/lib/city/types";

/** Hoe het werkblad van een spelvorm is ingedeeld (zie ModeFrame). */
export type ModeLayout = "beeld" | "bord" | "kamer" | "dossier" | "tijdlijn" | "gesprek" | "plan";

export interface ModeInfo {
  title: string;
  /** Wat de speler doet, in één werkwoord. */
  verb: string;
  intro: string;
  layout: ModeLayout;
  /** Kopjes boven het bronmateriaal en boven de handelingen. */
  source: string;
  work: string;
}

export const MODES: Record<ModeId, ModeInfo> = {
  "01": { title: "Atlas", verb: "Aanwijzen", intro: "Zoek de structuur op het beeld en bevestig je keuze.", layout: "beeld", source: "Beeld", work: "Aanwijzen en benoemen" },
  "02": { title: "Functie en verbinding", verb: "Verbinden", intro: "Verbind het vertrekpunt met de juiste bestemmingen.", layout: "bord", source: "Uitgangspunt", work: "Verbindingen" },
  "03": { title: "Regelkamer", verb: "Voorspellen", intro: "Leg eerst je voorspelling vast. Daarna speelt het scenario af.", layout: "kamer", source: "Uitgangswaarden en vaste omstandigheden", work: "Bediening" },
  "04": { title: "Procesbouwer", verb: "Opbouwen", intro: "Bouw het proces op uit losse stappen. Gelijktijdige stappen mogen in elke volgorde.", layout: "bord", source: "Uitgangspunt", work: "Werkbank" },
  "05": { title: "Microscoop en beeldbank", verb: "Bekijken", intro: "Markeer eerst het kenmerk op het beeld en kies dan de interpretatie.", layout: "beeld", source: "Beeld", work: "Waarneming en interpretatie" },
  "06": { title: "Grafiek en signaal", verb: "Aflezen", intro: "Lees de assen, plaats je meetpunten en trek een conclusie.", layout: "beeld", source: "Registratie", work: "Meting" },
  "07": { title: "Rekenlab", verb: "Berekenen", intro: "Kies de gegevens die je nodig hebt en bouw de berekening op.", layout: "dossier", source: "Gegevens", work: "Berekening" },
  "08": { title: "Classificatie", verb: "Indelen", intro: "Leg elke kaart in het vak waar hij hoort.", layout: "bord", source: "Uitgangspunt", work: "Kaarten en vakken" },
  "09": { title: "Stamboom en tijdlijn", verb: "Ordenen", intro: "Zet gebeurtenissen op hun plek en bepaal wat op elk moment bekend is.", layout: "tijdlijn", source: "Schema", work: "Tijdlijn" },
  "10": { title: "Laboratoriumdossier", verb: "Beoordelen", intro: "Markeer de uitslagen die ertoe doen en kies een passende interpretatie.", layout: "dossier", source: "Uitslagen", work: "Beoordeling" },
  "11": { title: "Spreekkamer", verb: "Reageren", intro: "Kies je reactie. Elk antwoord bepaalt wat je te weten komt.", layout: "gesprek", source: "In de spreekkamer", work: "Gesprek" },
  "12": { title: "Diagnosetafel", verb: "Afwegen", intro: "Orden de hypothesen, weeg het bewijs en stel je rangorde bij.", layout: "dossier", source: "Wat je nu weet", work: "Redenering" },
  "13": { title: "Medicatiecontrole", verb: "Controleren", intro: "Koppel middel en werking en controleer daarna de medicatielijst.", layout: "dossier", source: "Patiënt en medicatielijst", work: "Controle" },
  "14": { title: "Prioriteitenkamer", verb: "Kiezen", intro: "Bepaal wat eerst aandacht vraagt. Nieuwe gebeurtenissen volgen op je keuze.", layout: "tijdlijn", source: "Situatie bij binnenkomst", work: "Verloop" },
  "15": { title: "Behandelplan", verb: "Plannen", intro: "Vul het plan vak voor vak in. Er kunnen meerdere goede plannen zijn.", layout: "plan", source: "Patiënt en wensen", work: "Plan" },
  "16": { title: "Onderzoeksbureau", verb: "Onderzoeken", intro: "Lees de bron, markeer het bewijs en kies wat de gegevens toelaten.", layout: "dossier", source: "Bron", work: "Analyse" },
  "17": { title: "Dilemmatafel", verb: "Overwegen", intro: "Leg feiten, waarden en open vragen op het bord. Je mening telt niet als goed of fout.", layout: "bord", source: "Dilemma", work: "Bord" },
  "18": { title: "Overdrachtskamer", verb: "Overdragen", intro: "Selecteer de kern en orden die in situatie, achtergrond, beoordeling en aanbeveling.", layout: "bord", source: "Dossier", work: "Overdracht" },
};
