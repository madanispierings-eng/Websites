import skeleton from "../../data/skelet-206.json";
import { normalizeText } from "../../evaluate";
import type { ChoiceStep, HotspotStep, LearningTarget, Media, Question, Side, TaskStep, TextStep } from "../../types";
import { boneText, digitNames, PHALANX, type BoneText } from "./bones";
import { mark } from "./language";
import { isSingleLimb, ORIENT, viewsFor } from "./views";

type Bone = BoneText & { id: string; base: string; side: Side; region: string; part: string; nameLa: string; la: string };

const REGION: Record<string, number> = { hoofd: 1, wervelkolom: 2, borstkas: 3, arm: 4, bekken: 5, been: 6 };
const PART: Record<string, { title: string; hint: string }> = {
  hersenschedel: { title: "Hersenschedel", hint: "Volg de naden: zij vormen de grenzen tussen de schedelbeenderen." },
  aangezicht: { title: "Aangezicht", hint: "Bepaal eerst waar de oogkassen, de neusopening en de tandenrij liggen." },
  gehoorbeentjes: { title: "Gehoorbeentjes", hint: "Denk aan de keten van het trommelvlies naar het ovale venster." },
  tongbeen: { title: "Tongbeen", hint: "Zoek voor in de hals, los van de wervels." },
  hals: { title: "Halswervels", hint: "Er zijn zeven halswervels. Tel vanaf de schedel naar beneden." },
  borst: { title: "Borstwervels", hint: "Er zijn zeven halswervels en twaalf borstwervels. Tel vanaf de bovenste wervel in beeld." },
  lendenen: { title: "Lendenwervels", hint: "Er zijn vijf lendenwervels. Tel vanaf het driehoekige bot in het bekken omhoog." },
  heiligbeen: { title: "Heiligbeen", hint: "Kijk waar de wervelkolom aan het bekken vastzit." },
  staartbeen: { title: "Staartbeen", hint: "Kijk naar het onderste uiteinde van de wervelkolom." },
  ribben: { title: "Ribben", hint: "Tel aan één kant vanaf de bovenste rib, het liefst bij de wervels." },
  borstbeen: { title: "Borstbeen", hint: "Zoek in het middenvlak." },
  schoudergordel: { title: "Schoudergordel", hint: "De schoudergordel bestaat per kant uit één plat en één slank bot." },
  bovenarm: { title: "Bovenarm", hint: "De bovenarm bevat één pijpbeen." },
  onderarm: { title: "Onderarm", hint: "Bepaal eerst waar de duim ligt." },
  "hand.wortel": { title: "Pols (handwortel)", hint: "De handwortel heeft twee rijen van vier. Begin aan de duimzijde." },
  "hand.midden": { title: "Middenhand", hint: "Zoek de duim en tel van daaruit naar de pink." },
  "hand.kootjes": { title: "Vingers", hint: "Bepaal eerst de straal, tel daarna vanaf de middenhand. De duim heeft twee kootjes, een andere vinger drie." },
  bekkengordel: { title: "Bekkengordel", hint: "Let op het bot tussen de wervelkolom en het bovenbeen." },
  bovenbeen: { title: "Bovenbeen", hint: "Het bovenbeen bevat één pijpbeen." },
  knie: { title: "Knie", hint: "Kijk aan de voorkant van het kniegewricht." },
  onderbeen: { title: "Onderbeen", hint: "Vergelijk de dikte van de twee pijpbeenderen en bepaal wat mediaal is." },
  "voet.wortel": { title: "Voetwortel (enkel)", hint: "Begin bij de hiel en werk naar voren. Bepaal daarna de kant van de grote teen." },
  "voet.midden": { title: "Middenvoet", hint: "Zoek de grote teen en tel van daaruit naar buiten." },
  "voet.kootjes": { title: "Tenen", hint: "Bepaal eerst de straal, tel daarna vanaf de middenvoet. De grote teen heeft twee kootjes, een andere teen drie." },
};

/** Relationele tags per bot; een tag wijzigt het primaire gebied nooit. */
const JOINTS: Record<string, string[]> = {
  schouder: ["scapula", "clavicula", "humerus"], elleboog: ["humerus", "radius", "ulna"], polsgewricht: ["radius", "os.scaphoideum", "os.lunatum", "os.triquetrum"],
  heup: ["coxae", "femur"], knie: ["femur", "tibia", "patella"], enkelgewricht: ["tibia", "fibula", "talus"],
};
function tagsFor(b: Bone): string[] {
  const tags = [["arm", "bekken", "been"].includes(b.region) ? "appendiculair" : "axiaal"];
  if (["hersenschedel", "aangezicht", "gehoorbeentjes"].includes(b.part)) tags.push("schedel");
  if (/^[CTL]\d/.test(b.base)) tags.push("wervel");
  if (b.region === "arm") tags.push("bovenste-extremiteit", ...(b.part === "schoudergordel" ? [] : ["arm"]));
  if (b.region === "been") tags.push("been", "been-met-bekkengordel", "onderste-extremiteit");
  if (b.region === "bekken") tags.push("bekken", "been-met-bekkengordel");
  if (b.part.startsWith("hand.")) tags.push("hand", ...(b.part === "hand.wortel" ? ["pols"] : []), ...(b.part === "hand.kootjes" ? ["vingers"] : []));
  if (b.part.startsWith("voet.")) tags.push("voet", ...(b.part === "voet.wortel" ? ["enkel"] : []), ...(b.part === "voet.kootjes" ? ["tenen"] : []));
  return [...tags, ...Object.keys(JOINTS).filter((j) => JOINTS[j].includes(b.base))];
}

