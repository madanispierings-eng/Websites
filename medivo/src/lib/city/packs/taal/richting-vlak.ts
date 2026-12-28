import type { Option, Question } from "../../types";
import { sorteer, wijsAan, type Kaart, type Kies } from "./bouw";

/** Kernomschrijving per term; ook de bron voor de keuze "beslissend kenmerk". */
const RICHTING: Record<string, [naam: string, kenmerk: string]> = {
  proximaal: ["Proximaal", "Dichter bij de aanhechting van arm of been aan de romp"],
  distaal: ["Distaal", "Verder van de aanhechting van arm of been aan de romp"],
  mediaal: ["Mediaal", "Dichter bij de middellijn van het lichaam"],
  lateraal: ["Lateraal", "Verder van de middellijn van het lichaam"],
  craniaal: ["Craniaal", "Dichter bij het hoofd"],
  caudaal: ["Caudaal", "Verder van het hoofd, richting stuit"],
  ventraal: ["Ventraal", "Dichter bij de voorkant van het lichaam"],
  dorsaal: ["Dorsaal", "Dichter bij de achterkant van het lichaam"],
};
const vak = (ids: string[]) => ids.map((id) => ({ id, label: RICHTING[id][0] }));
const LEDEMAAT = vak(["proximaal", "distaal", "mediaal", "lateraal"]);
const ROMP = vak(["craniaal", "caudaal", "ventraal", "dorsaal"]);

const kaart = (tekst: string, id: string): Kaart => [tekst, id, `"${tekst}": ${RICHTING[id][0].toLowerCase()}. ${RICHTING[id][1]}.`];
const kies = (id: string, anders: string[]): Kies => ({
  prompt: `Waaraan herken je dat iets ${id} ligt?`, goed: RICHTING[id][1],
  fout: anders.map((a) => [RICHTING[a][1], `Dit is het kenmerk van ${a}.`]),
});
const stem = "De persoon staat in de anatomische houding: rechtop, armen langs het lichaam, handpalmen naar voren.";

function richting(id: string, bins: Option[], kaarten: [string, string][], losse: string, uitleg: string): Question[] {
  const anders = bins.map((b) => b.id).filter((x) => x !== id);
  return [
    sorteer(id, "sorteren", {
      stem, prompt: "Leg elke kaart in het vak dat de ligging van het eerste ten opzichte van het tweede beschrijft. Er kunnen vakken leeg blijven.",
      kaarten: kaarten.map(([t, k]) => kaart(t, k)), bins, kies: kies(id, anders), explanation: uitleg,
    }),
    sorteer(id, "losse-kaart", {
      stem, prompt: "Leg de kaart in het vak dat de ligging van het eerste ten opzichte van het tweede beschrijft.", niveau: 1, proeve: true,
      kaarten: [kaart(losse, id)], bins, explanation: uitleg,
    }),
  ];
}

