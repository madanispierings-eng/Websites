import skeletBeelden from "../data/media/skelet.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { ContentPack, GraphStep, LearningTarget, PredictStep, Question } from "../types";
import { BOT, naamVanBot, schrijfwijzen, VORM } from "./gewricht/namen";
import { TYPEN, type Type } from "./gewricht/typen";
import { VERBINDINGEN, type Verbinding } from "./gewricht/verbindingen";
import { kies, maakVraag, maakWijs, typ, type Fout } from "./organen/bouw";

const gebruikt = new Set([...VERBINDINGEN.map((v) => v.beeld.id), ...TYPEN.map((t) => t.beeld.id)]);
const media = unpackMedia((skeletBeelden as unknown as PackedMedia[]).filter((m) => gebruikt.has(m.id)));
const wijs = maakWijs(media, naamVanBot);
const vraag = maakVraag("gewricht", "openstax-ap2");
const hoofdletter = (s: string) => s[0].toUpperCase() + s.slice(1);
const token = (nl: string, la: string) => `[[${hoofdletter(nl)}|${hoofdletter(la)}]]`;

/** Plaatsaanduiding voor verbindingen waarvan de naam de botten al noemt. */
const PLEK: Record<string, string> = {
  "atlanto-occipitalis": "Hoogste gewricht van de hals", atlantoaxialis: "Gewricht rond de tand hoog in de hals",
  discus: "Tussenwervelschijf direct onder L4", zygapophysialis: "Facetgewricht direct onder L3", sacroiliaca: "Gewricht tussen wervelkolom en bekken",
  acromioclavicularis: "Gewricht boven op de schouder", sternoclavicularis: "Gewricht tussen schoudergordel en romp",
  humeroulnaris: "Deelgewricht aan de pinkkant van de elleboog", "radioulnaris-proximalis": "Deelgewricht binnen de ringband bij de elleboog", "radioulnaris-distalis": "Deelgewricht van de onderarm vlak boven de pols",
  "tibiofibularis-proximalis": "Gewricht aan de buitenkant, net onder de knie", subtalaris: "Achterste deel van het onderste spronggewricht",
  "syndesmosis-tibiofibularis": "Verbinding vlak boven het bovenste spronggewricht",
};

const keuze = (id: string, [prompt, goed, ...fouten]: [string, string, ...Fout[]]) => kies(id, prompt, goed, fouten);
const verbind = (prompt: string, start: [string, string], goed: [string, string][], fout: [string, string][], uitleg: string): GraphStep => ({
  id: "verbinden", kind: "graph", prompt, directed: false, accepted: [goed.map(([g]) => [start[0], g])],
  nodes: [{ id: start[0], label: start[1], column: 0 }, ...[...goed, ...fout].sort(([a], [b]) => a.localeCompare(b)).map(([id, label]) => ({ id, label, column: 1 }))],
  errors: { "*": uitleg },
});
/** Eerst voorspellen en vastleggen, daarna pas de uitkomst. */
const regelkamer = (id: string, nr: number, s: Verbinding["scenario"], uitleg: string): Question => {
  const voorspel: PredictStep = {
    id: "voorspellen", kind: "predict", prompt: "Voorspel per onderdeel of het toeneemt, afneemt of gelijk blijft. Leg je voorspelling vast voordat je de uitkomst ziet.",
    variables: s.veranderlijk.map(([v, label]) => ({ id: v, label })), accepted: Object.fromEntries(s.veranderlijk.map(([v, , r]) => [v, [r]])),
    reveal: s.reveal, errors: { "*": "Kijk per beweging welke as, welk botvlak of welke band erbij hoort. Verander alleen wat in het scenario staat." },
  };
  return vraag(id, nr, "03", s.stem, [voorspel, keuze("verklaren", s.waarom)], uitleg, { context: `Vaste omstandigheden: ${s.vast}`, difficulty: 3 });
};

