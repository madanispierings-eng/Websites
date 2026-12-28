import type { Question } from "../../types";
import { sorteer, wijsAan, type Kaart } from "./bouw";

type Soort = "voorvoegsel" | "stam" | "klinker" | "achtervoegsel";
const SOORTEN: { id: Soort; label: string }[] = [
  { id: "voorvoegsel", label: "Voorvoegsel" }, { id: "stam", label: "Woordstam" }, { id: "klinker", label: "Verbindingsklinker" }, { id: "achtervoegsel", label: "Achtervoegsel" },
];
const KENMERK: Record<Soort, string> = {
  voorvoegsel: "staat vooraan en verandert de betekenis van wat volgt", stam: "draagt het onderwerp van het woord, vaak een orgaan of weefsel",
  klinker: "maakt het woord uitspreekbaar en heeft geen eigen betekenis", achtervoegsel: "staat achteraan en geeft aan wat er met het onderwerp is",
};
const V = "voorvoegsel", S = "stam", K = "klinker", A = "achtervoegsel";

export interface Woorddeel {
  id: string; vorm: string; betekenis: string; taal: string;
  /** Te ontleden term met per deel de soort. */
  ontleed: [term: string, delen: [string, Soort][]];
  /** Onbekende kaart: term met delen; het eerste deel is steeds het beslissende. */
  nieuw: [term: string, beslist: string, andere: Record<string, string>];
  /** Term voor de gemengde sorteerronde. */
  mix: string;
  /** Betekenissen die als vak naast deze niet eenduidig zijn. */
  nietNaast?: string[];
}

