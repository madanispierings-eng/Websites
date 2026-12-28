import { hash, rng, shuffle } from "../../random";
import type { GraphStep, HotspotStep, LearningTarget, Media, Option, PredictStep, Question, Source } from "../../types";

/** Bouwstenen voor Atlas (01) en Functie en verbinding (02); gedeeld door Spierarena en Hersenkoepel. */

export const OPENSTAX: Source = { id: "openstax-ap2e", title: "Anatomy and Physiology 2e, OpenStax", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", edition: "2e editie", license: "CC BY 4.0" };
export const TERMINOLOGIA: Source = { id: "terminologia-anatomica", title: "Terminologia Anatomica, FIPAT", edition: "2e editie, 2019" };

export type Direction = "up" | "down" | "same";
export interface Naming { key: string; nl: string; la: string; al?: string[]; het?: boolean }
export interface Pictured extends Naming {
  /** Beeld-ids zonder zijde, bijv. "spier.arm.voor"; de eerste is het duidelijkst. */
  views?: string[];
  /** Vlakken die samen dit begrip vormen, zonder zijde. */
  shapes?: string[];
  kenmerk: string;
}

export const mark = (n: Naming) => `[[${n.nl}|${n.la}]]`;
export const the = (n: Naming) => `${n.het ? "het" : "de"} ${mark(n)}`;
export const upper = (s: string) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase());

/** Vervangt {latijn} door lidwoord plus tweetalig merkteken; {=latijn} laat het lidwoord weg. Een onbekende term is een schrijffout. */
export const translator = (terms: { de: Record<string, string>; het: Record<string, string> }) => (text: string) =>
  text.replace(/\{(=?)([^}]+)\}/g, (_, bare: string, la: string) => {
    const article = terms.de[la] ? "de" : "het";
    const nl = terms[article][la];
    if (!nl) throw new Error(`onbekende term ${la}`);
    return `${bare ? "" : `${article} `}[[${nl}|${la}]]`;
  });

export function spellings(n: Naming): string[] {
  const forms = [n.nl, n.la, ...(n.al ?? [])];
  for (const f of [...forms]) if (f.startsWith("musculus ")) forms.push(f.slice(9), `m. ${f.slice(9)}`);
  return [...new Set([...forms, ...forms.map((f) => `de ${f}`), ...(n.het ? forms.map((f) => `het ${f}`) : [])])];
}

/** Neutrale ids (n1, n2, ...) in een vaste, gehusselde volgorde: plaats en id verraden niets. */
export function neutral<T extends { label: string }>(items: T[], seed: string): (T & Option)[] {
  return shuffle(items, rng(hash(seed))).map((item, i) => ({ ...item, id: `n${i + 1}` }));
}

const strip = (regionId: string) => regionId.replace(/\.[LR]$/, "");
const shapesOf = (p: Pictured, prefix: string) => (p.shapes ?? [p.key]).map((s) => `${prefix}${s}`);

