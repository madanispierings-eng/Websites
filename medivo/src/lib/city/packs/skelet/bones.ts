/**
 * Vaste tekst per bot. In `ken` en `tekst` verwijst {id} naar de naam en <id> naar de naam met lidwoord.
 * `ken` is het herkenningskenmerk (uitleg achteraf), `tekst` de beschrijving zonder de naam zelf.
 */
export interface BoneText {
  nl: string;
  /** Extra goedgerekende namen; de Nederlandse en Latijnse naam tellen altijd mee. */
  alias: string[];
  ken: string;
  tekst: string;
  /** Buren als afleider bij meerkeuze. */
  buren: string[];
  graad: 1 | 2 | 3;
}

const b = (nl: string, alias: string[], ken: string, tekst: string, buren: string[], graad: 1 | 2 | 3 = 2): BoneText => ({ nl, alias, ken, tekst, buren, graad });

export const ORDINAL = ["", "eerste", "tweede", "derde", "vierde", "vijfde", "zesde", "zevende", "achtste", "negende", "tiende", "elfde", "twaalfde"];
export const ROMAN = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];

/** Schrijfwijzen van een rangtelwoord: derde, 3e, 3de. */
export const ordinals = (n: number) => [ORDINAL[n], `${n}e`, `${n}${n === 1 || n === 8 ? "ste" : "de"}`];