const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
const bones: Bone[] = skeleton.bones.map((row) => {
  const base = row.side ? row.id.slice(0, -2) : row.id;
  const vertebra = /^[CTL]\d/.test(base);
  const text = boneText(base);
  // Wervels tonen in beide talen hun code; C1 en C2 heten in het Nederlands en Latijn gelijk.
  const la = base === "C1" || base === "C2" ? text.nl : lowerFirst(row.nameLa).replace(/ (\d+)$/, (m) => (vertebra ? ` ${base}` : m));
  return { ...text, id: row.id, base, side: row.side as Side, region: row.region, part: row.part, nameLa: row.nameLa, la };
});
const byId = new Map(bones.map((b) => [b.id, b]));
const byBase = new Map(bones.map((b) => [b.base, b]));

// ---------------------------------------------------------------------------
// Namen en tekst
// ---------------------------------------------------------------------------

/** "het grote veelhoekige been", "de ellepijp": lidwoord met verbogen bijvoeglijk naamwoord. */
function withArticle(nl: string): string {
  if (!/(been|kootje|blad|aambeeld)( van de .+)?$/.test(nl)) return `de ${nl}`;
  return `het ${nl.replace(/ig been$/, "ige been").replace(/^(groot|klein|mediaal|lateraal|proximaal|distaal|scheepvormig|\S+vormig) /, (_, w: string) => `${({ groot: "grote", klein: "kleine", mediaal: "mediale", lateraal: "laterale", proximaal: "proximale", distaal: "distale" } as Record<string, string>)[w] ?? `${w}e`} `)}`;
}
const refer = (base: string) => byBase.get(base) ?? byId.get(base)!;
const fill = (text: string) => text
  .replace(/\{([^}]+)\}/g, (_, id: string) => mark(refer(id).nl, refer(id).la))
  .replace(/<([^>]+)>/g, (_, id: string) => mark(withArticle(refer(id).nl), `${/^(os |sternum)/.test(refer(id).la) ? "het" : "de"} ${refer(id).la}`));

const SIDE = { L: { word: "links", adj: "linker", la: ["sinister", "sinistra", "sinistrum"] }, R: { word: "rechts", adj: "rechter", la: ["dexter", "dextra", "dextrum"] } };
const other = (s: Side): "L" | "R" => (s === "L" ? "R" : "L");
/** Reeksen (rib, straal, kootje) krijgen de zijde erachter, andere botten ervoor. */
const isSeries = (b: Bone) => /^(rib|hand|voet)\./.test(b.base);
const label = (b: Bone) => {
  const name = mark(b.nl, b.la);
  if (!b.side) return name;
  return isSeries(b) ? `${name}, ${SIDE[b.side].word}` : `${SIDE[b.side].adj} ${name}`;
};
const unique = (list: string[]) => [...new Set(list)];
const names = (b: Bone) => unique([b.nl, lowerFirst(b.nameLa), b.la, ...b.alias]);

/** Naam met de juiste zijde, in alle gangbare volgordes. */
function withSide(list: string[], side: Side): string[] {
  if (!side) return list;
  const { word, adj, la } = SIDE[side];
  return list.flatMap((n) => [`${n} ${word}`, `${word} ${n}`, `${adj} ${n}`, `${adj}${n}`, `${n} ${side.toLowerCase()}`, ...la.map((w) => `${n} ${w}`)]);
}
const accepts = (b: Bone, list: string[]) => unique([...list, ...withSide(list, b.side)]);

// ---------------------------------------------------------------------------
// Stappen
// ---------------------------------------------------------------------------

const FROM_PERSON = "Links en rechts gelden vanuit de afgebeelde persoon.";