export const richtingVragen: Question[] = [
  ...richting("proximaal", LEDEMAAT, [["Elleboog ten opzichte van de pols", "proximaal"], ["Knie ten opzichte van de enkel", "proximaal"], ["Vingertop ten opzichte van de handpalm", "distaal"]], "Schouder ten opzichte van de elleboog",
    "Bij armen en benen kijk je naar de afstand tot de romp. Proximaal ligt dichter bij de aanhechting aan de romp."),
  wijsAan("proximaal", {
    beeld: "arm.voor.R", stem: "Drie botten van deze arm zijn gemarkeerd.", prompt: "Wijs het meest proximale gemarkeerde bot aan.", goed: "humerus.R", niveau: 1,
    fout: { "radius.R": "Dit bot ligt in de onderarm. Volg de arm verder naar de romp.", "hand.meta.3.R": "Dit bot ligt in de middenhand en is van deze drie juist het meest distale." },
    explanation: "Volg de arm vanaf de romp. Het eerste gemarkeerde bot dat je tegenkomt, ligt het meest proximaal.",
  }),
  ...richting("distaal", LEDEMAAT, [["Pols ten opzichte van de elleboog", "distaal"], ["Tenen ten opzichte van de enkel", "distaal"], ["Pink ten opzichte van de duim", "mediaal"]], "Enkel ten opzichte van de knie",
    "Distaal ligt verder van de aanhechting aan de romp. De term gebruik je vooral bij armen en benen."),
  wijsAan("distaal", {
    beeld: "benen.voor", stem: "In beide benen zijn botten gemarkeerd.", prompt: "Wijs in het linkerbeen van de persoon het meest distale gemarkeerde bot aan.", goed: "talus.L",
    fout: { "femur.L": "Dit bot ligt in het bovenbeen en is van de gemarkeerde botten het meest proximale.", "patella.L": "Dit bot ligt bij de knie. Volg het been verder naar de voet.", "talus.R": "De hoogte klopt, maar dit is het rechterbeen. Bij een vooraanzicht staat links van de persoon rechts in beeld." },
    explanation: "Links van de persoon staat bij een vooraanzicht rechts in beeld. Het gemarkeerde bot bij de voet ligt het verst van de romp.",
  }),
  ...richting("mediaal", LEDEMAAT, [["Scheenbeen ten opzichte van het kuitbeen", "mediaal"], ["Grote teen ten opzichte van de kleine teen", "mediaal"], ["Duim ten opzichte van de pink", "lateraal"]], "Ellepijp ten opzichte van het spaakbeen",
    "Mediaal ligt dichter bij de middellijn. Ga uit van de anatomische houding: met de handpalmen naar voren ligt de pinkzijde mediaal."),
  wijsAan("mediaal", {
    beeld: "hand.palm.L", stem: "Drie middenhandsbotten zijn gemarkeerd. Ga uit van de anatomische houding.", prompt: "Wijs het meest mediale gemarkeerde bot aan.", goed: "hand.meta.5.L",
    fout: { "hand.meta.1.L": "Dit bot hoort bij de duim. In de anatomische houding wijst de duim van het lichaam af.", "hand.meta.3.L": "Dit bot ligt in het midden van de hand. Er ligt nog een gemarkeerd bot dichter bij de middellijn van het lichaam." },
    explanation: "In de anatomische houding wijst de pink naar het lichaam toe. Het middenhandsbot van de pink ligt dus het meest mediaal.",
  }),
  ...richting("lateraal", LEDEMAAT, [["Duim ten opzichte van de wijsvinger", "lateraal"], ["Kleine teen ten opzichte van de grote teen", "lateraal"], ["Vingers ten opzichte van de pols", "distaal"]], "Kuitbeen ten opzichte van het scheenbeen",
    "Lateraal ligt verder van de middellijn van het lichaam. De duimzijde en de kant van de kleine teen liggen lateraal."),
  wijsAan("lateraal", {
    beeld: "benen.achter", stem: "In beide onderbenen zijn de twee lange botten gemarkeerd.", prompt: "Wijs in het rechteronderbeen van de persoon het laterale bot aan.", goed: "fibula.R",
    fout: { "tibia.R": "Dit is het goede been, maar dit bot ligt aan de kant van de middellijn, dus mediaal.", "fibula.L": "Dit bot ligt lateraal, maar in het linkerbeen. Bij een achteraanzicht staat rechts van de persoon rechts in beeld.", "tibia.L": "Dit is het linkerbeen, en het bot ligt aan de mediale kant." },
    explanation: "Bij een achteraanzicht staat rechts van de persoon ook rechts in beeld. Het kuitbeen ligt aan de buitenkant van het onderbeen.",
  }),
  ...richting("craniaal", ROMP, [["Hals ten opzichte van de borstkas", "craniaal"], ["Longen ten opzichte van het middenrif", "craniaal"], ["Navel ten opzichte van het borstbeen", "caudaal"]], "Borstkas ten opzichte van het bekken",
    "Craniaal betekent in de richting van de schedel. De term beschrijft vooral de ligging in de romp."),
  wijsAan("craniaal", {
    beeld: "kolom.links", stem: "Drie wervels zijn gemarkeerd.", prompt: "Wijs de meest craniale gemarkeerde wervel aan.", goed: "T4", niveau: 1,
    fout: { T12: "Er ligt nog een gemarkeerde wervel dichter bij het hoofd.", L4: "Dit is van de drie juist de meest caudale wervel." },
    explanation: "Craniaal is richting het hoofd. Op dit beeld staat de bovenste wervel bovenaan.",
  }),
  ...richting("caudaal", ROMP, [["Bekken ten opzichte van de borstkas", "caudaal"], ["Heiligbeen ten opzichte van de lendenwervels", "caudaal"], ["Wervelkolom ten opzichte van het hart", "dorsaal"]], "Middenrif ten opzichte van de longen",
    "Caudaal betekent letterlijk in de richting van de staart. Bij een rechtopstaande mens is dat naar de stuit toe."),
  wijsAan("caudaal", {
    beeld: "bekken.achter", stem: "Drie botten van de wervelkolom zijn gemarkeerd.", prompt: "Wijs het meest caudale gemarkeerde bot aan.", goed: "coccyx", niveau: 1,
    fout: { L4: "Dit is van de drie juist het meest craniale bot.", sacrum: "Onder dit bot ligt nog een gemarkeerd bot." },
    explanation: "Caudaal is van het hoofd af. Het staartbeen vormt het onderste deel van de wervelkolom.",
  }),
  ...richting("ventraal", ROMP, [["Luchtpijp ten opzichte van de slokdarm", "ventraal"], ["Borstbeen ten opzichte van het hart", "ventraal"], ["Schouderblad ten opzichte van de ribben", "dorsaal"]], "Hart ten opzichte van de wervelkolom",
    "Ventraal betekent aan de buikzijde. Bij de romp van een staande mens valt dat samen met anterior."),
  wijsAan("ventraal", {
    beeld: "borstkas.links", stem: "Drie botten van de borstkas zijn gemarkeerd.", prompt: "Wijs het meest ventrale gemarkeerde bot aan.", goed: "sternum",
    fout: { T4: "Dit bot hoort bij de wervelkolom en ligt aan de achterkant.", T9: "Dit bot hoort bij de wervelkolom en ligt aan de achterkant." },
    explanation: "Op dit zijaanzicht wijst de voorkant van de persoon naar links. Het gemarkeerde bot aan die kant ligt ventraal.",
  }),
  ...richting("dorsaal", ROMP, [["Slokdarm ten opzichte van de luchtpijp", "dorsaal"], ["Schouderblad ten opzichte van de ribben", "dorsaal"], ["Hoofd ten opzichte van de hals", "craniaal"]], "Wervelkolom ten opzichte van het borstbeen",
    "Dorsaal betekent aan de rugzijde. Bij de romp van een staande mens valt dat samen met posterior."),
  wijsAan("dorsaal", {
    beeld: "schedel.rechts", stem: "Drie schedelbotten zijn gemarkeerd.", prompt: "Wijs het gemarkeerde bot aan dat het dichtst bij de achterkant van het hoofd ligt.", goed: "occipitale", proeve: false,
    kies: { prompt: "Welke richtingsterm past bij de achterkant?", goed: "Dorsaal", fout: [["Ventraal", "Ventraal is de voorkant."], ["Craniaal", "Craniaal is richting de bovenkant van het hoofd."], ["Lateraal", "Lateraal is van de middellijn af."]] },
    fout: { frontale: "Dit bot ligt aan de voorkant. Op dit beeld wijst het gezicht naar rechts.", "temporale.R": "Dit bot ligt aan de zijkant, tussen voor en achter." },
    explanation: "Op dit beeld wijst het gezicht naar rechts, dus de achterkant ligt links in beeld. Het achterhoofdsbeen ligt dorsaal.",
  }),
];