const SINGLE: Record<string, BoneText> = {
  // Hersenschedel
  frontale: b("voorhoofdsbeen", ["voorhoofdbeen", "frontale bot"], "Het vormt het voorhoofd en het dak van beide oogkassen; de kroonnaad scheidt het van [[de wandbeenderen|de ossa parietalia]].",
    "Dit onparige bot vormt het voorste deel van het schedeldak en het dak van beide oogkassen. Aan de achterkant ligt de kroonnaad.", ["occipitale", "sphenoidale", "ethmoidale"], 1),
  occipitale: b("achterhoofdsbeen", ["achterhoofdbeen", "occipitale bot"], "Het ligt achter en onder aan de schedel en bevat het foramen magnum, de opening waar het ruggenmerg doorheen gaat.",
    "Dit onparige bot sluit de schedel aan de achter- en onderkant af. Het bevat het foramen magnum en rust met twee gewrichtsknobbels op <C1>.", ["frontale", "sphenoidale", "ethmoidale"], 1),
  sphenoidale: b("wiggenbeen", ["wiggebeen", "os sphenoides", "sphenoid", "sfenoid", "os sfenoidale"], "Het heeft de vorm van een vlinder en ligt dwars midden in de schedelbasis; de hypofyse ligt in een kuil in het lichaam van dit bot.",
    "Dit vlindervormige onparige bot ligt dwars midden in de schedelbasis. In een kuil in het midden, de sella turcica, ligt de hypofyse.", ["ethmoidale", "occipitale", "frontale"]),
  ethmoidale: b("zeefbeen", ["ethmoid", "etmoid", "os etmoidale"], "Het ligt tussen de oogkassen; door de gaatjes in de bovenste plaat lopen de vezels van de reukzenuw.",
    "Dit lichte onparige bot ligt tussen de beide oogkassen. Door gaatjes in de bovenste plaat lopen de vezels van de reukzenuw naar de schedelholte.", ["sphenoidale", "vomer", "frontale"], 3),
  parietale: b("wandbeen", ["parietale bot"], "Het vormt het grote gewelfde zijvlak en dak van de schedel, tussen kroonnaad en lambdanaad.",
    "Dit grote, gewelfde bot vormt de zijkant en een helft van het dak van de schedel. Het ligt achter de kroonnaad en vóór de lambdanaad en raakt zijn tegenhanger in de pijlnaad.", ["temporale", "os.zygomaticum"], 1),
  temporale: b("slaapbeen", ["temporale bot"], "Het ligt rond de uitwendige gehooropening; de processus mastoideus steekt achter het oor naar beneden.",
    "Dit bot ligt rond de uitwendige gehooropening en bevat het midden- en binnenoor. Achter het oor steekt de processus mastoideus uit.", ["parietale", "os.zygomaticum"], 1),
  // Aangezicht
  mandibula: b("onderkaak", ["onderkaakbeen", "onderkaaksbeen"], "Het is het enige bot van de schedel dat duidelijk beweegt, naast de gehoorbeentjes; het draagt de onderste tanden.",
    "Dit hoefijzervormige bot draagt de onderste rij tanden en kiezen. Het beweegt bij het kauwen ten opzichte van <temporale>.", ["hyoid", "vomer", "sphenoidale"], 1),
  vomer: b("ploegschaarbeen", ["ploegbeen"], "Het is een dunne plaat in het middenvlak die het onderste achterste deel van het benige neustussenschot vormt.",
    "Deze dunne, onparige botplaat staat in het middenvlak en vormt het onderste en achterste deel van het benige neustussenschot, onder <ethmoidale>.", ["ethmoidale", "sphenoidale", "mandibula"]),
  maxilla: b("bovenkaak", ["bovenkaakbeen", "bovenkaaksbeen"], "Het draagt de bovenste tanden en reikt met een uitsteeksel langs de neus omhoog tot aan <frontale>.",
    "Dit bot draagt één helft van de bovenste rij tanden en kiezen. Het vormt ook de zijrand van de neusopening en een deel van de oogkasbodem.", ["os.zygomaticum", "os.palatinum"], 1),
  "os.zygomaticum": b("jukbeen", ["zygoma", "os zygoma"], "Het vormt de uitstekende contour van de wang en de onderste buitenrand van de oogkas.",
    "Dit bot vormt de uitstekende contour van de wang en de buitenste onderrand van de oogkas. Het raakt <maxilla>, <temporale> en <frontale>.", ["maxilla", "temporale"], 1),
  "os.nasale": b("neusbeen", ["neusbeentje"], "Het is een klein langwerpig plaatje; samen met zijn tegenhanger vormt het de benige neusbrug.",
    "Dit kleine, langwerpige bot ligt tegen het middenvlak en vormt met zijn tegenhanger de harde brug tussen de ogen, direct onder <frontale>.", ["os.lacrimale", "maxilla"]),
  "os.lacrimale": b("traanbeen", ["traanbeentje"], "Het is zo groot als een vingernagel en ligt voor in de binnenwand van de oogkas, tussen <maxilla> en <ethmoidale>.",
    "Dit dunne bot is ongeveer zo groot als een vingernagel. Het ligt voor in de binnenwand van de oogkas, tussen <maxilla> en <ethmoidale>.", ["os.nasale", "maxilla"], 3),
  "os.palatinum": b("gehemeltebeen", ["verhemeltebeen", "palatinum"], "Het is L-vormig: de horizontale plaat vormt het achterste kwart van het harde gehemelte, direct achter <maxilla>.",
    "Dit L-vormige bot ligt direct achter <maxilla>. De horizontale plaat vormt het achterste deel van de benige scheiding tussen mond en neusholte.", ["maxilla", "concha.nasalis.inferior"], 3),
  "concha.nasalis.inferior": b("onderste neusschelp", ["concha inferior", "onderste concha", "onderste neusconcha"], "Het is een zelfstandig, gekruld botje laag tegen de zijwand van de neusholte; de bovenste en middelste schelp horen bij <ethmoidale>.",
    "Dit gekrulde botplaatje zit als zelfstandig bot laag tegen de zijwand van de neusholte. De twee krullen erboven horen bij <ethmoidale>.", ["os.palatinum", "os.lacrimale"], 3),
  // Gehoorbeentjes en tongbeen
  malleus: b("hamer", [], "De steel zit vast aan het trommelvlies en de kop maakt contact met <incus>.",
    "Dit botje in het middenoor heeft een kop, een hals en een steel. De steel zit vast aan het trommelvlies.", ["incus", "stapes"]),
  incus: b("aambeeld", ["aanbeeld"], "Het is het middelste gehoorbeentje, tussen <malleus> en <stapes>, met een lichaam, een kort en een lang been.",
    "Dit botje in het middenoor heeft een lichaam met een kort en een lang been. Het lange been maakt contact met het kleinste botje van het lichaam.", ["malleus", "stapes"]),
  stapes: b("stijgbeugel", ["stijgbeugeltje"], "De voetplaat sluit het ovale venster af; het is het kleinste bot van het lichaam.",
    "Dit is het kleinste bot van het lichaam. De voetplaat sluit het ovale venster naar het binnenoor af.", ["malleus", "incus"]),
  hyoid: b("tongbeen", ["hyoid", "tongbeentje"], "Het is U-vormig, ligt in de hals onder <mandibula> en vormt met geen enkel ander bot een gewricht.",
    "Dit U-vormige bot ligt voor in de hals, onder <mandibula> en ongeveer ter hoogte van {C3}. Het hangt aan spieren en banden en vormt met geen enkel ander bot een gewricht.", ["mandibula", "C3", "C4"], 1),
  // Wervelkolom, bijzondere vormen
  C1: b("atlas (C1)", ["atlas", "atlaswervel"], "Het is een ring zonder wervellichaam die direct onder de schedel ligt.",
    "Deze wervel is een ring zonder wervellichaam en zonder echt doornuitsteeksel. Hij draagt <occipitale>.", ["C2", "C3", "C4"], 1),
  C2: b("axis (C2)", ["axis", "draaier"], "De tand (dens) steekt vanaf het lichaam omhoog in de ring van <C1>.",
    "Deze wervel heeft een tand (dens) die vanaf het lichaam omhoogsteekt. De ringvormige wervel erboven draait daaromheen.", ["C1", "C3", "C4"], 1),
  sacrum: b("heiligbeen", ["sacrum"], "Het is een driehoekig bot uit vijf vergroeide wervels, tussen beide [[heupbeenderen|ossa coxae]], met openingen aan weerszijden van het midden.",
    "Dit driehoekige bot bestaat uit vijf vergroeide wervels. Het ligt onder {L5} en is links en rechts verbonden met de achterkant van de bekkenring.", ["coccyx", "L5", "L4"], 1),
  coccyx: b("staartbeen", ["coccyx", "stuitbeen", "stuitje", "staartbeentje"], "Het is het kleine onderste uiteinde van de wervelkolom, meestal gevormd uit vier rudimentaire wervels.",
    "Dit kleine bot bestaat uit enkele vergroeide, rudimentaire wervels en vormt het onderste uiteinde van de wervelkolom.", ["sacrum", "L5", "L4"], 1),
  sternum: b("borstbeen", [], "Het is een plat, langwerpig bot voor in het middenvlak, met handvat, lichaam en zwaardvormig uitsteeksel.",
    "Dit platte, onparige bot ligt voor in het middenvlak van de romp. Het bestaat uit een manubrium, een corpus en een processus xiphoideus.", ["clavicula.L", "rib.1.R", "scapula.L"], 1),
  // Schoudergordel en arm
  scapula: b("schouderblad", [], "Het is een plat driehoekig bot achter tegen de ribben, met een dwarse richel (spina) en de kom voor <humerus>.",
    "Dit platte, driehoekige bot ligt achter tegen de ribben. Het heeft aan de achterkant een dwarse richel en aan de zijkant een ondiepe gewrichtskom.", ["clavicula", "humerus"], 1),
  clavicula: b("sleutelbeen", [], "Het is een slank, licht S-vormig bot dat boven de {rib.1} van <sternum> naar <scapula> loopt.",
    "Dit slanke, licht S-vormige bot loopt dwars van <sternum> naar het acromion.", ["scapula", "humerus"], 1),
  humerus: b("opperarmbeen", ["bovenarmbeen", "bovenarmsbeen"], "Het is het enige bot van de bovenarm; de ronde kop past in de kom van <scapula>.",
    "Dit pijpbeen vormt boven met een halfronde kop het schoudergewricht en onder met een katrol en een knopje het ellebooggewricht.", ["radius", "ulna"], 1),
  radius: b("spaakbeen", [], "Het ligt aan de duimzijde van de onderarm en is bij de pols juist het breedst.",
    "Dit pijpbeen ligt aan de duimzijde van de onderarm. Het heeft boven een ronde, schijfvormige kop en wordt naar de pols toe breder.", ["ulna", "humerus"], 1),
  ulna: b("ellepijp", [], "Het ligt aan de pinkzijde van de onderarm en omvat met het olecranon de onderkant van <humerus>.",
    "Dit pijpbeen ligt aan de pinkzijde van de onderarm. Het bovenste uiteinde vormt het olecranon, de harde punt van de elleboog.", ["radius", "humerus"], 1),
  // Handwortel
  "os.scaphoideum": b("scheepvormig handwortelbeen", ["scaphoid", "scafoid", "scaphoideum", "scheepvormig been", "scheepsvormig been", "bootvormig been", "os naviculare manus"], "Het is het grootste bot van de proximale rij en ligt aan de duimzijde, tegen <radius>.",
    "Dit is het grootste handwortelbeentje van de proximale rij. Het ligt aan de duimzijde, tussen <radius> en <os.trapezium>.", ["os.lunatum", "os.trapezium", "os.trapezoideum"], 3),
  "os.lunatum": b("maanvormig been", ["lunatum", "halvemaanvormig been", "maanbeentje"], "Het ligt in de proximale rij tussen <os.scaphoideum> en <os.triquetrum>, met een holle kant naar <os.capitatum>.",
    "Dit handwortelbeentje ligt in de proximale rij, tussen <os.scaphoideum> en <os.triquetrum>. De holle onderkant omvat de kop van <os.capitatum>.", ["os.scaphoideum", "os.triquetrum", "os.capitatum"], 3),
  "os.triquetrum": b("driehoekig been", ["triquetrum", "driekantig been"], "Het ligt in de proximale rij aan de pinkzijde en draagt aan de palmzijde <os.pisiforme>.",
    "Dit handwortelbeentje ligt in de proximale rij aan de pinkzijde van <os.lunatum>. Aan de palmzijde rust er een klein rond botje op.", ["os.lunatum", "os.pisiforme", "os.hamatum"], 3),
  "os.pisiforme": b("erwtvormig been", ["pisiforme", "erwtenbeentje", "erwtebeentje"], "Het is een klein rond sesambeen dat aan de palmzijde op <os.triquetrum> ligt.",
    "Dit kleine, ronde handwortelbeentje ligt als sesambeen in de pees van de m. flexor carpi ulnaris. Het rust aan de palmzijde op <os.triquetrum>.", ["os.triquetrum", "os.hamatum", "os.lunatum"], 3),
  "os.trapezium": b("groot veelhoekig been", ["trapezium", "os multangulum majus", "grote veelhoekige been"], "Het ligt in de distale rij aan de duimzijde en vormt een zadelgewricht met <hand.meta.1>.",
    "Dit handwortelbeentje ligt in de distale rij het meest aan de duimzijde. Het vormt een zadelgewricht met <hand.meta.1>.", ["os.trapezoideum", "os.scaphoideum", "os.capitatum"], 3),
  "os.trapezoideum": b("klein veelhoekig been", ["trapezoideum", "trapezoid", "os multangulum minus", "kleine veelhoekige been"], "Het is het kleinste bot van de distale rij en ligt tussen <os.trapezium> en <os.capitatum>, tegen <hand.meta.2>.",
    "Dit is het kleinste handwortelbeentje van de distale rij. Het ligt tussen <os.trapezium> en <os.capitatum> en raakt distaal <hand.meta.2>.", ["os.trapezium", "os.capitatum", "os.scaphoideum"], 3),
  "os.capitatum": b("hoofdvormig been", ["capitatum", "kopvormig been", "hoofdjesbeen"], "Het is het grootste handwortelbeentje en ligt centraal, in het verlengde van <hand.meta.3>.",
    "Dit is het grootste van alle handwortelbeentjes. Het ligt centraal, in het verlengde van <hand.meta.3>.", ["os.hamatum", "os.lunatum", "os.trapezoideum"], 3),
  "os.hamatum": b("haakvormig been", ["hamatum", "haakbeen", "haakbeentje"], "Het ligt in de distale rij aan de pinkzijde en heeft een haakje (hamulus) dat naar de handpalm wijst.",
    "Dit handwortelbeentje ligt in de distale rij aan de pinkzijde. Het draagt de vierde en vijfde straal en heeft aan de palmzijde een opvallend uitsteeksel.", ["os.capitatum", "os.triquetrum", "os.pisiforme"], 3),
  // Bekken en been
  coxae: b("heupbeen", ["heupbot", "coxa", "os innominatum"], "Het is één bot uit het vergroeide darmbeen, zitbeen en schaambeen, met de kom voor de kop van <femur>.",
    "Dit grote bot ontstaat door vergroeiing van darmbeen, zitbeen en schaambeen. Samen vormen die de kom (acetabulum) voor <femur>.", ["femur", "tibia"], 1),
  femur: b("dijbeen", ["dijbot", "bovenbeenbot", "bovenbeensbeen"], "Het is het langste bot van het lichaam; de ronde kop past in de kom van het heupbeen en onder liggen twee gewrichtsknobbels.",
    "Dit is het langste bot van het lichaam. Een ronde kop vormt boven het heupgewricht, twee grote knobbels vormen onder een deel van het kniegewricht.", ["tibia", "fibula"], 1),
  patella: b("knieschijf", [], "Het is het grootste sesambeen en ligt in de pees van de m. quadriceps, vóór het onderste uiteinde van <femur>.",
    "Dit grote sesambeen ligt in de pees van de m. quadriceps femoris, vóór het onderste uiteinde van <femur>.", ["tibia", "fibula"], 1),
  tibia: b("scheenbeen", [], "Het is het dikke, dragende bot aan de binnenzijde van het onderbeen; <fibula> is veel slanker en ligt lateraal.",
    "Dit is het dikste, dragende pijpbeen van het onderbeen. Het ligt mediaal en is onder de huid aan de voorkant over de hele lengte te voelen.", ["fibula", "femur"], 1),
  fibula: b("kuitbeen", [], "Het is het slanke bot aan de buitenzijde van het onderbeen; het vormt de laterale enkelknobbel.",
    "Dit slanke pijpbeen ligt lateraal in het onderbeen en vormt de buitenste enkelknobbel. Het maakt geen deel uit van het kniegewricht.", ["tibia", "femur"], 1),
  // Voetwortel
  talus: b("sprongbeen", ["kootbeen"], "Het ligt als bovenste voetwortelbeen in de enkelvork, tussen <tibia> en <calcaneus>.",
    "Dit voetwortelbeen ligt in de vork van <tibia> en <fibula> en rust op <calcaneus>.", ["calcaneus", "os.naviculare", "os.cuboideum"]),
  calcaneus: b("hielbeen", ["hielbot"], "Het is het grootste voetwortelbeen en steekt naar achteren uit; de achillespees hecht eraan aan.",
    "Dit is het grootste voetwortelbeen. Het ligt onder <talus>, steekt naar achteren uit en dient als aanhechting voor de achillespees.", ["talus", "os.cuboideum", "os.naviculare"], 1),
  "os.naviculare": b("scheepvormig voetwortelbeen", ["naviculare", "scheepvormig been", "scheepsvormig been", "bootvormig been", "os naviculare pedis"], "Het ligt aan de binnenzijde van de voet, tussen <talus> en de drie wigvormige beenderen.",
    "Dit voetwortelbeen ligt aan de binnenzijde van de voet. Het zit met een holle kant tegen de kop van <talus> en raakt aan de voorkant drie kleinere voetwortelbeenderen.", ["os.cuboideum", "talus", "os.cuneiforme.mediale"]),
  "os.cuboideum": b("teerlingbeen", ["cuboideum", "cuboid", "kubusvormig been"], "Het ligt aan de buitenzijde van de voet, vóór <calcaneus>, en draagt <voet.meta.4> en <voet.meta.5>.",
    "Dit voetwortelbeen ligt aan de buitenzijde van de voet, vóór <calcaneus>. Het draagt <voet.meta.4> en <voet.meta.5>.", ["os.naviculare", "calcaneus", "os.cuneiforme.laterale"]),
  "os.cuneiforme.mediale": b("mediaal wigvormig been", ["cuneiforme mediale", "eerste wigvormig been", "binnenste wigvormig been", "mediale wigvormige been", "mediaal wiggenbeen", "os cuneiforme 1", "os cuneiforme i", "cuneiforme 1"], "Het is het grootste van de drie wigvormige beenderen en ligt tegen <voet.meta.1>.",
    "Dit is het grootste van een groepje van drie voetwortelbeenderen vóór <os.naviculare>. Het ligt aan de binnenrand van de voet en draagt <voet.meta.1>.", ["os.cuneiforme.intermedium", "os.cuneiforme.laterale", "os.naviculare"]),
  "os.cuneiforme.intermedium": b("middelste wigvormig been", ["cuneiforme intermedium", "tweede wigvormig been", "middelste wigvormige been", "intermediair wigvormig been", "middelste wiggenbeen", "os cuneiforme 2", "os cuneiforme ii", "cuneiforme 2"], "Het is het kleinste van de drie wigvormige beenderen; de basis van <voet.meta.2> ligt er direct voor.",
    "Dit is het kleinste van een groepje van drie voetwortelbeenderen vóór <os.naviculare>. Het draagt <voet.meta.2>.", ["os.cuneiforme.mediale", "os.cuneiforme.laterale", "os.naviculare"], 3),
  "os.cuneiforme.laterale": b("lateraal wigvormig been", ["cuneiforme laterale", "derde wigvormig been", "buitenste wigvormig been", "laterale wigvormige been", "lateraal wiggenbeen", "os cuneiforme 3", "os cuneiforme iii", "cuneiforme 3"], "Het ligt tussen <os.cuneiforme.intermedium> en <os.cuboideum>, tegen <voet.meta.3>.",
    "Dit voetwortelbeen ligt vóór <os.naviculare> en grenst aan de buitenzijde aan <os.cuboideum>. Het draagt <voet.meta.3>.", ["os.cuneiforme.intermedium", "os.cuneiforme.mediale", "os.cuboideum"], 3),
};