export const STAMMEN: Woorddeel[] = [
  { id: "hepat", vorm: "hepat-", betekenis: "Lever", taal: "Grieks hepar", ontleed: ["hepatomegalie", [["hepat", S], ["o", K], ["megalie", A]]], nieuw: ["hepatotoxisch", "hepat-", { "-toxisch": "Dit deel betekent giftig.", "-o-": "De o verbindt alleen twee delen." }], mix: "Hepatocyt" },
  { id: "nefr", vorm: "nefr-", betekenis: "Nier", taal: "Grieks nephros", ontleed: ["nefrectomie", [["nefr", S], ["ectomie", A]]], nieuw: ["nefroloog", "nefr-", { "-loog": "Dit deel wijst op een deskundige.", "-o-": "De o verbindt alleen twee delen." }], mix: "Nefropathie" },
  { id: "cardi", vorm: "cardi-", betekenis: "Hart", taal: "Grieks kardia", ontleed: ["cardiomegalie", [["cardi", S], ["o", K], ["megalie", A]]], nieuw: ["elektrocardiogram", "cardi-", { "elektro-": "Dit deel verwijst naar elektrische activiteit.", "-gram": "Dit deel betekent registratie of afbeelding." }], mix: "Cardiologie" },
  { id: "gastr", vorm: "gastr-", betekenis: "Maag", taal: "Grieks gaster", ontleed: ["gastroscopie", [["gastr", S], ["o", K], ["scopie", A]]], nieuw: ["gastroparese", "gastr-", { "-parese": "Dit deel betekent onvolledige verlamming.", "-o-": "De o verbindt alleen twee delen." }], mix: "Gastritis" },
  { id: "artr", vorm: "artr-", betekenis: "Gewricht", taal: "Grieks arthron", ontleed: ["artroscopie", [["artr", S], ["o", K], ["scopie", A]]], nieuw: ["polyartritis", "artr-", { "poly-": "Dit deel betekent veel.", "-itis": "Dit deel betekent ontsteking." }], mix: "Artralgie", nietNaast: ["oste"] },
  { id: "oste", vorm: "oste-", betekenis: "Bot", taal: "Grieks osteon", ontleed: ["osteotomie", [["oste", S], ["o", K], ["tomie", A]]], nieuw: ["osteoblast", "oste-", { "-blast": "Dit deel wijst op een vormende of jonge cel.", "-o-": "De o verbindt alleen twee delen." }], mix: "Osteoporose", nietNaast: ["artr", "cost"] },
  { id: "encefal", vorm: "encefal-", betekenis: "Hersenen", taal: "Grieks enkephalos", ontleed: ["encefalitis", [["encefal", S], ["itis", A]]], nieuw: ["elektro-encefalogram", "encefal-", { "elektro-": "Dit deel verwijst naar elektrische activiteit.", "-gram": "Dit deel betekent registratie of afbeelding." }], mix: "Encefalopathie" },
  { id: "cost", vorm: "cost-", betekenis: "Rib", taal: "Latijn costa", ontleed: ["intercostaal", [["inter", V], ["cost", S], ["aal", A]]], nieuw: ["subcostaal", "cost-", { "sub-": "Dit deel betekent onder.", "-aal": "Dit deel maakt er een bijvoeglijk naamwoord van." }], mix: "Costovertebraal", nietNaast: ["oste"] },
];
export const VOORVOEGSELS: Woorddeel[] = [
  { id: "hyper", vorm: "hyper-", betekenis: "Te veel of verhoogd", taal: "Grieks hyper", ontleed: ["hypertensie", [["hyper", V], ["tens", S], ["ie", A]]], nieuw: ["hyperglykemie", "hyper-", { "glyk-": "Dit deel betekent glucose of suiker.", "-emie": "Dit deel betekent in het bloed." }], mix: "Hyperthermie", nietNaast: ["supra"] },
  { id: "hypo", vorm: "hypo-", betekenis: "Te weinig of verlaagd", taal: "Grieks hypo", ontleed: ["hypoglykemie", [["hypo", V], ["glyk", S], ["emie", A]]], nieuw: ["hypothermie", "hypo-", { "therm-": "Dit deel betekent warmte.", "-ie": "Dit deel maakt er een zelfstandig naamwoord van." }], mix: "Hypotensie", nietNaast: ["sub"] },
  { id: "inter", vorm: "inter-", betekenis: "Tussen", taal: "Latijn inter", ontleed: ["interdigitaal", [["inter", V], ["digit", S], ["aal", A]]], nieuw: ["interfalangeaal", "inter-", { "falang-": "Dit deel betekent kootje.", "-eaal": "Dit deel maakt er een bijvoeglijk naamwoord van." }], mix: "Intercellulair" },
  { id: "intra", vorm: "intra-", betekenis: "In of binnen", taal: "Latijn intra", ontleed: ["intraveneus", [["intra", V], ["ven", S], ["eus", A]]], nieuw: ["intramusculair", "intra-", { "muscul-": "Dit deel betekent spier.", "-air": "Dit deel maakt er een bijvoeglijk naamwoord van." }], mix: "Intracellulair" },
  { id: "sub", vorm: "sub-", betekenis: "Onder", taal: "Latijn sub", ontleed: ["subcutaan", [["sub", V], ["cut", S], ["aan", A]]], nieuw: ["sublinguaal", "sub-", { "lingu-": "Dit deel betekent tong.", "-aal": "Dit deel maakt er een bijvoeglijk naamwoord van." }], mix: "Subduraal", nietNaast: ["hypo"] },
  { id: "supra", vorm: "supra-", betekenis: "Boven", taal: "Latijn supra", ontleed: ["suprarenaal", [["supra", V], ["ren", S], ["aal", A]]], nieuw: ["suprapubisch", "supra-", { "pub-": "Dit deel verwijst naar het schaambeen.", "-isch": "Dit deel maakt er een bijvoeglijk naamwoord van." }], mix: "Supraorbitaal", nietNaast: ["hyper"] },
  { id: "peri", vorm: "peri-", betekenis: "Rondom", taal: "Grieks peri", ontleed: ["pericarditis", [["peri", V], ["card", S], ["itis", A]]], nieuw: ["periarticulair", "peri-", { "articul-": "Dit deel betekent gewricht.", "-air": "Dit deel maakt er een bijvoeglijk naamwoord van." }], mix: "Perianaal" },
  { id: "tachy", vorm: "tachy-", betekenis: "Snel", taal: "Grieks tachys", ontleed: ["tachycardie", [["tachy", V], ["card", S], ["ie", A]]], nieuw: ["tachyaritmie", "tachy-", { "a-": "Dit deel betekent zonder of niet.", "ritm-": "Dit deel betekent ritme." }], mix: "Tachypneu", nietNaast: ["hyper"] },
  { id: "brady", vorm: "brady-", betekenis: "Traag", taal: "Grieks bradys", ontleed: ["bradycardie", [["brady", V], ["card", S], ["ie", A]]], nieuw: ["bradykinesie", "brady-", { "kines-": "Dit deel betekent beweging.", "-ie": "Dit deel maakt er een zelfstandig naamwoord van." }], mix: "Bradypneu", nietNaast: ["hypo"] },
];
export const ACHTERVOEGSELS: Woorddeel[] = [
  { id: "itis", vorm: "-itis", betekenis: "Ontsteking", taal: "Grieks -itis", ontleed: ["neuritis", [["neur", S], ["itis", A]]], nieuw: ["osteomyelitis", "-itis", { "oste-": "Dit deel betekent bot.", "myel-": "Dit deel betekent hier merg." }], mix: "Tonsillitis" },
  { id: "oom", vorm: "-oom", betekenis: "Gezwel", taal: "Grieks -oma", ontleed: ["adenoom", [["aden", S], ["oom", A]]], nieuw: ["osteochondroom", "-oom", { "oste-": "Dit deel betekent bot.", "chondr-": "Dit deel betekent kraakbeen." }], mix: "Lipoom", nietNaast: ["megalie"] },
  { id: "ectomie", vorm: "-ectomie", betekenis: "Operatief verwijderen", taal: "Grieks ektome", ontleed: ["gastrectomie", [["gastr", S], ["ectomie", A]]], nieuw: ["cholecystectomie", "-ectomie", { "chole-": "Dit deel betekent gal.", "cyst-": "Dit deel betekent blaas." }], mix: "Appendectomie" },
  { id: "tomie", vorm: "-tomie", betekenis: "Insnijden of openen", taal: "Grieks tome", ontleed: ["laparotomie", [["lapar", S], ["o", K], ["tomie", A]]], nieuw: ["thoracotomie", "-tomie", { "thorac-": "Dit deel betekent borstkas.", "-o-": "De o verbindt alleen twee delen." }], mix: "Tracheotomie" },
  { id: "scopie", vorm: "-scopie", betekenis: "Bekijken met een kijkinstrument", taal: "Grieks skopein", ontleed: ["bronchoscopie", [["bronch", S], ["o", K], ["scopie", A]]], nieuw: ["colonoscopie", "-scopie", { "colon-": "Dit deel betekent dikke darm.", "-o-": "De o verbindt alleen twee delen." }], mix: "Laryngoscopie" },
  { id: "megalie", vorm: "-megalie", betekenis: "Vergroting", taal: "Grieks megas", ontleed: ["splenomegalie", [["splen", S], ["o", K], ["megalie", A]]], nieuw: ["hepatosplenomegalie", "-megalie", { "hepat-": "Dit deel betekent lever.", "splen-": "Dit deel betekent milt." }], mix: "Acromegalie", nietNaast: ["oom"] },
  { id: "algie", vorm: "-algie", betekenis: "Pijn", taal: "Grieks algos", ontleed: ["neuralgie", [["neur", S], ["algie", A]]], nieuw: ["fibromyalgie", "-algie", { "fibr-": "Dit deel betekent vezel of bindweefsel.", "my-": "Dit deel betekent spier." }], mix: "Artralgie" },
  { id: "emie", vorm: "-emie", betekenis: "In het bloed", taal: "Grieks haima", ontleed: ["bacteriëmie", [["bacteri", S], ["emie", A]]], nieuw: ["hyponatriëmie", "-emie", { "hypo-": "Dit deel betekent te weinig.", "natri-": "Dit deel betekent natrium." }], mix: "Uremie" },
];