const VLAK: Record<string, [string, string]> = {
  mediaan: ["Mediaan vlak", "Verdeelt het lichaam in een linker- en rechterhelft die even groot zijn"],
  sagittaal: ["Sagittaal vlak buiten het midden", "Loopt van voor naar achter en van boven naar onder, naast de middellijn"],
  frontaal: ["Frontaal vlak", "Scheidt een deel aan de voorkant van een deel aan de achterkant"],
  transversaal: ["Transversaal vlak", "Scheidt een bovenste deel van een onderste deel"],
};
const VLAKKEN = Object.entries(VLAK).map(([id, [label]]) => ({ id, label }));
const vlakKaart = (t: string, id: string): Kaart => [t, id, `"${t}": ${VLAK[id][0].toLowerCase()}. ${VLAK[id][1]}.`];

const vlak = (id: string, kaarten: [string, string][], losse: string, uitleg: string): Question[] => [
  sorteer(id, "sorteren", {
    stem, prompt: "Leg elke snede in het passende vak. Er blijft minstens één vak leeg.", kaarten: kaarten.map(([t, k]) => vlakKaart(t, k)), bins: VLAKKEN, explanation: uitleg,
    kies: { prompt: `Wat is het beslissende kenmerk van een ${VLAK[id][0].toLowerCase()}?`, goed: VLAK[id][1], fout: Object.keys(VLAK).filter((x) => x !== id).map((x) => [VLAK[x][1], `Dit past bij een ${VLAK[x][0].toLowerCase()}.`]) },
  }),
  sorteer(id, "losse-kaart", { stem, prompt: "Leg de snede in het passende vak.", kaarten: [vlakKaart(losse, id)], bins: VLAKKEN, niveau: 1, proeve: true, explanation: uitleg }),
];