// ---------------------------------------------------------------------------
// Reeksen: wervels, ribben, stralen en kootjes volgen één regel per groep
// ---------------------------------------------------------------------------

const SPINE = [..."1234567"].map((n) => `C${n}`).concat(Array.from({ length: 12 }, (_, i) => `T${i + 1}`), [..."12345"].map((n) => `L${n}`));
const AREA = {
  C: { nl: "halswervel", la: ["vertebra cervicalis", "cervicale wervel", "cervicaal"], codes: ["c"] },
  T: { nl: "borstwervel", la: ["vertebra thoracica", "thoracale wervel", "thoracaal"], codes: ["t", "th"] },
  L: { nl: "lendenwervel", la: ["vertebra lumbalis", "lumbale wervel", "lumbaal", "lendewervel"], codes: ["l"] },
} as const;

const VERTEBRA_KEN: Record<string, string> = {
  C3: "Het is de eerste halswervel met de gewone bouw: een klein lichaam, een gat in elk dwarsuitsteeksel en een kort, gespleten doornuitsteeksel.",
  C4: "Het is de middelste van de zeven halswervels, met een gat in elk dwarsuitsteeksel; tel drie wervels verder dan <C1>.",
  C5: "Het heeft een klein lichaam en een kort, meestal gespleten doornuitsteeksel; er volgen nog twee halswervels.",
  C6: "Het dwarsuitsteeksel heeft een opvallende voorste knobbel, het tuberculum caroticum; het ligt net boven de wervel met het lange doornuitsteeksel.",
  C7: "Het lange, meestal ongespleten doornuitsteeksel is vaak onder aan de nek te voelen (vertebra prominens).",
  T1: "Het is de bovenste wervel met een ribbenpaar; de {rib.1} heeft op deze wervel een volledig gewrichtsvlak.",
  T10: "Het heeft voor het tiende ribbenpaar meestal één volledig gewrichtsvlak aan elke kant.",
  T11: "Het draagt het bovenste paar zwevende ribben en heeft geen gewrichtsvlak voor de rib op het dwarsuitsteeksel.",
  T12: "Het draagt het laatste ribbenpaar; de onderste gewrichtsuitsteeksels lijken al op die van een lendenwervel.",
  L1: "Het is de eerste wervel onder het laatste ribbenpaar, met een groot lichaam zonder gewrichtsvlakken voor ribben.",
  L2: "Het heeft een groot, niervormig lichaam en een breed, plat doornuitsteeksel; het is de tweede wervel onder het laatste ribbenpaar.",
  L3: "Het is de middelste van de vijf lendenwervels, met een groot lichaam en meestal de langste dwarsuitsteeksels.",
  L4: "Het ligt ongeveer ter hoogte van de hoogste punten van de bekkenkammen; er volgt nog één lendenwervel.",
  L5: "Het lichaam is wigvormig, aan de voorkant hoger dan achter, en rust op <sacrum>.",
};

