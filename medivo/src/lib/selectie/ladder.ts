import { components, exclusion, exclusionRules as ex, extraRules as xx, mirrors } from "./figures";
import { arithmetic, checking, halving, series, seriesKinds as sk, type SeriesRule, type SumKind } from "./numbers";
import { getPart, parts } from "./parts";
import { Rng } from "./rng";
import type { Level, PartId, SelQuestion, Tier } from "./types";
import { analogySet, relationSet } from "./words";

/** Ten steps per part, seven fixed rounds per step. */
export const STEPS = 10;
export const ROUNDS = 7;
export const roundSize = (part: PartId) => (part === "controleren" ? 25 : 10);
/** Right answers needed for a round to count. */
export const passMark = (part: PartId) => (part === "controleren" ? 23 : 8);
/** Rounds needed to open the next step; one round without a mistake is enough. */
export const NEEDED = 2;

const names: Record<PartId, string[]> = {
  rekenvaardigheid: ["Optellen en aftrekken", "Tafels en delen", "Grote getallen", "Kommagetallen optellen en aftrekken", "Kommagetallen vermenigvuldigen en delen", "Breuken optellen", "Breuken met een gat", "Breuken vermenigvuldigen en delen", "Kommagetallen met een gat", "Alles door elkaar"],
  componenten: ["Twee grote stukken", "Twee stukken, kleiner verschil", "Drie stukken", "Drie stukken, kleiner verschil", "Een vorm in een vorm", "Drie stukken, allebei de soorten", "Vier stukken", "Vier stukken met een vorm erin", "Vier stukken, klein verschil", "Alles door elkaar"],
  woordrelaties: ["Alledaagse woorden 1", "Alledaagse woorden 2", "Gewone woorden 1", "Gewone woorden 2", "Krantenwoorden 1", "Krantenwoorden 2", "Moeilijke woorden 1", "Moeilijke woorden 2", "Vaktaal en zeldzame woorden 1", "Vaktaal en zeldzame woorden 2"],
  cijferreeksen: ["Gelijke sprongen", "Vermenigvuldigen en delen", "Twee sprongen om en om", "Sprongen die groeien", "Keer en plus tegelijk", "Twee reeksen door elkaar", "Keer en plus om en om", "Som van de vorige twee", "Kwadraten en groeifactoren", "Alles door elkaar"],
  controleren: ["5 tekens", "5 tekens, sneller", "6 tekens", "6 tekens die op elkaar lijken", "7 tekens", "7 tekens, letters en cijfers", "8 tekens", "9 tekens", "10 tekens", "10 tekens op toptempo"],
  spiegelbeelden: ["Lijn met drie stukken", "Vorm met een wijzer", "Vormen op een lijn", "Lijn met vier stukken", "Vorm met extra tekens", "Vormen aan twee kanten", "Lijn met vijf stukken", "Vorm met een haak", "Drie vormen op een lijn", "Alles door elkaar"],
  woordanalogieen: ["Dagelijkse verbanden 1", "Dagelijkse verbanden 2", "Soort, groep en doel 1", "Soort, groep en doel 2", "Beroep, oorzaak en volgorde 1", "Beroep, oorzaak en volgorde 2", "Abstracte verbanden 1", "Abstracte verbanden 2", "Vaktaal 1", "Vaktaal 2"],
  exclusie: ["Aantal en plaats", "Vorm en hoek", "Overlap en volgorde", "Tegenover elkaar", "Totaal en richting", "Gedraaid of gespiegeld", "Aantallen vergelijken", "Hoeken tellen", "Snijpunten en draairichting", "Alles door elkaar"],
};
export const stepName = (part: PartId, step: number) => names[part][step - 1];

/** Time per question relative to our test pace. Easy questions must earn time for the hard ones; the last step is a little faster than the test. */
const pace = [1.1, 0.9, 0.9, 0.9, 0.95, 1, 1, 1, 1, 0.9];
const checkPace = [1.4, 1.2, 1.2, 1.15, 1.1, 1.05, 1, 1, 1, 0.9];
export function targetSeconds(part: PartId, step: number) {
  const p = getPart(part)!;
  return Math.round((p.minutes * 60 * (part === "controleren" ? checkPace : pace)[step - 1] * 2) / p.items) / 2;
}

