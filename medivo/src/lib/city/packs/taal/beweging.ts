import type { Question } from "../../types";
import { sorteer, wijsAan, type Kaart } from "./bouw";

const B: Record<string, [string, string]> = {
  flexie: ["Flexie", "De hoek tussen twee lichaamsdelen wordt kleiner"],
  extensie: ["Extensie", "De hoek tussen twee lichaamsdelen wordt groter tot het gewricht recht is"],
  abductie: ["Abductie", "Een arm of been gaat zijwaarts van de middellijn af"],
  adductie: ["Adductie", "Een arm of been gaat zijwaarts naar de middellijn toe"],
  endorotatie: ["Endorotatie", "De voorkant van een arm of been draait om de lengteas naar de middellijn toe"],
  exorotatie: ["Exorotatie", "De voorkant van een arm of been draait om de lengteas van de middellijn af"],
  pronatie: ["Pronatie", "De onderarm draait zo dat de handpalm naar achteren of naar beneden wijst"],
  supinatie: ["Supinatie", "De onderarm draait zo dat de handpalm naar voren of naar boven wijst"],
};
const VAKKEN = Object.entries(B).map(([id, [label]]) => ({ id, label }));
const kaart = (t: string, id: string): Kaart => [t, id, `"${t}" is ${id}. ${B[id][1]}.`];
const fout = (ids: string[]) => ids.map((id): [string, string] => [B[id][1], `Dit is het kenmerk van ${id}.`]);
const term = (ids: string[]) => ids.map((id): [string, string] => [B[id][0], `${B[id][0]}: ${B[id][1].toLowerCase()}.`]);

const beweging = (id: string, verwar: string[], kaarten: [string, string][], losse: string, uitleg: string): Question[] => [
  sorteer(id, "sorteren", {
    stem: "Elke kaart beschrijft een beweging vanuit een beginstand.", prompt: "Leg elke kaart in het vak van de beweging. Er blijven vakken leeg.",
    kaarten: kaarten.map(([t, k]) => kaart(t, k)), bins: VAKKEN, explanation: uitleg,
    kies: { prompt: `Wat is het beslissende kenmerk van ${id}?`, goed: B[id][1], fout: fout(verwar) },
  }),
  sorteer(id, "losse-kaart", {
    stem: "Bepaal eerst welk lichaamsdeel beweegt en in welke richting.", prompt: "Leg de kaart in het vak van de beweging.", kaarten: [kaart(losse, id)], bins: VAKKEN, niveau: 1, proeve: true, explanation: uitleg,
  }),
];