function vertebra(id: string): BoneText {
  const i = SPINE.indexOf(id);
  const area = AREA[id[0] as keyof typeof AREA];
  const n = Number(id.slice(1));
  const under = SPINE[i + 1] ?? "sacrum";
  const special = SINGLE[id];
  const alias = [
    ...area.codes.flatMap((c) => [`${c}${n}`, `${c} ${n}`, `wervel ${c}${n}`, `${area.nl} ${c}${n}`]), ...ordinals(n).map((o) => `${o} ${area.nl}`),
    ...[area.nl, ...area.la].flatMap((w) => [`${w} ${n}`, `${w} ${ROMAN[n]}`, `${w} ${id}`]), ...ordinals(n).flatMap((o) => area.la.slice(1, 2).map((w) => `${o} ${w}`)),
  ];
  if (special) return { ...special, alias: [...special.alias, ...alias] };
  const ken = VERTEBRA_KEN[id] ?? (n <= 4
    ? `Het draagt het ${ORDINAL[n]} ribbenpaar op halve gewrichtsvlakken aan weerszijden van het lichaam; tel vanaf {T1}, de bovenste wervel met ribben.`
    : `Het draagt het ${ORDINAL[n]} ribbenpaar en heeft een ${n <= 8 ? "lang, schuin omlaag gericht" : "korter, minder steil"} doornuitsteeksel; tel vanaf {T1} of vanaf {T12}.`);
  const next = under === "sacrum" ? "<sacrum>" : `{${under}}`;
  return {
    nl: `${area.nl} ${id}`, alias, ken,
    tekst: `Deze wervel ligt direct onder {${SPINE[i - 1]}} en direct boven ${next}.`,
    buren: [i - 1, i + 1, i + 2, i - 2].map((x) => SPINE[x]).filter(Boolean).slice(0, 3), graad: id[0] === "T" ? 3 : 2,
  };
}