/** Typestappen: één naam, of bij een kootje de straal en de positie apart. */
function nameSteps(b: Bone): TextStep[] {
  const [limb, digit, kind] = b.base.split(".");
  if (kind && digit !== "meta" && (limb === "hand" || limb === "voet")) {
    const n = Number(digit);
    const word = limb === "hand" ? "vinger" : "teen";
    const ray = digitNames(limb, n);
    const pos = PHALANX[kind];
    return [
      { id: "straal", kind: "text", prompt: `Typ bij welke ${word} dit bot hoort: de naam, of het nummer geteld vanaf ${limb === "hand" ? "de duim" : "de grote teen"}.`, accepted: accepts(b, ray), errors: { "*": `Tel de stralen vanaf ${limb === "hand" ? "de duim" : "de grote teen"}. Dit is straal ${n}.` } },
      { id: "kootje", kind: "text", prompt: "Typ welk kootje het is: proximaal, middelste of distaal.", accepted: unique([pos.nl, ...pos.alias]), errors: { "*": "Proximaal ligt tegen de middenhand of middenvoet aan, distaal draagt de nagel." } },
    ];
  }
  const accepted = accepts(b, names(b));
  const errors: Record<string, string> = { "*": `Let op dit kenmerk. ${fill(b.ken)}` };
  for (const id of b.buren) {
    const near = refer(id);
    for (const n of names(near)) errors[normalizeText(n)] = `Je noemde ${mark(near.nl, near.la)}. ${fill(near.ken)}`;
  }
  if (b.side) for (const n of withSide(names(b), other(b.side))) errors[normalizeText(n)] = `Het bot klopt, de zijde niet. ${FROM_PERSON}`;
  for (const a of accepted) delete errors[normalizeText(a)];
  const what = /^[CTL]\d/.test(b.base) ? "Typ de naam van de wervel of de letter met het nummer."
    : b.base.startsWith("rib.") ? "Typ het nummer van de rib, geteld van boven naar beneden."
    : b.base.includes(".meta.") ? "Typ de naam van het bot met het nummer van de straal." : "Typ de Nederlandse of de Latijnse naam van het bot.";
  return [{ id: "naam", kind: "text", prompt: what, accepted, errors }];
}

/** Zet bij de eerste typestap wat er met de zijde moet gebeuren. */
const withNote = ([first, ...rest]: TextStep[], note: string): TaskStep[] => [{ ...first, prompt: `${first.prompt}${note}` }, ...rest];

function sideStep(side: "L" | "R", why: string): ChoiceStep {
  return {
    id: "zijde", kind: "choice", prompt: "Aan welke kant van de persoon ligt dit bot?", critical: true,
    options: [{ id: "links", label: "Links van de persoon" }, { id: "rechts", label: "Rechts van de persoon" }], accepted: [SIDE[side].word], errors: { "*": why },
  };
}

function pointStep(b: Bone, media: Media, prompt: string): HotspotStep {
  const errors: Record<string, string> = {};
  for (const r of media.regions) {
    const hit = byId.get(r.id)!;
    if (hit.base === b.base && hit !== b) errors[r.id] = `Het bot klopt, maar je wees de andere zijde aan. ${FROM_PERSON}`;
    else if (hit !== b) errors[r.id] = `Je wees ${label(hit)} aan. ${b.side && hit.side && hit.side !== b.side ? "Ook de zijde klopt niet." : "Vergelijk de vorm en de ligging van beide botten."}`;
  }
  return { id: "wijs", kind: "hotspot", prompt, mediaId: media.id, accepted: [b.id], errors };
}

/** Bij een beeld met beide zijden: elk bot links én rechts, zodat de opties niets verraden. */
function choiceStep(b: Bone, mediaId: string): ChoiceStep {
  const sided = (base: string, side: Side) => byId.get(base) ?? byId.get(`${base}.${side}`)!;
  const both = b.side && !isSingleLimb(mediaId);
  const list = both
    ? [b.base, ...b.buren.slice(0, 2)].flatMap((base) => [sided(base, "L"), sided(base, "R")])
    : [b, ...b.buren.slice(0, 3).map((base) => sided(base, b.side))];
  return {
    id: "kies", kind: "choice", prompt: both ? `Kies de naam met de juiste zijde. ${FROM_PERSON}` : "Kies de juiste naam.",
    options: list.map((x) => ({ id: x.id, label: label(x) })), accepted: [b.id],
    errors: Object.fromEntries(list.filter((x) => x !== b).map((x) => [x.id, x.base === b.base ? `Het bot klopt, de zijde niet. ${FROM_PERSON}` : `Bij ${label(x)} hoort een ander kenmerk. ${fill(x.ken)}`])),
  };
}

// ---------------------------------------------------------------------------
// Doelen en vragen
// ---------------------------------------------------------------------------

export const targets: LearningTarget[] = bones.map((b) => ({
  id: b.id, buildingId: "skelet", regionId: `skelet.${REGION[b.region]}`, part: b.part, partTitle: PART[b.part].title, tags: tagsFor(b), side: b.side,
  nameNl: b.nl, nameLa: b.nameLa, aliases: names(b).filter((n) => n !== b.nl && n !== b.nameLa), core: true, sourceIds: ["openstax-ap2e", "terminologia-anatomica"], reviewStatus: "draft",
}));