/** Zes vakken: het goede, de gegeven buren en opvulling; vaste volgorde van de lijst. */
function betekenisVakken(lijst: Woorddeel[], nodig: Woorddeel[]) {
  const weg = new Set(nodig.flatMap((d) => d.nietNaast ?? []));
  const rest = lijst.filter((d) => !nodig.includes(d) && !weg.has(d.id)).slice(0, 6 - nodig.length);
  return lijst.filter((d) => nodig.includes(d) || rest.includes(d)).map((d) => ({ id: d.id, label: d.betekenis }));
}
const uitleg = (d: Woorddeel) => `Het deel ${d.vorm} (${d.taal}) staat voor: ${d.betekenis.toLowerCase()}.`;

function vragen(lijst: Woorddeel[]): Question[] {
  return lijst.flatMap((d, i) => {
    const [term, delen] = d.ontleed;
    const [nieuw, beslist, andere] = d.nieuw;
    const mag = lijst.filter((x) => x !== d && !d.nietNaast?.includes(x.id) && !x.nietNaast?.includes(d.id));
    const start = i % mag.length;
    const buren = [mag[start], mag[(start + 2) % mag.length]];
    const eigen = d.vorm.replaceAll("-", "");
    const kaart = (x: Woorddeel, woord: string): Kaart => [woord, x.id, `"${woord}": het deel ${x.vorm} betekent ${x.betekenis.toLowerCase()}.`];
    return [
      sorteer(d.id, "ontleden", {
        stem: `De term "${term}" is in delen geknipt.`, prompt: "Leg elk deel in het vak van zijn soort. Er kan een vak leeg blijven.", bins: SOORTEN,
        kaarten: delen.map(([deel, soort]): Kaart => [deel, soort, `"${deel}" is hier een ${SOORTEN.find((s) => s.id === soort)!.label.toLowerCase()}: het ${KENMERK[soort]}.`]),
        kies: { prompt: `Wat betekent het deel "${eigen}"?`, goed: d.betekenis, fout: [...buren, mag[(start + 4) % mag.length]].map((x) => [x.betekenis, `Daarvoor gebruik je ${x.vorm}.`]) },
        explanation: `${uitleg(d)} Zoek bij een lange term eerst het achtervoegsel en werk dan naar voren.`,
      }),
      sorteer(d.id, "onbekende-kaart", {
        stem: `Je komt de term "${nieuw}" tegen.`, prompt: "Leg de term in het vak met de betekenis die erin voorkomt.", kaarten: [kaart(d, nieuw)], bins: betekenisVakken(lijst, [d]), proeve: true, niveau: 1,
        kies: { prompt: "Welk woorddeel geeft de doorslag voor dit vak?", goed: beslist, fout: Object.entries(andere) }, explanation: uitleg(d),
      }),
      sorteer(d.id, "gemengd", {
        stem: "Drie termen, elk met een ander woorddeel.", prompt: "Leg elke term in het vak met de betekenis die erin voorkomt. Er blijven vakken leeg.", niveau: 3,
        kaarten: [kaart(d, d.mix), ...buren.map((x) => kaart(x, x.mix))], bins: betekenisVakken(lijst, [d, ...buren]), explanation: uitleg(d),
      }),
    ];
  });
}