function rib(n: number): BoneText {
  const ken = n === 1 ? "Het is de bovenste rib: kort, breed en het sterkst gekromd, net onder <clavicula>."
    : n === 2 ? "Het kraakbeen van deze rib hecht aan <sternum>, bij de voelbare knik tussen manubrium en corpus."
    : n <= 6 ? `Het is een ware rib: het eigen kraakbeen bereikt <sternum>. Tel vanaf de bovenste rib tot ${n}.`
    : n === 7 ? "Het is de onderste ware rib: het eigen kraakbeen bereikt <sternum> nog net."
    : n <= 9 ? `Het is een valse rib: het kraakbeen sluit aan op dat van de rib erboven. Tel vanaf de onderste rib ${12 - n} omhoog.`
    : n === 10 ? "Het is de onderste valse rib die nog met kraakbeen aan de ribbenboog vastzit; de twee ribben eronder eindigen vrij."
    : n === 11 ? "Het is de langste van de twee zwevende ribben en eindigt vrij in de buikwand."
    : "Het is de onderste en korte zwevende rib; hij eindigt vrij.";
  const tekst = n === 1 ? "Dit bot ligt direct onder <clavicula> en is het bovenste van een reeks van twaalf. Het is kort, breed en het sterkst gekromd."
    : n === 12 ? "Dit bot is het onderste van een reeks van twaalf. Het is kort, eindigt vrij en vormt een gewricht met {T12}."
    : `Dit gebogen bot ligt in de borstkas direct onder de {rib.${n - 1}} en direct boven de {rib.${n + 1}}.`;
  const alias = [
    ...ordinals(n).flatMap((o) => [o, `${o} rib`, `${o} ribbe`]), ...["", "rib ", "rib nummer ", "ribbe ", "costa "].flatMap((w) => [`${w}${n}`, `${w}${ROMAN[n]}`]),
  ];
  const near = [n - 1, n + 1, n + 2, n - 2].filter((x) => x >= 1 && x <= 12).slice(0, 2);
  return { nl: `${ORDINAL[n]} rib`, alias, ken, tekst, buren: near.map((x) => `rib.${x}`), graad: n === 1 || n === 12 ? 1 : 2 };
}