export function atlas(input: {
  target: LearningTarget; p: Pictured; prefix: string; media: Map<string, Media>; soort: string; sourceIds: string[];
  /** Naam bij een vlak, voor de uitleg na een verwisseling. */
  names: Map<string, string>;
}): Question[] {
  const { target, p, prefix, media, soort, names } = input;
  if (!p.views) return [];
  const shapes = shapesOf(p, prefix);
  // Beelden met één kant bestaan links en rechts; afwisselend gebruikt.
  const pick = (view: string, i: number) => media.get(view) ?? media.get(`${view}.${(hash(p.key) + i) % 2 ? "L" : "R"}`)!;
  const on = (m: Media) => m.regions.map((r) => r.id).filter((id) => shapes.includes(strip(id)));
  /** Markeert één kant: die het best te zien is. */
  const oneSide = (m: Media) => {
    const shown = m.regions.filter((r) => shapes.includes(strip(r.id)));
    const sizeOf = (side: string) => shown.filter((r) => r.id.endsWith(side)).reduce((sum, r) => sum + r.area, 0);
    const side = sizeOf(".L") + sizeOf(".R") === 0 ? "" : sizeOf(".L") >= sizeOf(".R") ? ".L" : ".R";
    return shown.map((r) => r.id).filter((id) => id.endsWith(side));
  };
  const spot = (m: Media, prompt: string): HotspotStep => ({
    id: "plek", kind: "hotspot", prompt, mediaId: m.id, accepted: on(m),
    errors: {
      "*": `Dit is een andere structuur. ${p.kenmerk}`,
      ...Object.fromEntries(m.regions.filter((r) => !shapes.includes(strip(r.id)) && names.has(strip(r.id))).map((r) => [r.id, `Je wees ${names.get(strip(r.id))} aan. ${p.kenmerk}`])),
    },
  });
  const base = {
    version: 1, buildingId: target.buildingId, targetId: target.id, modeId: "01" as const, explanation: p.kenmerk, examReady: true, textOnly: false,
    sourceIds: input.sourceIds, reviewStatus: "draft" as const,
  };
  const first = pick(p.views[0], 0);
  const second = pick(p.views[1] ?? p.views[0], 1);
  const several = shapes.length > 1;
  const questions: Question[] = [
    { ...base, id: `${target.id}.wijs`, difficulty: 1, stem: several ? `Wijs een deel van ${the(p)} aan.` : `Wijs ${the(p)} aan.`, steps: [spot(first, "Kies de plek in beeld en bevestig.")] },
    {
      ...base, id: `${target.id}.benoem`, difficulty: 2, stem: `Welke ${soort} is gemarkeerd?`, mediaId: second.id, highlight: oneSide(second),
      steps: [{ id: "naam", kind: "text", prompt: "Typ de Nederlandse of Latijnse naam. Links of rechts hoeft er niet bij.", accepted: spellings(p), errors: { "*": `Dit is niet de gemarkeerde ${soort}. ${p.kenmerk}` } }],
    },
  ];
  if (p.views[1]) questions.push({
    ...base, id: `${target.id}.draai`, difficulty: 2, stem: `Bekijk de gemarkeerde ${soort} en zoek dezelfde ${soort} op in een ander aanzicht.`, mediaId: first.id, highlight: oneSide(first),
    steps: [spot(second, `Wijs dezelfde ${soort} aan. Links en rechts tellen allebei als ze in beeld zijn.`)],
  });
  return questions;
}

/** Keten van links naar rechts; `chain` bevat per kolom het goede antwoord en de afleiders. */
export function chain(input: { id: string; seed: string; prompt: string; columns: { good: string; wrong: { label: string; why?: string }[] }[]; explain: string }): GraphStep {
  const nodes = input.columns.flatMap((c, column) =>
    neutral([{ label: c.good, good: true, why: "" }, ...c.wrong.map((w) => ({ label: w.label, good: false, why: w.why ?? "" }))], `${input.seed}.${column}`)
      .map((n) => ({ ...n, id: `k${column + 1}${n.id}`, column })));
  const good = nodes.filter((n) => n.good);
  const errors: Record<string, string> = { "*": input.explain };
  for (const n of nodes) if (n.why && n.column > 0) for (const from of nodes.filter((x) => x.column === n.column - 1)) errors[`${from.id}>${n.id}`] = n.why;
  return {
    id: input.id, kind: "graph", prompt: input.prompt, directed: true, errors,
    nodes: nodes.map(({ id, label, column }) => ({ id, label, column })),
    accepted: [good.slice(1).map((n, i): [string, string] => [good[i].id, n.id])],
  };
}

export function predict(input: { id: string; seed: string; prompt: string; vars: [string, Direction][]; explain: string }): PredictStep {
  const vars = neutral(input.vars.map(([label, direction]) => ({ label, direction })), input.seed);
  return {
    id: input.id, kind: "predict", prompt: input.prompt, variables: vars.map(({ id, label }) => ({ id, label })),
    accepted: Object.fromEntries(vars.map((v) => [v.id, [v.direction]])), errors: { "*": input.explain },
  };
}
