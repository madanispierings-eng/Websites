import type { PartId } from "./types";

export type Part = {
  id: PartId;
  title: string;
  factor: "Logisch redeneren en ruimtelijk inzicht" | "Numerieke vaardigheden" | "Verbale vaardigheden" | "Perceptuele snelheid";
  /** What you do, in one sentence. */
  task: string;
  pick: 1 | 2;
  steps: string[];
  /** Our own practice pace; NOA and Leiden do not publish the real numbers. Together 102 minutes, the
   *  total that earlier candidates report. */
  items: number;
  minutes: number;
};

/** In the order of NOA's own practice environment. */
export const parts: Part[] = [
  {
    id: "rekenvaardigheid", title: "Rekenvaardigheid", factor: "Numerieke vaardigheden", pick: 1, items: 30, minutes: 14,
    task: "Vul het ontbrekende getal in een som in, zonder rekenmachine.",
    steps: [
      "Schat eerst hoe groot het antwoord ongeveer is en streep opties weg die niet kunnen.",
      "Staat het open vakje vooraan of in het midden? Reken dan terug: bij … + 8 = 15 doe je 15 − 8.",
      "Werk decimalen weg: 0,57 : 0,03 is hetzelfde als 57 : 3.",
      "Maak breuken eerst gelijknamig en vereenvoudig pas aan het eind.",
    ],
  },
  {
    id: "componenten", title: "Componenten", factor: "Logisch redeneren en ruimtelijk inzicht", pick: 2, items: 30, minutes: 16,
    task: "Kies de twee figuren die je met de losse stukken kunt maken.",
    steps: [
      "Tel de losse stukken en kijk welk stuk het meest opvalt, bijvoorbeeld het grootste of het smalste.",
      "Zoek dat stuk in de zes figuren. Zit het er niet in, dan valt de figuur af.",
      "Vergelijk daarna het tweede stuk. De stukken mogen gedraaid zijn, maar niet omgeklapt.",
      "Let op waar een snijlijn de rand raakt: in een hoek, of ergens op een zijde.",
    ],
  },
  {
    id: "woordrelaties", title: "Woordrelaties", factor: "Verbale vaardigheden", pick: 2, items: 40, minutes: 10,
    task: "Kies uit vier woorden de twee die ongeveer hetzelfde of juist het tegenovergestelde betekenen.",
    steps: [
      "Lees eerst alle vier de woorden.",
      "Zoek een paar dat hetzelfde betekent, en daarna een paar dat tegengesteld is.",
      "Pas op voor woorden uit hetzelfde onderwerp: die horen bij elkaar, maar betekenen niet hetzelfde.",
      "Ken je een woord niet? Kijk of de andere drie een paar bevatten. Zo niet, dan hoort het onbekende woord erbij.",
    ],
  },
  {
    id: "cijferreeksen", title: "Cijferreeksen", factor: "Numerieke vaardigheden", pick: 1, items: 30, minutes: 18,
    task: "Vind de regel in de reeks en kies het volgende getal.",
    steps: [
      "Schrijf de verschillen tussen de getallen op.",
      "Zijn de verschillen niet gelijk? Kijk of ze zelf een reeks vormen, of dat er wordt vermenigvuldigd.",
      "Gaat de reeks op en neer? Dan wisselen twee bewerkingen elkaar af, of lopen er twee reeksen door elkaar.",
      "Controleer de regel op de hele reeks voordat je kiest.",
    ],
  },
  {
    id: "controleren", title: "Controleren", factor: "Perceptuele snelheid", pick: 1, items: 100, minutes: 5,
    task: "Vergelijk twee rijen tekens en geef aan of ze gelijk zijn.",
    steps: [
      "Lees de rijen in groepjes van twee of drie tekens, niet teken voor teken.",
      "Stop zodra je een verschil ziet. Je hoeft de rest niet te lezen.",
      "Let op verwisselde tekens, zoals 4817 en 4871.",
      "Houd een vast tempo aan en kijk niet terug naar de vorige rij.",
    ],
  },
  {
    id: "spiegelbeelden", title: "Spiegelbeelden", factor: "Logisch redeneren en ruimtelijk inzicht", pick: 2, items: 30, minutes: 15,
    task: "Kies de twee figuren die zijn omgeklapt. De andere vier zijn alleen gedraaid.",
    steps: [
      "Kies een herkenbaar punt in het voorbeeld, zoals een lang uiteinde.",
      "Volg de lijn vanaf dat punt en onthoud of je eerst linksaf of rechtsaf gaat.",
      "Doe hetzelfde bij elke figuur. Is de richting andersom, dan is de figuur gespiegeld.",
      "Stop zodra je er twee hebt.",
    ],
  },
  {
    id: "woordanalogieen", title: "Woordanalogieën", factor: "Verbale vaardigheden", pick: 1, items: 30, minutes: 10,
    task: "Vind het woord dat hetzelfde verband geeft als het eerste woordpaar.",
    steps: [
      "Maak een zin met het eerste paar, bijvoorbeeld: een vinger zit aan een hand.",
      "Zet het derde woord in precies dezelfde zin: een teen zit aan een …",
      "Passen er twee opties? Maak je zin dan preciezer.",
      "Houd de volgorde aan: vinger bij hand is iets anders dan hand bij vinger.",
    ],
  },
  {
    id: "exclusie", title: "Exclusie", factor: "Logisch redeneren en ruimtelijk inzicht", pick: 1, items: 30, minutes: 14,
    task: "Vier figuren volgen dezelfde regel. Kies de figuur die er niet bij hoort.",
    steps: [
      "Kijk eerst naar het eenvoudige: aantal, grootte en vorm.",
      "Zie je niets? Kijk dan naar de plaats van de onderdelen ten opzichte van elkaar.",
      "Vergelijk aantallen binnen één figuur, zoals het aantal hoeken en het aantal stippen.",
      "Zoek een regel die voor vier figuren geldt. ‘Dit is de enige met …’ is nog geen regel.",
    ],
  },
];

export const getPart = (id: string) => parts.find((p) => p.id === id);