/** Straal 1..5: naam en goedgerekende schrijfwijzen. */
const DIGITS = {
  hand: [["duim", "pollex"], ["wijsvinger", "index"], ["middelvinger", "digitus medius", "medius"], ["ringvinger", "digitus anularis", "digitus annularis"], ["pink", "digitus minimus", "pinkvinger"]],
  voet: [["grote teen", "hallux"], ["tweede teen"], ["derde teen"], ["vierde teen"], ["kleine teen", "pinkteen", "pinkteentje", "digitus minimus"]],
};
export function digitNames(limb: "hand" | "voet", n: number): string[] {
  const word = limb === "hand" ? "vinger" : "teen";
  return [...DIGITS[limb][n - 1], `${n}`, ROMAN[n], ...["digitus", "straal", "dig", "d", word].flatMap((w) => [`${w} ${n}`, `${w} ${ROMAN[n]}`]), `d${n}`, ...ordinals(n).flatMap((o) => [o, `${o} ${word}`, `${o} straal`])];
}
export const PHALANX: Record<string, { nl: string; alias: string[] }> = {
  proximalis: { nl: "proximaal kootje", alias: ["proximaal", "proximale", "proximalis", "proximale kootje", "proximale falanx", "proximale phalanx", "phalanx proximalis", "falanx proximalis", "basiskootje", "basisfalanx", "grondkootje", "grondfalanx"] },
  media: { nl: "middelste kootje", alias: ["middelste", "midden", "media", "middenkootje", "middelste falanx", "middelste phalanx", "middenfalanx", "phalanx media", "falanx media", "phalanx intermedia", "intermediaire falanx"] },
  distalis: { nl: "distaal kootje", alias: ["distaal", "distale", "distalis", "distale kootje", "distale falanx", "distale phalanx", "phalanx distalis", "falanx distalis", "eindkootje", "eindfalanx", "nagelkootje", "topkootje"] },
};

