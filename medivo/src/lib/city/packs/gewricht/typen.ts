import type { Verbinding } from "./verbindingen";

/** Gewrichtstypen: kenmerken verbinden, een as blokkeren en het type benoemen aan de hand van een beeld. */
export interface Type {
  id: string; part: string; partTitle: string; nl: string; la: string; goed: string[];
  kenmerken: [id: string, label: string][]; anders: [id: string, label: string][];
  effect: Verbinding["beweging"];
  beeld: { id: string; botten: string[]; hint: string };
  scenario: Verbinding["scenario"];
  uitleg: string;
}
const SYNOVIAAL = { part: "synoviaal", partTitle: "Synoviale gewrichten" };
const VAST = { part: "zonder-holte", partTitle: "Verbindingen zonder gewrichtsholte" };

export const TYPEN: Type[] = [
  {
    ...SYNOVIAAL, id: "ginglymus", nl: "scharniergewricht", la: "ginglymus", goed: ["scharniergewricht", "scharnier", "ginglymus", "articulatio ginglymus"],
    kenmerken: [["een", "Eén hoofdas"], ["dwars", "Dwarse as"], ["pip", "Middelste gewricht van een vinger"]], anders: [["drie", "Drie hoofdassen"], ["lengte", "As in de lengterichting van het bot"], ["heup", "[[Heupgewricht|Articulatio coxae]]"]],
    effect: ["Welke beweging laat dit type toe?", "Buigen en strekken", ["Draaien om de lengteas", "Dat past bij een draaigewricht."], ["Rondzwaaien in alle richtingen", "Dat past bij een kogelgewricht."]],
    beeld: { id: "hand.palm.R", botten: ["hand.3.proximalis.R", "hand.3.media.R"], hint: "De kop heeft de vorm van een katrol en de zijbanden staan strak." },
    scenario: { stem: "In een model van dit type wordt een pin precies in de dwarse as vastgelijmd.", vast: "Andere gewrichten doen niet mee.", veranderlijk: [["buig", "Buigen en strekken", "down"], ["draai", "Actief draaien om de lengteas, dat er al niet was", "same"]], reveal: "De enige hoofdas is geblokkeerd. Er komt geen andere beweging voor in de plaats.", waarom: ["Hoeveel hoofdassen blijven bruikbaar?", "Geen", ["Eén", "De enige hoofdas is juist vastgezet."], ["Twee", "Dit type begint al met minder assen."]] },
    uitleg: "Een scharniergewricht beweegt om één dwarse as en laat buigen en strekken toe.",
  },
  {
    ...SYNOVIAAL, id: "trochoidea", nl: "draaigewricht", la: "articulatio trochoidea", goed: ["draaigewricht", "rolgewricht", "articulatio trochoidea", "trochoidea"],
    kenmerken: [["een", "Eén hoofdas"], ["lengte", "As in de lengterichting van het bot"], ["dens", "Gewricht rond de tand van de tweede halswervel"]], anders: [["dwars", "Dwarse as"], ["drie", "Drie hoofdassen"], ["pip", "Middelste gewricht van een vinger"]],
    effect: ["Welke beweging laat dit type toe?", "Draaien om de lengteas", ["Buigen en strekken", "Dat past bij een scharniergewricht."], ["Spreiden en sluiten", "Daarvoor is een voor-achterwaartse as nodig."]],
    beeld: { id: "hals.achter", botten: ["C1", "C2"], hint: "Een ring draait om een tand." },
    scenario: { stem: "In een model van dit type wordt de ring om de as strakker gezet, zodat hij klem zit.", vast: "Andere gewrichten doen niet mee.", veranderlijk: [["draai", "Draaien om de lengteas", "down"], ["wrijving", "Wrijving tussen ring en as", "up"]], reveal: "De ring klemt om de as. De wrijving neemt toe en de draaiing neemt af.", waarom: ["Welk echt gewricht lijkt op dit model?", "[[Het bovenste gewricht tussen spaakbeen en ellepijp|Articulatio radioulnaris proximalis]]", ["[[Het heupgewricht|Articulatio coxae]]", "Dit is een kogelgewricht."], ["[[Het duimbasisgewricht|Articulatio carpometacarpalis pollicis]]", "Dit is een zadelgewricht."]] },
    uitleg: "In een draaigewricht draait een ronde pen in een ring om één lengteas.",
  },
  {
    ...SYNOVIAAL, id: "spheroidea", nl: "kogelgewricht", la: "articulatio spheroidea", goed: ["kogelgewricht", "kogel gewricht", "articulatio spheroidea", "spheroidea", "enarthrosis"],
    kenmerken: [["drie", "Drie hoofdassen"], ["kop", "Bolle kop in een kom"], ["heup", "[[Heupgewricht|Articulatio coxae]]"]], anders: [["een", "Eén hoofdas"], ["pip", "Middelste gewricht van een vinger"], ["plat", "Bijna platte gewrichtsvlakken"]],
    effect: ["Welke beweging heeft dit type wel en een zadelgewricht niet als losse actieve beweging?", "Draaien om de lengteas", ["Buigen en strekken", "Dat kunnen beide typen."], ["Van het lichaam af en ernaartoe bewegen", "Dat kunnen beide typen."]],
    beeld: { id: "schouders.voor", botten: ["scapula.L", "humerus.L"], hint: "Een bolle kop ligt tegen een ondiepe kom." },
    scenario: { stem: "In een model van dit type worden de lengteas en de voor-achterwaartse as vastgezet. De dwarse as blijft vrij.", vast: "Vorm en gewrichtsvlakken blijven gelijk.", veranderlijk: [["buig", "Buigen en strekken om de dwarse as", "same"], ["opzij", "Zijwaarts heffen", "down"], ["draai", "Draaien om de lengteas", "down"]], reveal: "Alleen de dwarse as is nog vrij. Het model gedraagt zich nu als een scharnier.", waarom: ["Hoeveel hoofdassen zijn nog vrij?", "Eén", ["Twee", "Twee van de drie zijn juist vastgezet."], ["Drie", "Zo was het voor de blokkade."]] },
    uitleg: "Een kogelgewricht heeft een bolle kop en drie hoofdassen. Schouder en heup zijn de grote voorbeelden.",
  },
  {
    ...SYNOVIAAL, id: "sellaris", nl: "zadelgewricht", la: "articulatio sellaris", goed: ["zadelgewricht", "articulatio sellaris", "sellaris"],
    kenmerken: [["twee", "Twee hoofdassen"], ["holbol", "Elk vlak hol in één en bol in de andere richting"], ["duim", "Basis van de duim"]], anders: [["een", "Eén hoofdas"], ["kop", "Bolle kop in een kom"], ["dens", "Gewricht rond de tand van de tweede halswervel"]],
    effect: ["Welke handfunctie dankt de mens vooral aan dit type?", "De duim tegenover de vingers zetten", ["De handpalm naar boven keren", "Dat gebeurt in de onderarm."], ["De vingertoppen strekken", "Dat gebeurt in scharniergewrichten."]],
    beeld: { id: "pols.palm.L", botten: ["os.trapezium.L", "hand.meta.1.L"], hint: "Elk vlak is hol in de ene richting en bol in de andere." },
    scenario: { stem: "In een model van dit type wordt één van de twee hoofdassen vastgezet, namelijk die voor spreiden.", vast: "De as voor buigen en strekken blijft vrij.", veranderlijk: [["spreid", "Spreiden en sluiten", "down"], ["buig", "Buigen en strekken", "same"], ["rond", "Rondcirkelen", "down"]], reveal: "Buigen kan nog. Rondcirkelen heeft beide assen nodig en wordt daardoor kleiner.", waarom: ["Waarom neemt ook rondcirkelen af?", "Dat combineert bewegingen om beide assen", ["Dat gebruikt alleen de vrije as", "Met één as beweeg je alleen heen en weer in één vlak."], ["Dat gebeurt buiten het gewricht", "Het is een beweging van dit gewricht."]] },
    uitleg: "Bij een zadelgewricht grijpen twee holle en bolle vlakken in elkaar. Er zijn twee hoofdassen.",
  },
  {
    ...SYNOVIAAL, id: "ellipsoidea", nl: "eivormig gewricht", la: "articulatio ellipsoidea", goed: ["eivormig gewricht", "ei-gewricht", "eigewricht", "ellipsoïd gewricht", "ellipsoïde gewricht", "ellipsgewricht", "articulatio ellipsoidea", "articulatio condylaris", "condylair gewricht", "condylaire gewricht"],
    kenmerken: [["twee", "Twee hoofdassen"], ["ovaal", "Ovale kop in een ovale kom"], ["pols", "[[Bovenste polsgewricht|Articulatio radiocarpalis]]"]], anders: [["een", "Eén hoofdas"], ["heup", "[[Heupgewricht|Articulatio coxae]]"], ["plat", "Bijna platte gewrichtsvlakken"]],
    effect: ["Welke losse actieve beweging ontbreekt bij dit type?", "Draaien om de lengteas", ["Buigen en strekken", "Dit kan om de dwarse as."], ["Zijwaarts bewegen", "Dit kan om de voor-achterwaartse as."]],
    beeld: { id: "pols.palm.R", botten: ["radius.R", "os.scaphoideum.R", "os.lunatum.R"], hint: "De kop is ovaal en past in een ovale kom." },
    scenario: { stem: "In een model van dit type wordt de as voor zijwaartse beweging vastgezet.", vast: "De dwarse as blijft vrij.", veranderlijk: [["zij", "Zijwaarts bewegen", "down"], ["buig", "Buigen en strekken", "same"], ["rond", "Rondcirkelen", "down"]], reveal: "Er blijft één as over. Rondcirkelen kan dan niet meer goed.", waarom: ["Op welk type lijkt het model na de blokkade?", "Een scharniergewricht", ["Een kogelgewricht", "Daarvoor zijn drie assen nodig."], ["Een draaigewricht", "De vrije as is dwars, niet in de lengterichting."]] },
    uitleg: "Een eivormig gewricht heeft een ovale kop en twee hoofdassen. Er is geen losse draaiing om de lengteas.",
  },
  {
    ...SYNOVIAAL, id: "plana", nl: "vlak gewricht", la: "articulatio plana", goed: ["vlak gewricht", "vlakke gewricht", "glijgewricht", "schuifgewricht", "articulatio plana"],
    kenmerken: [["plat", "Bijna platte gewrichtsvlakken"], ["schuif", "Korte schuifbewegingen"], ["facet", "[[Facetgewricht|Articulatio zygapophysialis]]"]], anders: [["kop", "Bolle kop in een kom"], ["drie", "Ruime beweging om drie hoofdassen"], ["pip", "Middelste gewricht van een vinger"]],
    effect: ["Wat bepaalt bij dit type vooral hoe ver de botten kunnen schuiven?", "Kapsel en banden", ["Een diepe kom rond de kop", "Er is geen diepe kom."], ["Een pen in een ring", "Dat hoort bij een draaigewricht."]],
    beeld: { id: "schouders.voor", botten: ["scapula.R", "clavicula.R"], hint: "De gewrichtsvlakken zijn klein en bijna plat." },
    scenario: { stem: "In een model van dit type worden de strakke banden vervangen door langere.", vast: "De platte botvlakken veranderen niet.", veranderlijk: [["schuif", "Schuifafstand", "up"], ["steun", "Stabiliteit", "down"], ["vorm", "Kromming van de gewrichtsvlakken", "same"]], reveal: "De vlakken geven zelf weinig steun. Langere banden laten daarom meer schuiven toe.", waarom: ["Waarom zijn banden hier zo belangrijk?", "De platte vlakken houden elkaar nauwelijks vast", ["De kop zit al stevig in een kom", "Dit type heeft geen kom."], ["De botten zijn vergroeid", "Er is een beweeglijke gewrichtsspleet."]] },
    uitleg: "In een vlak gewricht schuiven bijna platte vlakken kort langs elkaar. Kapsel en banden beperken de beweging.",
  },
  {
    ...VAST, id: "symphysis", nl: "symfyse", la: "symphysis", goed: ["symfyse", "symphysis"],
    kenmerken: [["schijf", "Schijf van vezelig kraakbeen"], ["klein", "Weinig, verende beweging"], ["disc", "Verbinding tussen twee wervellichamen"]], anders: [["holte", "Holte met gewrichtsvloeistof en kapsel"], ["naad", "Schedelnaad"], ["ruim", "Ruime beweging om drie assen"]],
    effect: ["Wat is het voordeel van deze verbinding?", "Zij vangt druk op en houdt de botten bij elkaar", ["Zij laat grote draaibewegingen toe", "De beweging is juist klein."], ["Zij maakt gewrichtsvloeistof", "Dat doet het binnenste kapselblad van een synoviaal gewricht."]],
    beeld: { id: "lenden.links", botten: ["L4", "L5"], hint: "Kijk naar de verbinding tussen de wervellichamen. Daar ligt een schijf van vezelig kraakbeen, die op het beeld is weggelaten." },
    scenario: { stem: "De schaamvoeg is een voorbeeld van dit type. De verbinding wordt rond een bevalling soepeler.", vast: "De vorm van de heupbeenderen blijft gelijk.", veranderlijk: [["ruimte", "Mogelijke afstand tussen de schaambeenderen", "up"], ["steun", "Stevigheid van de bekkenring vooraan", "down"], ["bot", "Lengte van de schaambeenderen", "same"]], reveal: "De botten kunnen iets verder uit elkaar en de voorkant van de ring geeft minder steun. De botten zelf veranderen niet.", waarom: ["Welk weefsel vult de verbinding normaal op?", "Vezelig kraakbeen", ["Spierweefsel", "Spieren lopen eromheen, niet als tussenlaag."], ["Gewrichtsvloeistof in een ruim kapsel", "Dat hoort bij een synoviaal gewricht."]] },
    uitleg: "Een symfyse verbindt botten met vezelig kraakbeen. De beweging is klein en verend.",
  },
  {
    ...VAST, id: "sutura", nl: "schedelnaad", la: "sutura", goed: ["schedelnaad", "naad", "sutuur", "sutura", "sutura squamosa", "schubnaad"],
    kenmerken: [["bindweefsel", "Dunne laag bindweefsel tussen bot"], ["schedel", "Komt alleen in de schedel voor"], ["stil", "Bij volwassenen vrijwel geen beweging"]], anders: [["holte", "Holte met gewrichtsvloeistof en kapsel"], ["schijf", "Schijf van vezelig kraakbeen"], ["ruim", "Ruime beweging om drie assen"]],
    effect: ["Waarom is deze verbinding bij een baby nog soepel?", "De schedel moet kunnen vervormen en meegroeien", ["De kaak moet kunnen kauwen", "Dat gebeurt in het kaakgewricht."], ["Het hoofd moet kunnen draaien", "Dat gebeurt in de hals."]],
    beeld: { id: "schedel.links", botten: ["parietale.L", "temporale.L"], hint: "De platte botten sluiten op elkaar aan met een dunne laag bindweefsel." },
    scenario: { stem: "Bij een baby groeit één verbinding tussen twee schedelbotten veel te vroeg dicht.", vast: "De hersenen blijven groeien en de andere verbindingen zijn nog open.", veranderlijk: [["hier", "Groei van de schedel haaks op de gesloten verbinding", "down"], ["elders", "Groei bij de open verbindingen", "up"], ["botten", "Aantal aangelegde schedelbotten", "same"]], reveal: "Op de gesloten plek kan de schedel niet wijder worden. Groei op andere plekken neemt toe en de schedelvorm verandert.", waarom: ["Welke denkstap verklaart de afwijkende vorm?", "Open plekken vangen de groei op die elders niet kan", ["De hersenen stoppen meteen met groeien", "In dit scenario groeien de hersenen door."], ["De wervelkolom duwt de schedel scheef", "De oorzaak ligt in de schedel zelf."]] },
    uitleg: "Een schedelnaad is een vezelige verbinding. Bij een baby is hij soepel, later wordt hij vrijwel onbeweeglijk.",
  },
];