export const bewegingVragen: Question[] = [
  ...beweging("flexie", ["extensie", "adductie", "pronatie"], [["De hiel gaat achterlangs naar de bil: beweging in de knie", "flexie"], ["De vingers sluiten tot een vuist: beweging in de vingers", "flexie"], ["Je komt uit hurkzit omhoog: beweging in de knieën", "extensie"]], "De hand gaat naar de schouder: beweging in de elleboog",
    "Bij flexie wordt de hoek tussen twee lichaamsdelen kleiner. Het gewricht buigt."),
  wijsAan("flexie", {
    beeld: "knie.zij.L", stem: "Je ziet een knie die recht staat. Het bovenbeen blijft op zijn plaats.", prompt: "Wijs eerst het gemarkeerde bot aan dat aan de voorkant van de knie ligt.", goed: "patella.L", proeve: false,
    fout: { "fibula.L": "Dit bot ligt aan de buitenkant van het onderbeen, achter het scheenbeen.", "femur.L": "Dit is het bovenbeen. Er ligt nog een gemarkeerd bot vóór." },
    kies: { prompt: "Het onderbeen beweegt nu van die voorkant weg, naar achteren. Hoe heet dit?", goed: B.flexie[0], fout: term(["extensie", "abductie", "exorotatie"]) },
    explanation: "De knieschijf laat zien waar voor is. Gaat het onderbeen naar achteren, dan wordt de hoek in de knieholte kleiner.",
  }),
  ...beweging("extensie", ["flexie", "abductie", "supinatie"], [["Je staat op uit een stoel: beweging in de knieën", "extensie"], ["De hoek in de elleboog gaat van 90 naar 180 graden", "extensie"], ["De knie gaat omhoog naar de buik: beweging in de heup", "flexie"]], "Je schopt een bal weg: beweging in de knie",
    "Bij extensie wordt de hoek groter tot het gewricht recht is. Het gewricht strekt."),
  wijsAan("extensie", {
    beeld: "knie.zij.R", stem: "Je ziet een knie die recht staat. Stel je voor dat hij vlak hiervoor nog 90 graden gebogen was.", prompt: "Wijs eerst het gemarkeerde bot aan dat aan de voorkant van de knie ligt.", goed: "patella.R", proeve: false,
    fout: { "fibula.R": "Dit bot ligt aan de buitenkant van het onderbeen, achter het scheenbeen.", "femur.R": "Dit is het bovenbeen. Er ligt nog een gemarkeerd bot vóór." },
    kies: { prompt: "Het onderbeen kwam van achteren naar voren, tot deze stand. Hoe heet die beweging?", goed: B.extensie[0], fout: term(["flexie", "adductie", "endorotatie"]) },
    explanation: "Van 90 graden gebogen naar recht wordt de hoek in de knie groter. Dat is strekken.",
  }),
  ...beweging("abductie", ["adductie", "exorotatie", "extensie"], [["Een arm gaat gestrekt zijwaarts omhoog vanaf de romp", "abductie"], ["Beide benen gaan gestrekt uit elkaar", "abductie"], ["Gespreide benen gaan weer tegen elkaar", "adductie"]], "Eén been gaat gestrekt opzij, weg van het standbeen",
    "Bij abductie gaat een arm of been zijwaarts van de middellijn af. Het voorvoegsel ab- betekent weg van."),
  wijsAan("abductie", {
    beeld: "skelet.voor", stem: "Het rechterbeen van de persoon gaat gestrekt opzij, van de middellijn af.", prompt: "Wijs het gemarkeerde bot aan aan de kant waar het been naartoe beweegt.", goed: "ulna.R", proeve: false,
    fout: { "tibia.L": "Dit bot hoort bij het andere been. Daarheen bewegen is juist naar de middellijn toe.", "ulna.L": "Dit is de linkerkant van de persoon. Bij een vooraanzicht staat rechts van de persoon links in beeld." },
    kies: { prompt: "Hoe heet deze beweging in de heup?", goed: B.abductie[0], fout: term(["adductie", "flexie", "exorotatie"]) },
    explanation: "Het rechterbeen staat links in beeld en beweegt verder naar links in beeld, van de middellijn af.",
  }),
  ...beweging("adductie", ["abductie", "endorotatie", "flexie"], [["Een arm die zijwaarts wijst gaat terug naar de romp", "adductie"], ["Gespreide benen gaan weer tegen elkaar", "adductie"], ["Een arm gaat gestrekt zijwaarts omhoog vanaf de romp", "abductie"]], "De bovenbenen knijpen zijwaarts naar elkaar toe",
    "Bij adductie gaat een arm of been zijwaarts naar de middellijn toe. Het voorvoegsel ad- betekent naar toe."),
  wijsAan("adductie", {
    beeld: "skelet.voor", stem: "Het linkerbeen van de persoon gaat gestrekt zijwaarts, naar de middellijn toe.", prompt: "Wijs het gemarkeerde bot aan aan de kant waar het been naartoe beweegt.", goed: "tibia.R", proeve: false,
    fout: { "ulna.L": "Dit bot ligt lateraal van het linkerbeen. Daarheen bewegen is van de middellijn af.", "humerus.L": "Dit bot ligt lateraal van het linkerbeen, en hoger." },
    kies: { prompt: "Hoe heet deze beweging in de heup?", goed: B.adductie[0], fout: term(["abductie", "extensie", "endorotatie"]) },
    explanation: "Het linkerbeen staat rechts in beeld. Naar de middellijn toe is dus in de richting van het rechterbeen.",
  }),
  ...beweging("endorotatie", ["exorotatie", "adductie", "pronatie"], [["Bovenarm langs de romp, elleboog 90 graden: de hand draait naar de buik", "endorotatie"], ["Gestrekt been: de tenen draaien naar binnen door beweging in de heup", "endorotatie"], ["Handpalm draait van boven naar beneden, bovenarm blijft stil", "pronatie"]], "Het gestrekte been draait in de heup, zodat de knieschijf naar het andere been wijst",
    "Bij endorotatie draait een arm of been om zijn lengteas en gaat de voorkant naar binnen."),
  wijsAan("endorotatie", {
    beeld: "benen.voor", stem: "Het rechterbeen van de persoon is gestrekt en draait in de heup om zijn lengteas. De tenen draaien naar de mediale kant.", prompt: "Wijs in het rechteronderbeen het gemarkeerde bot aan de mediale kant aan.", goed: "tibia.R", proeve: false,
    fout: { "fibula.R": "Dit is het goede been, maar dit bot ligt aan de laterale kant.", "tibia.L": "Dit bot ligt mediaal, maar in het linkerbeen.", "fibula.L": "Dit is het linkerbeen. Bij een vooraanzicht staat rechts van de persoon links in beeld." },
    kies: { prompt: "Hoe heet deze draaiing in de heup?", goed: B.endorotatie[0], fout: term(["exorotatie", "adductie", "flexie"]) },
    explanation: "De voorkant van het been draait naar de middellijn. Draaien om de lengteas is een rotatie, geen adductie.",
  }),
  ...beweging("exorotatie", ["endorotatie", "abductie", "supinatie"], [["Bovenarm langs de romp, elleboog 90 graden: de hand draait van de buik af naar buiten", "exorotatie"], ["Gestrekt been: de tenen draaien naar buiten door beweging in de heup", "exorotatie"], ["Eén been gaat gestrekt opzij, weg van het standbeen", "abductie"]], "Het gestrekte been draait in de heup, zodat de knieschijf naar buiten wijst",
    "Bij exorotatie draait een arm of been om zijn lengteas en gaat de voorkant naar buiten."),
  wijsAan("exorotatie", {
    beeld: "benen.voor", stem: "Het linkerbeen van de persoon is gestrekt en draait in de heup om zijn lengteas. De tenen draaien naar de laterale kant.", prompt: "Wijs in het linkeronderbeen het gemarkeerde bot aan de laterale kant aan.", goed: "fibula.L", proeve: false,
    fout: { "tibia.L": "Dit is het goede been, maar dit bot ligt aan de mediale kant.", "fibula.R": "Dit bot ligt lateraal, maar in het rechterbeen.", "tibia.R": "Dit is het rechterbeen. Bij een vooraanzicht staat links van de persoon rechts in beeld." },
    kies: { prompt: "Hoe heet deze draaiing in de heup?", goed: B.exorotatie[0], fout: term(["endorotatie", "abductie", "extensie"]) },
    explanation: "De voorkant van het been draait van de middellijn af. Het been blijft op zijn plaats en draait om de lengteas.",
  }),
  ...beweging("pronatie", ["supinatie", "endorotatie", "flexie"], [["Elleboog 90 graden: de handpalm draait van boven naar beneden", "pronatie"], ["Bovenarm langs de romp, elleboog 90 graden: de hand draait naar de buik", "endorotatie"], ["Elleboog 90 graden: de handpalm draait van beneden naar boven", "supinatie"]], "Vanuit de anatomische houding draait alleen de onderarm, tot de handpalm naar achteren wijst",
    "Bij pronatie draait het spaakbeen over de ellepijp heen. De handpalm wijst daarna naar achteren of naar beneden."),
  wijsAan("pronatie", {
    beeld: "arm.voor.L", stem: "De handpalm wijst op dit beeld naar voren. De onderarm draait nu tot de handpalm naar achteren wijst.", prompt: "Wijs het gemarkeerde bot aan dat hierbij over het andere onderarmbot heen draait.", goed: "radius.L", niveau: 3, proeve: false,
    fout: { "ulna.L": "Dit bot vormt het scharnier met de bovenarm en draait vrijwel niet mee.", "humerus.L": "Dit is de bovenarm. Die blijft bij deze beweging stil." },
    kies: { prompt: "Hoe heet deze beweging?", goed: B.pronatie[0], fout: term(["supinatie", "endorotatie", "adductie"]) },
    explanation: "Het spaakbeen ligt aan de duimzijde en draait over de ellepijp. De handpalm wijst daarna naar achteren.",
  }),
  ...beweging("supinatie", ["pronatie", "exorotatie", "extensie"], [["Elleboog 90 graden: de handpalm draait van beneden naar boven", "supinatie"], ["Bovenarm langs de romp, elleboog 90 graden: de hand draait van de buik af naar buiten", "exorotatie"], ["Elleboog 90 graden: de handpalm draait van boven naar beneden", "pronatie"]], "Alleen de onderarm draait, zodat de handpalm van achteren naar voren gaat wijzen",
    "Bij supinatie komen spaakbeen en ellepijp weer naast elkaar te liggen. De handpalm wijst daarna naar voren of naar boven."),
  wijsAan("supinatie", {
    beeld: "arm.voor.R", stem: "Op dit beeld liggen de twee onderarmbotten naast elkaar en wijst de handpalm naar voren.", prompt: "Wijs het gemarkeerde onderarmbot aan dat aan de duimzijde ligt.", goed: "radius.R", proeve: false,
    fout: { "ulna.R": "Dit bot ligt aan de kant van de pink.", "humerus.R": "Dit is de bovenarm, niet de onderarm." },
    kies: { prompt: "De handpalm wees eerst naar achteren. Door welke beweging van de onderarm ontstond deze stand?", goed: B.supinatie[0], fout: term(["pronatie", "abductie", "flexie"]) },
    explanation: "In supinatie liggen spaakbeen en ellepijp naast elkaar. In pronatie kruisen ze.",
  }),
];