const META_KEN = {
  hand: ["Het is kort, dik en beweeglijk en vormt een zadelgewricht met <os.trapezium>.", "Het is het langste middenhandsbeen; de basis past om <os.trapezoideum>.", "Het ligt in het verlengde van <os.capitatum> en heeft een puntig uitsteeksel (processus styloideus) aan de basis.", "Het is slank en rust samen met zijn buur aan de pinkzijde op <os.hamatum>.", "Het ligt aan de pinkzijde van de handpalm en rust op <os.hamatum>."],
  voet: ["Het is het dikste middenvoetsbeen, ligt aan de binnenzijde en rust op <os.cuneiforme.mediale>.", "Het is het langste middenvoetsbeen; de basis zit vast ingeklemd tussen de wigvormige beenderen.", "Het rust met de basis op <os.cuneiforme.laterale> en ligt in het midden van de vijf.", "Het rust op <os.cuboideum>, net als zijn buur aan de buitenzijde, maar heeft geen uitstekende knobbel.", "De knobbel aan de basis (tuberositas) steekt uit aan de buitenrand van de voet."],
};

function meta(limb: "hand" | "voet", n: number): BoneText {
  const hand = limb === "hand";
  const word = hand ? "middenhandsbeen" : "middenvoetsbeen";
  const la = hand ? "metacarpale" : "metatarsale";
  const words = [word, `${word}tje`, hand ? "middenhandbeen" : "middenvoetbeen", hand ? "middenhandbeentje" : "middenvoetbeentje", la, hand ? "metacarpaal" : "metatarsaal"];
  const wrist = hand ? ["os.trapezium", "os.trapezoideum", "os.capitatum", "os.hamatum", "os.hamatum"] : ["os.cuneiforme.mediale", "os.cuneiforme.intermedium", "os.cuneiforme.laterale", "os.cuboideum", "os.cuboideum"];
  const alias = [
    ...ordinals(n).flatMap((o) => words.map((w) => `${o} ${w}`)), ...[...words, `os ${la}`, hand ? "os metacarpi" : "os metatarsi", hand ? "mc" : "mt"].flatMap((w) => [`${w} ${n}`, `${w} ${ROMAN[n]}`]), `${hand ? "mc" : "mt"}${n}`,
  ];
  const near = [n - 1, n + 1, n + 2, n - 2, n + 3, n - 3].filter((x) => x >= 1 && x <= 5).slice(0, 3);
  return {
    nl: `${ORDINAL[n]} ${word}`, alias, ken: META_KEN[limb][n - 1],
    tekst: `Dit bot ligt in de ${hand ? "middenhand" : "middenvoet"}, tussen <${wrist[n - 1]}> en <${limb}.${n}.proximalis>.`,
    buren: near.map((x) => `${limb}.meta.${x}`), graad: 2,
  };
}

