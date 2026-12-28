import organen from "../data/media/organen.json";
import skelet from "../data/media/skelet.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { Media, ModeId, Question, Source, StepResponse, TaskResponse } from "../types";

/** Testinhoud: per spelvorm één speelbare opdracht om de werking te controleren. Hoort niet bij de leerstof. */
export interface Fixture {
  question: Question;
  /** Goede antwoorden; meer dan één waar gelijkwaardige oplossingen bestaan. */
  valid: TaskResponse[];
  /** Foute antwoorden met de stap waar de eerste fout zit. */
  invalid: { response: TaskResponse; stepId: string }[];
}

export const fixtureSources: Source[] = [BODYPARTS_SOURCE, { id: "testinhoud", title: "Fictieve testinhoud voor het Spelvormenlab" }];

const VIEWS = ["skelet.voor", "skelet.achter", "voet.boven.L", "buik.diep", "buik.achter"];
export const fixtureMedia: Media[] = unpackMedia(([...skelet, ...organen] as unknown as PackedMedia[]).filter((m) => VIEWS.includes(m.id)));

const choice = (optionId: string): StepResponse => ({ kind: "choice", optionId });
const multi = (...optionIds: string[]): StepResponse => ({ kind: "multi", optionIds });
const spot = (regionId: string): StepResponse => ({ kind: "hotspot", regionId });
const num = (raw: string, unit: string): StepResponse => ({ kind: "number", raw, unit });
const order = (...ids: string[]): StepResponse => ({ kind: "order", order: ids });
const bins = (map: Record<string, string>): StepResponse => ({ kind: "classify", bins: map });
const graph = (...edges: [string, string][]): StepResponse => ({ kind: "graph", edges });
const predict = (values: Record<string, "up" | "down" | "same">): StepResponse => ({ kind: "predict", values });
const curve = (from: number, to = from): StepResponse => ({ kind: "curve", from, to });

type Core = Pick<Question, "stem" | "steps" | "explanation"> & Partial<Question>;
const make = (modeId: ModeId, buildingId: string, q: Core, valid: TaskResponse[], wrong: Fixture["invalid"], suffix = ""): Fixture => ({
  question: {
    id: `test.${modeId}${suffix}`, version: 1, buildingId, targetId: `test.${modeId}`, modeId, difficulty: 2, examReady: false,
    textOnly: !q.mediaId && !q.steps.some((s) => s.kind === "hotspot"), sourceIds: ["testinhoud"], reviewStatus: "draft",
    limitation: "Testinhoud voor het Spelvormenlab. Telt niet mee voor je voortgang.", ...q,
  },
  valid, invalid: wrong,
});

/** Uit een goed antwoord één stap vervangen. */
const swap = (base: TaskResponse, stepId: string, r: StepResponse) => ({ stepId, response: { ...base, [stepId]: r } });

// --- 01 Atlas ----------------------------------------------------------------
const atlas: TaskResponse = { voor: spot("tibia.L"), achter: spot("tibia.L") };
const naming: TaskResponse = { naam: { kind: "text", text: "Hielbeen" } };

// --- 03 Regelkamer -------------------------------------------------------------
// Volledig doorgerekend: hartminuutvolume = hartfrequentie × slagvolume, met slagvolume vast op 70 mL.
// De frequentie loopt lineair van 60 naar 90 per minuut tussen t = 10 en t = 40 s.
export const regelkamerModel = (t: number) => {
  const rate = t <= 10 ? 60 : t >= 40 ? 90 : 60 + (t - 10);
  return { rate, output: (rate * 70) / 1000 };
};
const seconds = Array.from({ length: 61 }, (_, t) => t);
const regel: TaskResponse = { voorspel: predict({ a: "up", b: "same" }), moment: curve(25), conclusie: choice("b") };

// --- 04 Procesbouwer -------------------------------------------------------------
const proces: TaskResponse = { bouw: order("a", "b", "c", "d", "e", "f"), blokkade: predict({ x: "up", y: "down", z: "down" }) };

// --- 06 Grafiek: ademhaling met een periode van 4 s ---------------------------------
const breath: [number, number][] = Array.from({ length: 141 }, (_, i) => {
  const t = i / 10;
  return [t, Number((2.65 - 0.25 * Math.cos(((t - 2) * Math.PI) / 2)).toFixed(4))];
});
const adem: TaskResponse = { cyclus: curve(2, 6), frequentie: num("15", "per minuut"), teug: num("0,5", "L") };

const reken: TaskResponse = { kies: multi("dosis", "conc"), volume: num("40", "L"), duiding: choice("a") };
const taal: TaskResponse = { sorteer: bins({ a: "voor", b: "achter", c: "stam", d: "voor", e: "achter", f: "stam" }), kenmerk: choice("b") };
const embryo: TaskResponse = { lijn: order("a", "b", "c", "d", "e"), moment: multi("a", "b", "c") };
const lab: TaskResponse = { markeer: multi("hb", "mcv", "ferritine"), duiding: choice("c"), mist: choice("a") };
const gesprek: TaskResponse = { opening: choice("a"), vervolg: choice("b"), afronding: choice("a") };
const diagnose: TaskResponse = {
  eerst: order("a", "b", "c"), bewijs: bins({ p: "voor", q: "voor", r: "tegen" }), verzoek: choice("b"), daarna: order("a", "c", "b"),
};
const medicatie: TaskResponse = { koppel: graph(["m1", "r1"], ["r1", "e1"], ["m2", "r2"], ["r2", "e2"]), lijst: multi("propranolol", "salbutamol"), vervolg: choice("c") };
const spoed: TaskResponse = { eerst: order("hulp", "lucht", "adem", "circ"), info: multi("a", "c"), later: choice("b") };
const plan: TaskResponse = { doel: choice("a"), opties: multi("oefen", "brace"), wens: choice("b"), evaluatie: choice("c") };
const studie: TaskResponse = { delen: bins({ a: "p", b: "v", c: "u", d: "o" }), vertekening: choice("b"), conclusie: choice("c") };
const dilemma: TaskResponse = { bord: bins({ a: "wie", b: "feit", c: "waarde", d: "mist", e: "wie", f: "waarde" }), afweging: choice("a"), tegen: choice("b") };
const overdracht: TaskResponse = { kaarten: bins({ a: "s", b: "a", c: "b", d: "r", e: "niet", f: "s" }), vraag: choice("b") };