function verbindingVragen(v: Verbinding): Question[] {
  const id = `gewricht.${v.id}`;
  const label = PLEK[v.id] ?? token(v.nl, v.la);
  const bot = (b: keyof typeof BOT): [string, string] => [b, BOT[b]];
  const soort = "vorm" in v.soort
    ? kies("soort", "Welke vorm heeft dit gewricht?", VORM[v.soort.vorm][0], v.soort.niet.map((n): Fout => [...VORM[n]]))
    : keuze("soort", v.soort);
  const { beeld } = v;
  const out = [
    vraag(id, 1, "02", v.band ? `Onderzoek deze band: ${label}.` : `Onderzoek deze verbinding: ${label}.`, [
      verbind(v.band ? "Verbind de band met de botten waaraan hij vastzit." : "Verbind het startpunt met elk bot dat hier een verbindingsvlak levert.", ["start", label], v.partners.map(bot), v.afleiders.map(bot),
        "Een bot in de buurt hoort er alleen bij als het rechtstreeks aan de verbinding meedoet."),
      soort, keuze("beweging", v.beweging),
    ], v.uitleg),
    vraag(id, 2, "02", v.band ? "Volg de band vanaf het gemarkeerde bot." : "Zoek de partner van het gemarkeerde bot.", [
      wijs("partner", beeld.vraag ?? "Wijs het bot aan dat met het gemarkeerde bot een gewricht vormt.", beeld.id, beeld.ander), keuze("detail", beeld.detail),
    ], v.uitleg, { mediaId: beeld.id, highlight: [beeld.gemarkeerd] }),
    regelkamer(id, 3, v.scenario, v.uitleg),
  ];
  if (v.noem) out.push(vraag(id, 4, "02", "De gemarkeerde botten zijn met elkaar verbonden.", [
    typ("naam", v.noem, schrijfwijzen(v.id, [...v.goed, v.nl, v.la]), "Kijk welke botten samenkomen en aan welk uiteinde."), keuze("beweging", v.beweging),
  ], v.uitleg, { mediaId: beeld.id, highlight: [beeld.gemarkeerd, beeld.ander[0]] }));
  return out;
}

function typeVragen(t: Type): Question[] {
  const id = `gewricht.${t.id}`;
  const label = token(t.nl, t.la);
  return [
    vraag(id, 1, "02", `Bouw het profiel van dit type verbinding: ${label}.`, [
      verbind("Verbind het type met elk kenmerk en voorbeeld dat erbij hoort.", ["start", label], t.kenmerken, t.anders, "Vergelijk eerst de vorm of het verbindende weefsel en kijk daarna naar de assen."), keuze("effect", t.effect),
    ], t.uitleg, { difficulty: 1 }),
    vraag(id, 2, "02", `De gemarkeerde botten zijn met elkaar verbonden. ${t.beeld.hint}`, [typ("naam", "Typ de naam van dit type verbinding.", schrijfwijzen(t.id, [...t.goed, t.nl, t.la]), "Gebruik de vorm van de vlakken of het weefsel ertussen."), keuze("effect", t.effect)], t.uitleg, { mediaId: t.beeld.id, highlight: t.beeld.botten }),
    regelkamer(id, 3, { ...t.scenario, stem: `Type: ${label}. ${t.scenario.stem}` }, t.uitleg),
  ];
}

const basis = { buildingId: "gewricht", side: null, core: true, reviewStatus: "draft" as const, sourceIds: ["bodyparts3d", "openstax-ap2"] };
const targets: LearningTarget[] = [
  ...TYPEN.map((t): LearningTarget => ({ ...basis, id: `gewricht.${t.id}`, regionId: "gewricht.1", part: t.part, partTitle: t.partTitle, tags: ["gewrichtstypen"], nameNl: t.nl, nameLa: t.la, aliases: t.goed })),
  ...VERBINDINGEN.map((v): LearningTarget => ({ ...basis, id: `gewricht.${v.id}`, regionId: `gewricht.${v.gebied}`, part: v.part, partTitle: v.partTitle, tags: v.tags, nameNl: v.nl, nameLa: v.la, aliases: v.goed })),
];

export const pack: ContentPack = {
  buildingId: "gewricht",
  edition: "2027-01-concept",
  targets,
  questions: [...TYPEN.flatMap(typeVragen), ...VERBINDINGEN.flatMap(verbindingVragen)],
  media,
  sources: [
    BODYPARTS_SOURCE,
    { id: "openstax-ap2", title: "OpenStax, Anatomy and Physiology 2e", edition: "2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", license: "CC BY 4.0" },
  ],
};