export const stamVragen: Question[] = [
  ...vragen(STAMMEN),
  wijsAan("cost", {
    beeld: "borstkas.voor", stem: "Bij een costotomie wordt een bepaald type bot doorgesneden.", prompt: "Wijs een gemarkeerd bot van dat type aan.", goed: "rib.5.R",
    fout: { sternum: "Dit bot heet in het Latijn sternum. De stam zou dan stern- zijn.", T12: "Dit is een wervel. De stam zou dan vertebr- zijn." },
    explanation: "Costa is Latijn voor rib en -tomie betekent insnijden of openen.",
  }),
];
export const voorvoegselVragen: Question[] = [
  ...vragen(VOORVOEGSELS),
  wijsAan("supra", {
    beeld: "knieen.voor", stem: "Een arts beschrijft een zwelling als suprapatellair, aan de rechterkant van de persoon.", prompt: "Wijs het gemarkeerde bot aan de kant van de zwelling aan, gezien vanaf de knieschijf.", goed: "femur.R", niveau: 3,
    fout: { "tibia.R": "Dit bot ligt onder de knieschijf. Dat zou infrapatellair heten.", "femur.L": "De richting klopt, maar dit is de linkerkant. Bij een vooraanzicht staat rechts van de persoon links in beeld.", "tibia.L": "Dit bot ligt onder de knieschijf en aan de linkerkant." },
    explanation: "Supra- betekent boven, dus de zwelling zit boven de knieschijf, aan de kant van het dijbeen.",
  }),
];
export const achtervoegselVragen: Question[] = vragen(ACHTERVOEGSELS);