export const vlakVragen: Question[] = [
  ...vlak("mediaan", [["Een snede precies door het midden van neus, borstbeen en wervelkolom", "mediaan"], ["Een snede dwars door beide knieën van iemand die staat", "transversaal"]], "Een snede precies over de middellijn, met links en rechts even grote delen",
    "Het mediane vlak is het ene sagittale vlak dat precies over de middellijn loopt."),
  wijsAan("mediaan", {
    beeld: "skelet.voor", stem: "Drie botten zijn gemarkeerd.", prompt: "Welk gemarkeerd bot wordt door het mediane vlak in een linker- en een rechterdeel verdeeld?", goed: "sternum",
    fout: { "clavicula.R": "Dit bot ligt helemaal rechts van de middellijn.", "femur.L": "Dit bot ligt helemaal links van de middellijn." },
    explanation: "Het mediane vlak loopt precies over de middellijn. Ongepaarde botten zoals het borstbeen liggen daarop.",
  }),
  ...vlak("sagittaal", [["Een snede evenwijdig aan het mediane vlak, door de linkernier", "sagittaal"], ["Een snede door beide schouders en beide heupen, evenwijdig aan het borstbeen", "frontaal"]], "Een snede van voor naar achter, evenwijdig aan de middellijn en 6 cm links ervan",
    "Alle vlakken evenwijdig aan het mediane vlak zijn sagittaal. Ligt zo'n vlak naast de middellijn, dan heet het ook paramediaan."),
  wijsAan("sagittaal", {
    beeld: "skelet.achter", stem: "Een sagittaal vlak loopt door het midden van het linkerschouderblad.", prompt: "Welk gemarkeerd bot wordt ook door dit vlak gesneden?", goed: "femur.L", niveau: 3,
    fout: { "humerus.L": "Dit bot ligt lateraal van het schouderblad. Het vlak loopt recht van boven naar onder en raakt dit bot niet.", sacrum: "Dit bot ligt op de middellijn, mediaal van het vlak.", "femur.R": "Dit bot ligt aan de andere kant van het lichaam. Bij een achteraanzicht staat links van de persoon links in beeld." },
    explanation: "Een sagittaal vlak zie je op een achteraanzicht als een verticale lijn. Trek die lijn vanaf het schouderblad naar beneden.",
  }),
  ...vlak("frontaal", [["Een coronale MRI-snede", "frontaal"], ["Een snede door beide oren en beide schouders, evenwijdig aan het voorhoofd", "frontaal"], ["Een snede precies tussen de linker- en rechterhelft van de neus", "mediaan"]], "Een snede die de borst van de rug scheidt",
    "Een frontaal vlak loopt evenwijdig aan het voorhoofd en scheidt voor van achter. Een andere naam is coronaal vlak."),
  wijsAan("frontaal", {
    beeld: "schedel.links", stem: "Een frontaal vlak loopt door het midden van het hoofd en verdeelt het in twee delen.", prompt: "Welk gemarkeerd bot ligt helemaal in het voorste deel?", goed: "os.zygomaticum.L",
    fout: { occipitale: "Dit bot ligt in het achterste deel. Op dit beeld wijst het gezicht naar links.", "parietale.L": "Dit bot ligt bovenaan en loopt door in beide delen. Een vlak dat boven van onder scheidt is transversaal." },
    explanation: "Op een zijaanzicht zie je een frontaal vlak als een verticale lijn. Het gezicht wijst naar links, dus het voorste deel ligt links van die lijn.",
  }),
  ...vlak("transversaal", [["Een axiale CT-snede", "transversaal"], ["Een snede dwars door de romp ter hoogte van de navel", "transversaal"], ["Een snede evenwijdig aan de middellijn, door het rechteroog", "sagittaal"]], "Een horizontale snede door de borstkas van iemand die staat",
    "Een transversaal vlak staat dwars op de lengteas en scheidt boven van onder. Bij CT heet dit axiaal."),
  wijsAan("transversaal", {
    beeld: "skelet.voor", stem: "Een transversaal vlak loopt door het midden van het borstbeen.", prompt: "Welk gemarkeerd bot wordt ook door dit vlak gesneden?", goed: "humerus.L",
    fout: { L3: "Dit bot ligt lager, op de middellijn. Je volgde hier een verticale lijn.", "femur.L": "Dit bot ligt veel lager dan het borstbeen." },
    explanation: "Op een vooraanzicht zie je een transversaal vlak als een horizontale lijn. Op de hoogte van het borstbeen loopt die lijn door de bovenarmen.",
  }),
];