/** De straal beschreven zonder naam of nummer: dat is juist de vraag. */
const RAY = {
  hand: ["de dikste vinger, die tegenover de andere vier kan staan", "de vinger tussen duim en middelvinger", "de langste vinger", "de vinger tussen middelvinger en pink", "de dunste vinger, aan de kant van de ellepijp"],
  voet: ["de dikste teen, aan de binnenrand van de voet", "de teen direct naast de grote teen", "de teen met aan elke kant twee andere tenen", "de teen direct naast de kleine teen", "de teen aan de buitenrand van de voet"],
};

function phalanx(limb: "hand" | "voet", n: number, kind: string): BoneText {
  const digit = DIGITS[limb][n - 1][0];
  const bone = PHALANX[kind];
  const kinds = n === 1 ? ["proximalis", "distalis"] : ["proximalis", "media", "distalis"];
  const near = [n - 1, n + 1, n + 2].filter((x) => x >= 1 && x <= 5 && !(x === 1 && kind === "media"));
  const buren = [...kinds.filter((k) => k !== kind).map((k) => `${limb}.${n}.${k}`), ...near.map((x) => `${limb}.${x}.${kind}`)].slice(0, 3);
  const ken = kind === "proximalis" ? `Het sluit aan op <${limb}.meta.${n}> en is het langste kootje van deze straal.`
    : kind === "media" ? `Het ligt tussen het proximale en het distale kootje; ${limb === "hand" ? "de duim" : "de grote teen"} heeft zo'n kootje niet.`
    : `Het vormt het uiteinde van straal ${n} en draagt de nagel.`;
  const place = kind === "proximalis" ? `vormt een gewricht met de kop van een ${limb === "hand" ? "middenhandsbeen" : "middenvoetsbeen"}` : kind === "media" ? "ligt tussen twee andere kootjes" : "vormt het uiteinde en draagt de nagel";
  return {
    nl: `${bone.nl} van de ${digit}`, alias: [bone.nl, ...bone.alias.filter((x) => /kootje|falanx|phalanx/.test(x))].flatMap((k) => DIGITS[limb][n - 1].flatMap((d) => [`${k} van de ${d}`, `${k} ${d}`])), ken,
    tekst: `Dit bot hoort bij ${RAY[limb][n - 1]}. Het ${place}.`, buren, graad: limb === "hand" ? 2 : 3,
  };
}

/** Tekst bij een basis-id (zonder zijde). */
export function boneText(base: string): BoneText {
  const p = base.split(".");
  if (/^[CTL]\d+$/.test(base)) return vertebra(base);
  if (p[0] === "rib") return rib(Number(p[1]));
  if (p[0] === "hand" || p[0] === "voet") return p[1] === "meta" ? meta(p[0], Number(p[2])) : phalanx(p[0], Number(p[1]), p[2]);
  return SINGLE[base];
}