export const fixtures: Fixture[] = [
  make("01", "skelet", {
    stem: "Wijs het linkerscheenbeen aan, eerst van voren en daarna van achteren.",
    steps: [
      { id: "voor", kind: "hotspot", mediaId: "skelet.voor", accepted: ["tibia.L"], prompt: "Wijs het linkerscheenbeen aan in het vooraanzicht.", errors: { "tibia.R": "Dit is het scheenbeen aan de andere kant. In een vooraanzicht staat de linkerkant van de persoon rechts in beeld.", "fibula.L": "Dit is het kuitbeen, het dunne bot aan de buitenkant.", "*": "Zoek het dikke, dragende bot van het onderbeen." } },
      { id: "achter", kind: "hotspot", mediaId: "skelet.achter", accepted: ["tibia.L"], prompt: "Wijs hetzelfde bot aan in het achteraanzicht.", errors: { "tibia.R": "In een achteraanzicht staat de linkerkant van de persoon ook links in beeld.", "*": "Het scheenbeen ligt aan de binnenkant van het onderbeen." } },
    ],
    explanation: "Het scheenbeen (tibia) is het dikke bot aan de binnenkant van het onderbeen. Het kuitbeen ligt aan de buitenkant.",
    sourceIds: ["bodyparts3d"], hint: "Bepaal eerst welke kant van het beeld links van de persoon is.",
  }, [atlas], [swap(atlas, "voor", spot("tibia.R")), swap(atlas, "achter", spot("fibula.L"))]),

  make("01", "skelet", {
    stem: "Benoem het gemarkeerde bot van de voet.", mediaId: "voet.boven.L", highlight: ["calcaneus.L"],
    steps: [{ id: "naam", kind: "text", prompt: "Typ de Nederlandse of Latijnse naam.", accepted: ["hielbeen", "calcaneus", "os calcis"], placeholder: "Naam van het bot", errors: { "*": "Dit bot vormt de hiel en steekt naar achteren uit." } }],
    explanation: "Het hielbeen (calcaneus) is het grootste voetwortelbeen en vormt de hiel.", sourceIds: ["bodyparts3d"],
  }, [naming, { naam: { kind: "text", text: "  CALCANEUS " } }], [swap(naming, "naam", { kind: "text", text: "sprongbeen" })], ".naam"),

  make("02", "bewegen", {
    stem: "Leg de keten van hersenschors tot buiging van de elleboog.",
    steps: [
      { id: "keten", kind: "graph", directed: true, prompt: "Verbind het vertrekpunt stap voor stap met het effect.", nodes: [
        { id: "s", label: "Motorische schors", column: 0 }, { id: "rm", label: "Voorhoorn van het ruggenmerg", column: 1 },
        { id: "nr", label: "N. radialis", column: 2 }, { id: "nm", label: "N. musculocutaneus", column: 2 },
        { id: "bb", label: "M. biceps brachii", column: 3 }, { id: "br", label: "M. brachialis", column: 3 }, { id: "tb", label: "M. triceps brachii", column: 3 },
        { id: "eb", label: "Buiging", column: 4 }, { id: "es", label: "Strekking", column: 4 },
      ], accepted: [[["s", "rm"], ["rm", "nm"], ["nm", "bb"], ["bb", "eb"]], [["s", "rm"], ["rm", "nm"], ["nm", "br"], ["br", "eb"]], [["s", "rm"], ["rm", "nm"], ["nm", "bb"], ["bb", "eb"], ["nm", "br"], ["br", "eb"]]],
        errors: { "rm>nr": "De n. radialis bedient de strekkers van de bovenarm.", "*": "Volg het signaal van schors naar ruggenmerg, zenuw, spier en beweging." } },
      { id: "uitval", kind: "predict", prompt: "De n. musculocutaneus valt uit. Wat gebeurt er met de kracht in de elleboog?", variables: [{ id: "a", label: "Kracht bij buigen" }, { id: "b", label: "Kracht bij strekken" }], accepted: { a: ["down"], b: ["same"] }, errors: { a: "De biceps en brachialis verliezen hun aansturing.", b: "De triceps wordt door de n. radialis aangestuurd en blijft werken." } },
    ],
    explanation: "De n. musculocutaneus bedient de m. biceps brachii en de m. brachialis. Bij uitval verzwakt het buigen; het strekken door de m. triceps loopt via de n. radialis.",
  }, [
    { keten: graph(["s", "rm"], ["rm", "nm"], ["nm", "bb"], ["bb", "eb"]), uitval: predict({ a: "down", b: "same" }) },
    { keten: graph(["br", "eb"], ["nm", "br"], ["rm", "nm"], ["s", "rm"]), uitval: predict({ a: "down", b: "same" }) },
  ], [
    { stepId: "keten", response: { keten: graph(["s", "rm"], ["rm", "nr"], ["nr", "tb"], ["tb", "es"]), uitval: predict({ a: "down", b: "same" }) } },
    { stepId: "keten", response: { keten: graph(["s", "rm"], ["rm", "nm"], ["nm", "bb"]), uitval: predict({ a: "down", b: "same" }) } },
  ]),

  make("03", "fysio", {
    stem: "De hartfrequentie stijgt van 60 naar 90 slagen per minuut. Voorspel wat er met het hartminuutvolume gebeurt.",
    context: "Bediening: hartfrequentie van 60 naar 90 per minuut, gelijkmatig tussen 10 en 40 seconden.\nVast gehouden: slagvolume 70 mL.\nModel: hartminuutvolume = hartfrequentie × slagvolume. Dit rekenmodel laat andere aanpassingen van het lichaam bewust weg.",
    table: { title: "Uitgangswaarden bij t = 0", columns: ["Grootheid", "Waarde"], rows: [{ id: "hf", cells: ["Hartfrequentie", "60 per minuut"] }, { id: "sv", cells: ["Slagvolume", "70 mL"] }, { id: "hmv", cells: ["Hartminuutvolume", "4,2 L/min"] }] },
    figures: [{
      id: "hmv", title: "Hartminuutvolume in de tijd", x: { label: "Tijd", unit: "s", min: 0, max: 60, ticks: [0, 10, 20, 30, 40, 50, 60] }, y: { label: "Hartminuutvolume", unit: "L/min", min: 3, max: 7, ticks: [3, 4, 5, 6, 7] },
      series: [
        { id: "ref", label: "Zonder verandering", dashed: true, after: "voorspel", points: [[0, 4.2], [60, 4.2]] },
        { id: "uit", label: "Scenario", after: "voorspel", points: seconds.map((t) => [t, regelkamerModel(t).output]) },
      ],
    }],
    steps: [
      { id: "voorspel", kind: "predict", prompt: "Wat gebeurt er tussen 0 en 60 seconden?", variables: [{ id: "a", label: "Hartminuutvolume" }, { id: "b", label: "Slagvolume" }], accepted: { a: ["up"], b: ["same"] }, errors: { a: "Bij een vast slagvolume pompt het hart per minuut meer als het vaker slaat.", b: "Het slagvolume is in dit scenario vastgezet." }, reveal: "Het scenario speelt nu af. Het hartminuutvolume loopt van 4,2 naar 6,3 L/min." },
      { id: "moment", kind: "curve", figureId: "hmv", mode: "point", target: [25, 25], tolerance: 1, prompt: "Zet het meetpunt op het tijdstip waarop het hartminuutvolume 5,25 L/min is.", errors: { "te-vroeg": "Op dit tijdstip is het hartminuutvolume nog lager dan 5,25 L/min.", "te-laat": "Op dit tijdstip is het hartminuutvolume al hoger dan 5,25 L/min." } },
      { id: "conclusie", kind: "choice", prompt: "Welke uitspraak past bij dit scenario?", options: [{ id: "a", label: "Het hartminuutvolume stijgt doordat het slagvolume toeneemt." }, { id: "b", label: "Het hartminuutvolume stijgt evenredig met de hartfrequentie." }, { id: "c", label: "Het hartminuutvolume stijgt sneller dan de hartfrequentie." }], accepted: ["b"], errors: { a: "Het slagvolume bleef 70 mL.", c: "Beide nemen met de helft toe." } },
    ],
    explanation: "Hartminuutvolume = hartfrequentie × slagvolume. Constant bleef het slagvolume van 70 mL: 60 × 0,070 = 4,2 L/min en 90 × 0,070 = 6,3 L/min. Bij 75 slagen per minuut, op 25 seconden, is het 5,25 L/min.",
    hint: "Schrijf eerst de formule op en kijk welke grootheid vaststaat.",
  }, [regel, { ...regel, moment: curve(25.5) }], [swap(regel, "voorspel", predict({ a: "same", b: "same" })), swap(regel, "moment", curve(32)), swap(regel, "conclusie", choice("a"))]),

  make("04", "nier", {
    stem: "De nierdoorbloeding daalt. Bouw het renine-angiotensine-aldosteronsysteem op.",
    steps: [
      { id: "bouw", kind: "order", prompt: "Leg de stappen op volgorde. Twee stappen lopen gelijktijdig.", items: [
        { id: "a", label: "De nier geeft renine af" }, { id: "b", label: "Angiotensinogeen wordt angiotensine I" }, { id: "c", label: "ACE maakt angiotensine II" },
        { id: "d", label: "Bloedvaten vernauwen" }, { id: "e", label: "De bijnier geeft aldosteron af" }, { id: "f", label: "De bloeddruk stijgt" }, { id: "g", label: "ACE breekt renine af" },
      ], required: ["a", "b", "c", "d", "e", "f"], before: [["a", "b"], ["b", "c"], ["c", "d"], ["c", "e"], ["d", "f"], ["e", "f"]], errors: { g: "ACE zet angiotensine I om. Het breekt geen renine af.", "b>c": "Angiotensine II ontstaat uit angiotensine I." } },
      { id: "blokkade", kind: "predict", prompt: "Een ACE-remmer blokkeert de omzetting door ACE. Voorspel wat er verandert.", variables: [{ id: "x", label: "Angiotensine I" }, { id: "y", label: "Angiotensine II" }, { id: "z", label: "Aldosteron" }], accepted: { x: ["up"], y: ["down"], z: ["down"] }, errors: { x: "Vóór de blokkade hoopt de voorloper zich op.", y: "Zonder ACE ontstaat er minder angiotensine II.", z: "Angiotensine II zet de bijnier aan tot afgifte van aldosteron." } },
    ],
    explanation: "Renine maakt angiotensine I, ACE maakt daarvan angiotensine II. Dat vernauwt vaten en stimuleert aldosteron: twee takken die naast elkaar lopen en samen de bloeddruk verhogen.",
  }, [proces, { ...proces, bouw: order("a", "b", "c", "e", "d", "f") }], [swap(proces, "bouw", order("a", "c", "b", "d", "e", "f")), swap(proces, "bouw", order("a", "b", "c", "d", "f")), swap(proces, "blokkade", predict({ x: "down", y: "down", z: "down" }))]),

  make("05", "organen", {
    stem: "Vergelijk de ligging van de nieren op twee beelden.",
    steps: [
      { id: "markeer", kind: "hotspot", mediaId: "buik.diep", accepted: ["o.ren.L", "o.ren.R"], prompt: "Markeer één van de nieren.", errors: { "o.lien": "Dit is de milt, die links boven de nier ligt.", "*": "Zoek de boonvormige organen naast de wervelkolom." } },
      { id: "tweede", kind: "hotspot", mediaId: "buik.achter", accepted: ["o.ren.R"], prompt: "Markeer in het achteraanzicht de rechternier.", errors: { "o.ren.L": "In een achteraanzicht staat de rechterkant van de persoon rechts in beeld.", "*": "Zoek naast de wervelkolom, onder de onderste ribben." } },
      { id: "duiding", kind: "choice", prompt: "Waarom ligt de rechternier meestal iets lager dan de linker?", options: [{ id: "a", label: "De lever neemt rechts boven de nier ruimte in" }, { id: "b", label: "De milt trekt de rechternier omlaag" }, { id: "c", label: "De rechternier heeft een langere urineleider" }], accepted: ["a"], errors: { b: "De milt ligt links.", c: "De lengte van de urineleider volgt uit de ligging, niet andersom." } },
    ],
    explanation: "De lever ligt rechtsboven in de buik en neemt daar ruimte in. De rechternier ligt daardoor meestal iets lager.", sourceIds: ["bodyparts3d", "testinhoud"],
  }, [
    { markeer: spot("o.ren.L"), tweede: spot("o.ren.R"), duiding: choice("a") },
    { markeer: spot("o.ren.R"), tweede: spot("o.ren.R"), duiding: choice("a") },
  ], [
    { stepId: "markeer", response: { markeer: spot("o.lien"), tweede: spot("o.ren.R"), duiding: choice("a") } },
    { stepId: "tweede", response: { markeer: spot("o.ren.L"), tweede: spot("o.ren.L"), duiding: choice("a") } },
  ]),

  make("06", "long", {
    stem: "Meet de ademhaling op dit longvolumesignaal.",
    context: "Fictieve registratie van rustige ademhaling. Een stijgende lijn betekent inademen.",
    figures: [{ id: "adem", title: "Longvolume in de tijd", x: { label: "Tijd", unit: "s", min: 0, max: 14, ticks: [0, 2, 4, 6, 8, 10, 12, 14] }, y: { label: "Longvolume", unit: "L", min: 2, max: 3.2, ticks: [2, 2.4, 2.8, 3.2] }, series: [{ id: "v", label: "Longvolume", points: breath }] }],
    steps: [
      { id: "cyclus", kind: "curve", figureId: "adem", mode: "range", target: [2, 6], tolerance: 0.2, prompt: "Begrens de eerste volledige ademcyclus, van begin inademing tot begin van de volgende inademing.", errors: { begin: "Een inademing begint in een dal van het signaal.", eind: "De cyclus eindigt in het volgende dal, niet op de top." } },
      { id: "frequentie", kind: "number", value: 15, tolerance: 0.5, unit: "per minuut", altUnits: [{ unit: "Hz", factor: 60 }], rounding: "op een geheel getal, bij Hz op twee decimalen", prompt: "Bereken de ademfrequentie.", errors: { eenheid: "Kies per minuut of Hz." } },
      { id: "teug", kind: "number", value: 0.5, tolerance: 0.05, unit: "L", altUnits: [{ unit: "mL", factor: 0.001 }], rounding: "op één decimaal in liter", prompt: "Lees het ademteugvolume af." },
    ],
    explanation: "Eén cyclus duurt van dal tot dal: 6 − 2 = 4 seconden. De frequentie is 60 ÷ 4 = 15 per minuut. Het volume loopt van 2,4 naar 2,9 L, een teug van 0,5 L.",
  }, [adem, { ...adem, frequentie: num("0,25", "Hz"), teug: num("500", "mL") }], [swap(adem, "cyclus", curve(2, 4)), swap(adem, "frequentie", num("4", "per minuut")), swap(adem, "teug", num("500", "L"))]),

  make("07", "farma", {
    stem: "Bereken het schijnbaar verdelingsvolume.",
    context: "Fictief middel, in één keer in de bloedbaan gegeven. De beginconcentratie is teruggerekend naar het moment van toedienen.",
    table: { title: "Gegevens", columns: ["Grootheid", "Waarde"], rows: [{ id: "dosis", cells: ["Dosis", "500 mg"] }, { id: "conc", cells: ["Beginconcentratie in plasma", "12,5 mg/L"] }, { id: "gewicht", cells: ["Lichaamsgewicht", "80 kg"] }, { id: "half", cells: ["Halfwaardetijd", "6 uur"] }], note: "Niet alle gegevens zijn nodig." },
    steps: [
      { id: "kies", kind: "multi", min: 2, max: 2, prompt: "Markeer de twee gegevens die je nodig hebt.", options: [{ id: "dosis", label: "Dosis" }, { id: "conc", label: "Beginconcentratie in plasma" }, { id: "gewicht", label: "Lichaamsgewicht" }, { id: "half", label: "Halfwaardetijd" }], accepted: [["dosis", "conc"]], errors: { gewicht: "Het gewicht is alleen nodig als je per kilogram rekent.", half: "De halfwaardetijd zegt iets over de snelheid van verdwijnen." } },
      { id: "volume", kind: "number", value: 40, tolerance: 0.5, unit: "L", altUnits: [{ unit: "mL", factor: 0.001 }], rounding: "op een geheel aantal liter", prompt: "Bouw de formule en vul de uitkomst in met eenheid.", errors: { waarde: "Deel de dosis door de beginconcentratie, niet andersom." } },
      { id: "duiding", kind: "choice", prompt: "Het verdelingsvolume is groter dan het plasmavolume van ongeveer 3 liter. Wat betekent dat?", options: [{ id: "a", label: "Een groot deel van het middel zit buiten het plasma" }, { id: "b", label: "Het plasma is toegenomen tot 40 liter" }, { id: "c", label: "Het middel wordt snel uitgescheiden" }], accepted: ["a"] },
    ],
    explanation: "Verdelingsvolume = dosis ÷ beginconcentratie = 500 ÷ 12,5 = 40 L. Het is een rekenmaat, geen echte ruimte in het lichaam.",
  }, [reken, { ...reken, volume: num("40.000", "L") }, { ...reken, volume: num("40000", "mL") }], [swap(reken, "kies", multi("dosis", "gewicht")), swap(reken, "volume", num("0,025", "L")), swap(reken, "volume", num("40", "mL"))]),

  make("08", "taal", {
    stem: "Ontleed medische termen in hun bouwstenen.",
    steps: [
      { id: "sorteer", kind: "classify", prompt: "Leg elke bouwsteen in het juiste vak.", items: [{ id: "a", label: "hyper-" }, { id: "b", label: "-itis" }, { id: "c", label: "nefr-" }, { id: "d", label: "hypo-" }, { id: "e", label: "-ectomie" }, { id: "f", label: "cardi-" }], bins: [{ id: "voor", label: "Voorvoegsel" }, { id: "stam", label: "Woordstam" }, { id: "achter", label: "Achtervoegsel" }], accepted: { a: ["voor"], b: ["achter"], c: ["stam"], d: ["voor"], e: ["achter"], f: ["stam"] }, errors: { c: "Nefr- betekent nier en draagt de betekenis van het woord.", "*": "Kijk of het deel een plaats, een orgaan of een aandoening of handeling aangeeft." } },
      { id: "kenmerk", kind: "choice", prompt: "Welk kenmerk geeft bij nefr- de doorslag?", options: [{ id: "a", label: "Het staat altijd vooraan" }, { id: "b", label: "Het noemt het orgaan" }, { id: "c", label: "Het zegt of iets te veel of te weinig is" }], accepted: ["b"] },
    ],
    explanation: "De woordstam noemt meestal het orgaan (nefr-, nier), het voorvoegsel geeft plaats of mate aan (hypo-, te weinig) en het achtervoegsel de aandoening of handeling (-ectomie, verwijdering).",
  }, [taal], [swap(taal, "sorteer", bins({ a: "voor", b: "achter", c: "voor", d: "voor", e: "achter", f: "stam" })), swap(taal, "kenmerk", choice("a"))]),

  make("09", "emb", {
    stem: "Zet de eerste weken van de ontwikkeling op de tijdlijn.",
    steps: [
      { id: "lijn", kind: "order", prompt: "Leg de gebeurtenissen van vroeg naar laat.", items: [{ id: "a", label: "Bevruchting" }, { id: "b", label: "Klievingsdelingen" }, { id: "c", label: "Begin van de innesteling" }, { id: "d", label: "Gastrulatie" }, { id: "e", label: "Sluiten van de neurale buis" }], required: ["a", "b", "c", "d", "e"], before: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]], errors: { "c>d": "De drie kiembladen ontstaan pas in de derde week, na de innesteling.", "d>e": "De neurale buis ontstaat uit een van de kiembladen." } },
      { id: "moment", kind: "multi", prompt: "Welke gebeurtenissen zijn tien dagen na de bevruchting al begonnen?", options: [{ id: "a", label: "Bevruchting" }, { id: "b", label: "Klievingsdelingen" }, { id: "c", label: "Innesteling" }, { id: "d", label: "Gastrulatie" }, { id: "e", label: "Sluiten van de neurale buis" }], accepted: [["a", "b", "c"]], errors: { d: "Gastrulatie begint in de derde week.", "mist:c": "De innesteling begint ongeveer een week na de bevruchting." } },
    ],
    explanation: "Klieving vindt plaats in de eerste week, de innesteling begint rond dag 6 tot 7, gastrulatie volgt in week 3 en de neurale buis sluit in week 4.",
  }, [embryo], [swap(embryo, "lijn", order("a", "b", "d", "c", "e")), swap(embryo, "moment", multi("a", "b"))]),

  make("10", "lab", {
    stem: "Beoordeel de uitslagen van een fictieve man van 58 jaar met moeheid.",
    table: { title: "Bloedafname vandaag, 09.10 uur", columns: ["Bepaling", "Uitslag", "Referentie in deze casus"], rows: [
      { id: "hb", cells: ["Hemoglobine", "6,8 mmol/L", "8,5 - 11,0"] }, { id: "mcv", cells: ["MCV", "72 fL", "80 - 100"] }, { id: "ferritine", cells: ["Ferritine", "6 µg/L", "30 - 300"] },
      { id: "natrium", cells: ["Natrium", "140 mmol/L", "135 - 145"] }, { id: "leuko", cells: ["Leukocyten", "7,1 × 10⁹/L", "4,0 - 10,0"] } ] },
    figures: [{ id: "trend", title: "Hemoglobine in het afgelopen jaar", x: { label: "Tijd ten opzichte van nu", unit: "maanden", min: -12, max: 0, ticks: [-12, -9, -6, -3, 0] }, y: { label: "Hemoglobine", unit: "mmol/L", min: 6, max: 10, ticks: [6, 7, 8, 9, 10] }, series: [{ id: "hb", label: "Hemoglobine", after: "markeer", points: [[-12, 9.1], [-6, 8.2], [0, 6.8]] }, { id: "grens", label: "Ondergrens in deze casus", dashed: true, after: "markeer", points: [[-12, 8.5], [0, 8.5]] }] }],
    steps: [
      { id: "markeer", kind: "multi", prompt: "Markeer in de tabel alle afwijkende uitslagen.", options: [{ id: "hb", label: "Hemoglobine" }, { id: "mcv", label: "MCV" }, { id: "ferritine", label: "Ferritine" }, { id: "natrium", label: "Natrium" }, { id: "leuko", label: "Leukocyten" }], accepted: [["hb", "mcv", "ferritine"]], errors: { "mist:mcv": "Het MCV ligt onder de referentie: de rode bloedcellen zijn klein.", "mist:ferritine": "Het ferritine ligt ver onder de referentie.", "*": "Vergelijk elke uitslag met de referentie ernaast." }, reveal: "Eerdere metingen zijn nu zichtbaar in de grafiek." },
      { id: "duiding", kind: "choice", prompt: "Welke interpretatie past het best?", options: [{ id: "a", label: "Normocytaire anemie door acuut bloedverlies" }, { id: "b", label: "Macrocytaire anemie door vitamine B12-tekort" }, { id: "c", label: "Microcytaire anemie door ijzertekort" }], accepted: ["c"], errors: { a: "Het MCV is verlaagd en het hemoglobine daalt al een jaar.", b: "Bij macrocytaire anemie is het MCV verhoogd." } },
      { id: "mist", kind: "choice", prompt: "Welke informatie ontbreekt vooral voor de volgende stap?", options: [{ id: "a", label: "De oorzaak van het ijzertekort, zoals bloedverlies uit de darm" }, { id: "b", label: "De bloedgroep van zijn ouders" }, { id: "c", label: "Een tweede natriumbepaling" }], accepted: ["a"], critical: true },
    ],
    explanation: "Een laag hemoglobine met een laag MCV en een laag ferritine past bij ijzergebreksanemie. Daarna volgt de vraag waar het ijzer blijft.",
  }, [lab, { ...lab, markeer: multi("ferritine", "hb", "mcv") }], [swap(lab, "markeer", multi("hb", "ferritine")), swap(lab, "duiding", choice("b")), swap(lab, "mist", choice("c"))]),

  make("11", "gesprek", {
    stem: "Voer het begin van dit gesprek. Verhelder eerst wat er speelt.",
    context: "Fictieve patiënt, 46 jaar. Ze gaat zitten en kijkt naar haar handen. “Ik slaap al weken slecht en nu heb ik ook nog hoofdpijn.”",
    steps: [
      { id: "opening", kind: "choice", prompt: "Kies je eerste reactie.", options: [{ id: "a", label: "Vertel eens, wat is er de afgelopen weken gebeurd?", detail: "Mijn moeder is ziek geworden. Ik ben elke avond bij haar." }, { id: "b", label: "Dat klinkt zwaar. Kunt u me er meer over vertellen?", detail: "Ja, het is veel. Mijn moeder is ziek en ik doe bijna alles alleen." }, { id: "c", label: "U heeft vast spanningshoofdpijn. Neem maar paracetamol.", detail: "O. Nou, dat heb ik al geprobeerd." }, { id: "d", label: "Drinkt u koffie voor het slapengaan?", detail: "Nee, eigenlijk niet." }], accepted: ["a", "b"], errors: { c: "Je geeft al een oordeel voordat je weet wat er speelt.", d: "Een gesloten vraag levert hier weinig op. Begin open." } },
      { id: "vervolg", kind: "choice", prompt: "Ze valt even stil. Wat doe je?", options: [{ id: "a", label: "Snel de volgende vraag van je lijst stellen", detail: "Ze antwoordt kort en kijkt weer naar haar handen." }, { id: "b", label: "Even stil blijven en dan het gevoel benoemen", detail: "Ik ben gewoon bang dat ik het niet volhoud." }, { id: "c", label: "Zeggen dat het vanzelf overgaat", detail: "Dat hoop ik dan maar." }], accepted: ["b"], errors: { a: "Je mist de zorg die ze net liet zien.", c: "Geruststellen zonder te weten waarvoor sluit het gesprek af." } },
      { id: "afronding", kind: "choice", prompt: "Vat samen en laat ruimte voor correctie.", options: [{ id: "a", label: "U zorgt voor uw moeder, slaapt slecht en bent bang dat u het niet volhoudt. Klopt dat zo?", detail: "Ja, precies. En ik wil weten of die hoofdpijn kwaad kan." }, { id: "b", label: "Dus u heeft hoofdpijn door de slechte slaap. Dan gaan we daar wat aan doen.", detail: "Eh, ja, dat zal wel." }], accepted: ["a"], errors: { b: "De samenvatting laat haar grootste zorg weg en vraagt niet of het klopt." } },
    ],
    explanation: "Open beginnen, een stilte laten vallen en samenvatten met een controlevraag geeft ruimte voor de hulpvraag. Pas bij de samenvatting kwam haar vraag over de hoofdpijn op tafel.",
  }, [gesprek, { ...gesprek, opening: choice("b") }], [swap(gesprek, "opening", choice("c")), swap(gesprek, "afronding", choice("b"))]),

  make("12", "reden", {
    stem: "Weeg drie verklaringen voor deze buikpijn en stel je rangorde bij.",
    context: "Fictieve man van 22 jaar. Sinds gisteren buikpijn, begonnen rond de navel en nu rechtsonder. Misselijk, temperatuur 38,1 °C. Hij plast normaal en heeft geen diarree.",
    steps: [
      { id: "eerst", kind: "order", prompt: "Orden de hypothesen op wat je nu weet, meest waarschijnlijk boven.", items: [{ id: "a", label: "Acute appendicitis" }, { id: "b", label: "Gastro-enteritis" }, { id: "c", label: "Niersteen rechts" }], required: ["a", "b", "c"], before: [["a", "b"], ["a", "c"]], errors: { "*": "De verplaatsing van de pijn naar rechtsonder weegt hier het zwaarst." } },
      { id: "bewijs", kind: "classify", prompt: "Wat betekent elke bevinding voor acute appendicitis?", items: [{ id: "p", label: "Pijn verplaatst van navel naar rechtsonder" }, { id: "q", label: "Temperatuur 38,1 °C" }, { id: "r", label: "Hij heeft trek en eet normaal" }], bins: [{ id: "voor", label: "Pleit ervoor" }, { id: "tegen", label: "Pleit ertegen" }], accepted: { p: ["voor"], q: ["voor"], r: ["tegen"] }, errors: { r: "Bij appendicitis is de eetlust meestal verminderd." } },
      { id: "verzoek", kind: "choice", prompt: "Welke informatie vraag je nu op?", options: [{ id: "a", label: "Een röntgenfoto van de borstkas" }, { id: "b", label: "Een echo van de buik" }, { id: "c", label: "Een gehoortest" }], accepted: ["b"], critical: true, reveal: "Echo: verdikte appendix van 9 mm die niet samendrukbaar is. De nieren zijn niet gestuwd." },
      { id: "daarna", kind: "order", prompt: "Stel je rangorde bij met de nieuwe uitslag.", items: [{ id: "a", label: "Acute appendicitis" }, { id: "b", label: "Gastro-enteritis" }, { id: "c", label: "Niersteen rechts" }], required: ["a", "b", "c"], before: [["a", "b"], ["a", "c"]], errors: { "*": "De echo ondersteunt één hypothese duidelijk." } },
    ],
    explanation: "Verplaatsende pijn en koorts maakten appendicitis al het meest waarschijnlijk. Een verdikte, niet samendrukbare appendix ondersteunt dat. De andere twee zijn onderling niet te ordenen met deze gegevens.",
  }, [diagnose, { ...diagnose, eerst: order("a", "c", "b") }], [swap(diagnose, "eerst", order("b", "a", "c")), swap(diagnose, "verzoek", choice("a"))]),

  make("13", "recept", {
    stem: "Controleer deze fictieve medicatielijst.",
    context: "Fictieve vrouw van 34 jaar met astma. Ze krijgt voor het eerst een middel tegen migraineaanvallen voorgeschreven.",
    table: { title: "Medicatielijst", columns: ["Middel", "Reden", "Sinds"], rows: [{ id: "salbutamol", cells: ["Salbutamol, inhalatie", "Astma", "5 jaar"] }, { id: "propranolol", cells: ["Propranolol, tablet", "Preventie van migraine", "Nieuw"] }, { id: "paracetamol", cells: ["Paracetamol, zo nodig", "Pijn", "2 jaar"] }] },
    steps: [
      { id: "koppel", kind: "graph", directed: true, prompt: "Verbind elk middel met het aangrijpingspunt en het effect.", nodes: [{ id: "m1", label: "Salbutamol", column: 0 }, { id: "m2", label: "Propranolol", column: 0 }, { id: "r1", label: "Stimuleert β2-receptoren", column: 1 }, { id: "r2", label: "Blokkeert β1- en β2-receptoren", column: 1 }, { id: "e1", label: "Luchtwegen verwijden", column: 2 }, { id: "e2", label: "Luchtwegen kunnen vernauwen", column: 2 }], accepted: [[["m1", "r1"], ["r1", "e1"], ["m2", "r2"], ["r2", "e2"]]], errors: { "*": "Salbutamol stimuleert, propranolol blokkeert." } },
      { id: "lijst", kind: "multi", prompt: "Markeer de twee middelen die elkaar tegenwerken.", min: 2, max: 2, options: [{ id: "salbutamol", label: "Salbutamol" }, { id: "propranolol", label: "Propranolol" }, { id: "paracetamol", label: "Paracetamol" }], accepted: [["salbutamol", "propranolol"]], errors: { paracetamol: "Paracetamol werkt niet op β-receptoren." } },
      { id: "vervolg", kind: "choice", prompt: "Wat is een passende vervolgstap?", options: [{ id: "a", label: "Niets doen, de middelen hebben een andere reden" }, { id: "b", label: "De salbutamol laten staken" }, { id: "c", label: "Vóór de start overleggen met de voorschrijver over een alternatief" }], accepted: ["c"], critical: true, errors: { a: "Bij astma kan een niet-selectieve β-blokker benauwdheid uitlokken.", b: "Daarmee verdwijnt juist haar middel tegen benauwdheid." } },
    ],
    explanation: "Propranolol blokkeert ook β2-receptoren in de luchtwegen. Bij astma kan dat benauwdheid geven en het werkt salbutamol tegen. Overleg voordat zij start is daarom nodig.",
    limitation: "Testinhoud voor het Spelvormenlab, niet getoetst aan een richtlijn. Telt niet mee voor je voortgang.",
  }, [medicatie], [swap(medicatie, "koppel", graph(["m1", "r2"], ["r2", "e2"])), swap(medicatie, "lijst", multi("propranolol", "paracetamol")), swap(medicatie, "vervolg", choice("a"))]),

  make("14", "seh", {
    stem: "Een fictieve patiënt komt suf en benauwd binnen. Bepaal wat eerst aandacht vraagt.",
    context: "Man, ongeveer 60 jaar. Hij reageert op aanspreken, maakt een snurkend geluid en ademt snel.",
    steps: [
      { id: "eerst", kind: "order", prompt: "Orden je eerste handelingen. Hulp roepen mag op elk moment.", items: [{ id: "lucht", label: "Luchtweg vrijmaken" }, { id: "adem", label: "Ademhaling beoordelen" }, { id: "circ", label: "Circulatie beoordelen" }, { id: "hulp", label: "Hulp roepen" }], required: ["lucht", "adem", "circ", "hulp"], before: [["lucht", "adem"], ["adem", "circ"]], critical: true, errors: { "lucht>adem": "Een snurkend geluid wijst op een bedreigde luchtweg. Die gaat voor.", "adem>circ": "Beoordeel eerst de ademhaling, dan de circulatie." }, reveal: "Na het vrijmaken van de luchtweg stopt het snurken. Saturatie 88%, ademfrequentie 28 per minuut." },
      { id: "info", kind: "multi", min: 2, max: 2, prompt: "Welke twee gegevens heb je nu het meest nodig?", options: [{ id: "a", label: "Bloeddruk en hartfrequentie" }, { id: "b", label: "Vaccinatiestatus" }, { id: "c", label: "Effect van zuurstof op de saturatie" }, { id: "d", label: "Beroep" }], accepted: [["a", "c"]], reveal: "Met zuurstof stijgt de saturatie naar 94%. Bloeddruk 118/74 mmHg, hartfrequentie 104 per minuut." },
      { id: "later", kind: "choice", prompt: "Wanneer beoordeel je hem opnieuw?", options: [{ id: "a", label: "Bij de overdracht aan het eind van de dienst" }, { id: "b", label: "Direct na elke ingreep en bij elke verandering" }, { id: "c", label: "Alleen als de saturatie weer daalt" }], accepted: ["b"], errors: { a: "Dan kan een verslechtering uren onopgemerkt blijven." } },
    ],
    explanation: "Luchtweg, ademhaling en circulatie gaan in die volgorde, omdat een afgesloten luchtweg het snelst gevaar oplevert. Hulp roepen kan parallel. Na elke ingreep begin je opnieuw.",
  }, [spoed, { ...spoed, eerst: order("lucht", "adem", "hulp", "circ") }], [swap(spoed, "eerst", order("adem", "lucht", "circ", "hulp")), swap(spoed, "later", choice("a"))]),

  make("15", "sport", {
    stem: "Maak een plan voor een hardloper met een verstuikte enkel.",
    context: "Fictieve vrouw van 29 jaar, vier dagen geleden door de enkel gegaan. Ze kan staan en lopen, een breuk is uitgesloten. Ze wil over twee maanden weer hardlopen en liever geen dagelijkse afspraken.",
    steps: [
      { id: "doel", kind: "choice", prompt: "Welk doel spreek je af?", options: [{ id: "a", label: "Binnen twee maanden stap voor stap terug naar hardlopen" }, { id: "b", label: "Vanaf morgen weer het oude trainingsschema" }, { id: "c", label: "Nooit meer hardlopen" }], accepted: ["a"] },
      { id: "opties", kind: "multi", min: 2, max: 2, prompt: "Kies twee onderdelen voor de behandeling.", options: [{ id: "oefen", label: "Oefentherapie met balansoefeningen" }, { id: "brace", label: "Een brace bij belasting" }, { id: "tape", label: "Tape bij belasting" }, { id: "gips", label: "Zes weken gips" }, { id: "ok", label: "Direct opereren" }], accepted: [["oefen", "brace"], ["oefen", "tape"]], errors: { gips: "Lang stilhouden vertraagt hier het herstel.", ok: "Een eerste verstuiking zonder breuk herstelt meestal zonder operatie.", "*": "Oefenen hoort erbij. Een brace en tape zijn gelijkwaardige steun, dus één is genoeg." }, reveal: "Ze vertelt dat ze ver van een praktijk woont en overdag werkt." },
      { id: "wens", kind: "choice", prompt: "Hoe verwerk je haar voorkeur?", options: [{ id: "a", label: "Drie keer per week naar de praktijk" }, { id: "b", label: "Een thuisprogramma met een controle op afstand" }], accepted: ["b"] },
      { id: "evaluatie", kind: "choice", prompt: "Wanneer en waarop evalueer je?", options: [{ id: "a", label: "Alleen als zij zelf belt" }, { id: "b", label: "Na een jaar, op pijn" }, { id: "c", label: "Na enkele weken, op belastbaarheid en stabiliteit" }], accepted: ["c"], errors: { b: "Dan is haar doel van twee maanden al lang voorbij." } },
    ],
    explanation: "Oefenen vormt de basis; steun met brace of tape is allebei verdedigbaar. Het plan sluit aan op haar doel en agenda en krijgt een vast moment om bij te sturen.",
  }, [plan, { ...plan, opties: multi("tape", "oefen") }], [swap(plan, "opties", multi("brace", "tape")), swap(plan, "evaluatie", choice("b"))]),

  make("16", "epi", {
    stem: "Beoordeel dit fictieve onderzoek.",
    context: "Fictief abstract. We volgden 400 volwassenen met rugpijn. Zij kozen zelf tussen een wandelprogramma (200) en gewone zorg (200). Na twaalf weken had 60 van de 200 wandelaars nog pijn, tegen 90 van de 200 in de andere groep.",
    table: { title: "Uitkomst na twaalf weken", columns: ["Groep", "Nog pijn", "Totaal"], rows: [{ id: "w", cells: ["Wandelprogramma", "60", "200"] }, { id: "g", cells: ["Gewone zorg", "90", "200"] }] },
    steps: [
      { id: "delen", kind: "classify", prompt: "Leg elk fragment bij het juiste onderdeel.", items: [{ id: "a", label: "400 volwassenen met rugpijn" }, { id: "b", label: "Gewone zorg" }, { id: "c", label: "Nog pijn na twaalf weken" }, { id: "d", label: "Wandelprogramma" }], bins: [{ id: "p", label: "Populatie" }, { id: "o", label: "Interventie" }, { id: "v", label: "Vergelijking" }, { id: "u", label: "Uitkomst" }], accepted: { a: ["p"], b: ["v"], c: ["u"], d: ["o"] } },
      { id: "vertekening", kind: "choice", prompt: "Welke vertekening dreigt het meest?", options: [{ id: "a", label: "De groepen zijn even groot" }, { id: "b", label: "Fittere mensen kozen vaker zelf voor wandelen" }, { id: "c", label: "De uitkomst is een aantal personen" }], accepted: ["b"] },
      { id: "conclusie", kind: "choice", prompt: "Welke conclusie laten de gegevens toe?", options: [{ id: "a", label: "Wandelen geneest rugpijn" }, { id: "b", label: "Wandelen heeft geen effect" }, { id: "c", label: "Wandelaars hadden minder vaak pijn, maar de oorzaak staat niet vast" }], accepted: ["c"], errors: { a: "De deelnemers kozen zelf, dus de groepen kunnen vooraf al verschillen.", b: "Er is wel een verschil gemeten: 30% tegen 45%." } },
    ],
    explanation: "Het resultaat is een verschil van 30% tegen 45%. Doordat mensen zelf kozen, kan een ander verschil tussen de groepen dit verklaren. De gevolgtrekking gaat dus niet verder dan een samenhang.",
  }, [studie], [swap(studie, "delen", bins({ a: "p", b: "o", c: "u", d: "v" })), swap(studie, "conclusie", choice("a"))]),

  make("17", "ethiek", {
    stem: "Een fictieve patiënt weigert een behandeling die zijn arts verstandig vindt.",
    context: "Man van 71 jaar, wilsbekwaam. Zijn dochter dringt aan op behandelen. Het is niet bekend of hij de gevolgen van weigeren heeft besproken.",
    steps: [
      { id: "bord", kind: "classify", prompt: "Leg elke kaart op het bord.", items: [{ id: "a", label: "De patiënt" }, { id: "b", label: "Hij is wilsbekwaam" }, { id: "c", label: "Zelf mogen beslissen" }, { id: "d", label: "Kent hij de gevolgen van weigeren?" }, { id: "e", label: "Zijn dochter" }, { id: "f", label: "Schade willen voorkomen" }], bins: [{ id: "wie", label: "Betrokkenen" }, { id: "feit", label: "Feiten" }, { id: "waarde", label: "Waarden" }, { id: "mist", label: "Nog onbekend" }], accepted: { a: ["wie"], b: ["feit"], c: ["waarde"], d: ["mist"], e: ["wie"], f: ["waarde"] }, errors: { c: "Dit is iets wat je belangrijk vindt, geen vaststaand gegeven.", "*": "Vraag je bij elke kaart af of je het kunt nagaan of dat je het belangrijk vindt." }, reveal: "De patiënt vertelt dat hij vooral thuis wil blijven. Zijn dochter wist dat niet." },
      { id: "afweging", kind: "choice", prompt: "Welke afweging is navolgbaar onderbouwd? Meer dan één richting is verdedigbaar.", options: [{ id: "a", label: "Zijn keuze volgen, na controle dat hij de gevolgen begrijpt" }, { id: "b", label: "Een nieuw gesprek voorstellen, omdat zijn wens thuis te blijven nieuwe mogelijkheden geeft" }, { id: "c", label: "De dochter laten beslissen, omdat zij het hardst aandringt" }], accepted: ["a", "b"], errors: { c: "Aandringen is geen onderbouwing. Hij is wilsbekwaam en beslist zelf." } },
      { id: "tegen", kind: "choice", prompt: "Welk tegenargument neem je serieus mee?", options: [{ id: "a", label: "De behandeling is al ingepland" }, { id: "b", label: "Hij kan spijt krijgen als hij te weinig informatie had" }], accepted: ["b"] },
    ],
    explanation: "Beoordeeld is of je feiten, waarden en open vragen uit elkaar houdt en je keuze onderbouwt. Of je zelf meer gewicht geeft aan zelfbeschikking of aan het voorkomen van schade, telt niet als goed of fout.",
  }, [dilemma, { ...dilemma, afweging: choice("b") }], [swap(dilemma, "bord", bins({ a: "wie", b: "feit", c: "feit", d: "mist", e: "wie", f: "waarde" })), swap(dilemma, "afweging", choice("c"))]),

  make("18", "seh", {
    stem: "Bereid de overdracht van deze fictieve patiënt voor.",
    context: "Vrouw van 67 jaar op de spoedeisende hulp, sinds een uur benauwder. Bekend met COPD. Ze kijkt graag naar natuurfilms.",
    steps: [
      { id: "kaarten", kind: "classify", prompt: "Leg elke kaart in de overdracht, of laat hem weg.", items: [{ id: "a", label: "Sinds een uur toenemend benauwd" }, { id: "b", label: "Bekend met COPD" }, { id: "c", label: "Ik denk aan een longaanval" }, { id: "d", label: "Wilt u nu komen beoordelen?" }, { id: "e", label: "Kijkt graag naar natuurfilms" }, { id: "f", label: "Saturatie 86% zonder zuurstof" }], bins: [{ id: "s", label: "Situatie" }, { id: "a", label: "Achtergrond" }, { id: "b", label: "Beoordeling" }, { id: "r", label: "Aanbeveling" }, { id: "niet", label: "Weglaten" }], accepted: { a: ["s"], b: ["a"], c: ["b"], d: ["r"], e: ["niet"], f: ["s", "b"] }, critical: true, errors: { e: "Dit helpt de ontvanger nu niet verder.", c: "Wat jij denkt dat er speelt, hoort bij de beoordeling.", "*": "Situatie is wat er nu gebeurt, achtergrond is wat al bekend was." } },
      { id: "vraag", kind: "choice", prompt: "Welke afsluiting is concreet genoeg?", options: [{ id: "a", label: "Ik wilde het even laten weten." }, { id: "b", label: "Kunt u binnen tien minuten komen, en zal ik intussen iets starten?" }, { id: "c", label: "Kijkt u maar wanneer het past." }], accepted: ["b"], critical: true },
    ],
    explanation: "Een overdracht volgt situatie, achtergrond, beoordeling en aanbeveling. De saturatie past bij de situatie en is ook te verdedigen als onderdeel van de beoordeling. Eindig met een concrete vraag en een tijd.",
  }, [overdracht, { ...overdracht, kaarten: bins({ a: "s", b: "a", c: "b", d: "r", e: "niet", f: "b" }) }], [swap(overdracht, "kaarten", bins({ a: "s", b: "a", c: "b", d: "r", e: "a", f: "s" })), swap(overdracht, "vraag", choice("a"))]),
];

/** Naam van een vlak, alleen voor de teststand. */
export const fixtureRegionNames: Record<string, string> = {
  "tibia.L": "Linkerscheenbeen", "tibia.R": "Rechterscheenbeen", "fibula.L": "Linkerkuitbeen", "fibula.R": "Rechterkuitbeen",
  "o.ren.L": "Linkernier", "o.ren.R": "Rechternier", "o.lien": "Milt",
};