const sums: SumKind[][] = [["add", "sub"], ["mul", "div"], ["gapSub", "bigMul"], ["decAdd", "decSub"], ["decMul", "decDiv"], ["fracAdd"], ["fracGap"], ["fracMul", "fracDiv"], ["decGap", "decDivGap", "order"]];
const rows: SeriesRule[][] = [[sk[1][0], sk[1][1]], [sk[1][2], halving], [sk[1][3]], [sk[2][0]], [sk[2][1]], [sk[2][2]], [sk[2][3], sk[3][5]], [sk[3][0], sk[3][4]], [sk[3][1], sk[3][2], sk[3][3]]];
const odd = [[ex[1][0], ex[1][2], xx.between], [ex[1][1], ex[1][3]], [xx.overlap, xx.middle], [ex[2][0], ex[2][2]], [ex[2][1], xx.arrow], [ex[2][3]], [ex[3][1], ex[2][1]], [ex[3][0], xx.corners, xx.total], [ex[3][2], ex[3][3]]];
const cuts = [[1, 0.14, 0], [1, 0.1, 0], [2, 0.12, 0], [2, 0.09, 0], [2, 0.1, 1], [2, 0.07, 0.5], [3, 0.09, 0], [3, 0.07, 1], [3, 0.06, 0.3], [3, 0.05, 0.5]];
const chars: [number, boolean][] = [[5, false], [5, false], [6, false], [6, false], [7, false], [7, true], [8, true], [9, true], [10, true], [10, true]];

const rough = (step: number): Level => (step <= 3 ? 1 : step <= 7 ? 2 : 3);
/** Mostly the new rule, with earlier ones mixed in so they stay fresh; step 10 mixes the hardest. */
const choose = <T>(rng: Rng, all: T[][], step: number): T[] =>
  step === 10 ? rng.pick(all.slice(4)) : step > 1 && rng.bool(0.25) ? rng.pick(all.slice(0, step - 1)) : all[step - 1];

function one(rng: Rng, part: PartId, step: number): SelQuestion {
  const lv = rough(step);
  switch (part) {
    case "rekenvaardigheid": return arithmetic(rng, lv, choose(rng, sums, step));
    case "cijferreeksen": return series(rng, lv, choose(rng, rows, step));
    case "exclusie": return exclusion(rng, lv, choose(rng, odd, step));
    case "controleren": { const [n, mixed] = chars[step - 1]; return checking(rng, step < 4 ? 1 : 3, { n, mixed }); }
    case "componenten": { const [c, gap, ring] = cuts[step - 1]; return components(rng, lv, { cuts: c, gap, ring }); }
    default: return mirrors(rng, lv, step === 10 ? undefined : [[0], [2], [1]][(step - 1) % 3]);
  }
}

const words = (part: PartId) => (part === "woordrelaties" ? relationSet : analogySet);
const isWords = (part: PartId) => part === "woordrelaties" || part === "woordanalogieen";
const clean = (q: SelQuestion): SelQuestion => ({
  part: q.part, level: q.level, prompt: q.prompt?.replace(/ - \?$/, "\u00a0-\u00a0?"), figure: q.figure, options: q.options, answer: q.answer,
  explain: q.explain[0].toUpperCase() + q.explain.slice(1),
});

/** Makes questions one by one and never the same one twice. */
function unique(rng: Rng, part: PartId, stepAt: (i: number) => number, n: number) {
  const seen = new Set<string>();
  return Array.from({ length: n }, (_, i) => {
    for (;;) {
      const q = one(rng, part, stepAt(i)), key = q.prompt ?? JSON.stringify(q.options);
      if (!seen.has(key)) { seen.add(key); return clean(q); }
    }
  });
}

const cache = new Map<string, SelQuestion[]>();
const figures = (part: PartId) => part === "componenten" || part === "spiegelbeelden" || part === "exclusie";

/**
 * The questions of one round: the same for everyone, so the server can mark a round again. After the seven
 * rounds of a step, further rounds simply bring new questions.
 */
export function roundQuestions(part: PartId, step: number, round: number): SelQuestion[] {
  const size = roundSize(part), block = Math.floor((round - 1) / ROUNDS), at = (round - 1) % ROUNDS;
  const base = parts.findIndex((p) => p.id === part) * 100003 + block * 7919;
  // Figures take the most work to draw, so only the round itself is made.
  if (figures(part)) return unique(new Rng(base + step * 331 + at * 17), part, () => step, size);
  const key = `${part}-${step}-${block}`, n = ROUNDS * size;
  let set = cache.get(key);
  if (!set) {
    if (isWords(part)) {
      // Two steps share a word list: the first takes one half, the second the other.
      const tier = Math.ceil(step / 2) as Tier;
      set = words(part)(new Rng(base + tier), tier, 2 * n).slice(step % 2 ? 0 : n, step % 2 ? n : 2 * n).map(clean);
    } else set = unique(new Rng(base + step * 331), part, () => step, n);
    cache.set(key, set);
  }
  return set.slice(at * size, (at + 1) * size);
}

/** A test: climbs from easy to hard, new for every seed. */
export function makeSet(part: PartId, n: number, seed: number, step?: number): SelQuestion[] {
  const rng = new Rng(seed), at = (i: number) => step ?? 1 + Math.floor((i / n) * STEPS);
  if (!isWords(part)) return unique(rng, part, at, n);
  const count = new Map<Tier, number>();
  for (let i = 0; i < n; i++) { const t = Math.ceil(at(i) / 2) as Tier; count.set(t, (count.get(t) ?? 0) + 1); }
  return [...count].flatMap(([t, k]) => words(part)(rng, t, k)).map(clean);
}