const NO_IMAGE = "Nog geen gecontroleerd beeld beschikbaar";
/** Tweede tekstvariant voor de gehoorbeentjes: plaats in de geleidingsketen. */
const CHAIN: Record<string, string> = {
  malleus: "Geluid laat het trommelvlies trillen. Welk botje neemt die trilling als eerste over?",
  incus: "De trilling gaat van het trommelvlies via drie botjes naar het ovale venster. Welk botje is de tweede schakel?",
  stapes: "De trilling gaat van het trommelvlies via drie botjes naar het binnenoor. Welk botje is de laatste schakel?",
};

export function makeQuestions(media: Media[]): Question[] {
  const byMedia = new Map(media.map((m) => [m.id, m]));
  return bones.flatMap((b) => {
    const answer = `Het goede antwoord is: ${label(b)}. ${fill(b.ken)}`;
    const make = (kind: string, q: Pick<Question, "stem" | "steps"> & Partial<Question>): Question => ({
      id: `skelet.${b.id}.${kind}.01`, version: 1, buildingId: "skelet", targetId: b.id, modeId: "01", hint: PART[b.part].hint, explanation: answer, difficulty: b.graad,
      examReady: true, textOnly: false, sourceIds: ["openstax-ap2e", "bodyparts3d"], reviewStatus: "draft", ...q,
    });
    const views = viewsFor(b.base, b.side);
    const typed = nameSteps(b);
    const text = (kind: string, tekst: string): Question => {
      // De zijde staat vanuit de kijker beschreven; de speler vertaalt die naar de persoon.
      const seen = b.side && `Je kijkt recht naar de voorkant van een staande persoon. Vanuit jou gezien ligt het bot ${SIDE[other(b.side)].word}.`;
      const steps = withNote(typed, b.side ? " De zijde geef je daarna aan." : "");
      if (b.side) steps.push(sideStep(b.side, `De persoon kijkt jou aan. Wat voor jou ${SIDE[other(b.side)].word} ligt, ligt ${SIDE[b.side].word} van de persoon.`));
      return make(kind, { stem: ["Welk bot past bij deze beschrijving?", tekst, seen].filter(Boolean).join(" "), steps, textOnly: true, sourceIds: ["openstax-ap2e"], ...(views ? {} : { limitation: NO_IMAGE }) });
    };
    if (!views) return [text("beschrijving", fill(b.tekst)), text("keten", CHAIN[b.base])];

    const askSide = (mediaId: string) => b.side !== null && !isSingleLimb(mediaId);
    const noemSteps = withNote(typed, !b.side ? "" : askSide(views.noem) ? " De zijde geef je daarna aan." : " De zijde staat bij het beeld en hoeft niet in je antwoord.");
    if (b.side && askSide(views.noem)) noemSteps.push(sideStep(b.side, `${byMedia.get(views.noem)!.orientation} ${FROM_PERSON}`));
    const orient = ORIENT[views.naar];
    return [
      make("aanwijzen", {
        stem: `Wijs aan: ${label(b)}.`, mediaId: views.wijs,
        steps: [pointStep(b, byMedia.get(views.wijs)!, `Tik op het bot en bevestig je keuze.${b.side ? ` ${FROM_PERSON}` : ""}`)],
      }),
      make("benoemen", { stem: "Welk bot is gemarkeerd?", mediaId: views.noem, highlight: [b.id], steps: noemSteps }),
      make("kiezen", { stem: "Welk bot is gemarkeerd?", mediaId: views.kies, highlight: [b.id], steps: [choiceStep(b, views.kies)], examReady: false }),
      make("terugvinden", {
        // Van achteren steekt van het erwtvormige been alleen een randje uit: wel oefenen, niet toetsen.
        examReady: b.base !== "os.pisiforme", modeId: "05", stem: "In het eerste beeld is een bot gemarkeerd. Zoek hetzelfde bot op in het tweede beeld, dat een ander aanzicht heeft.", mediaId: views.van, highlight: [b.id],
        steps: [
          {
            id: "orienteren", kind: "choice", prompt: orient.vraag, options: [{ id: "links", label: "Links in beeld" }, { id: "rechts", label: "Rechts in beeld" }], accepted: [orient.kant],
            errors: { "*": `${byMedia.get(views.naar)!.orientation} De juiste kant is ${orient.kant} in beeld.` },
          },
          pointStep(b, byMedia.get(views.naar)!, `Tik in het tweede beeld op hetzelfde bot${b.side ? ", aan dezelfde kant van de persoon" : ""}.`),
        ],
      }),
      text("beschrijving", fill(b.tekst)),
    ];
  });
}
