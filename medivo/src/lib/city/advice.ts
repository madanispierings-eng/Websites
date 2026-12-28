import { buyStatus } from "./actions";
import { ancestry, buildings, getBuilding } from "./catalog";
import { isPlayable, playableTargets, targetsOf, type ContentIndex } from "./content";
import { factorOf, knowledgeEntitlement, MIN_ROUND_FOR_REPEATS, priceOf } from "./economy";
import { coverageOf, knownTargets } from "./knowledge";
import { isDue } from "./review";
import type { LearningTarget, Save, Session } from "./types";

/** Hoogstens drie logische aankopen: eerst wat nu kan, dan het goedkoopst, in catalogusvolgorde. */
export function suggestions(save: Save, c: ContentIndex, max = 3) {
  return buildings
    .map((b) => ({ b, st: buyStatus(save, c, b.id) }))
    .filter(({ st }) => st.state === "koopbaar" || st.state === "sparen")
    .sort((x, y) => x.st.missingCoins - y.st.missingCoins || x.st.price - y.st.price)
    .slice(0, max);
}

/** Het gekozen spaardoel, anders het eerste logische vervolggebouw. */
export function currentGoal(save: Save, c: ContentIndex): string | null {
  const chosen = save.goalBuildingId;
  if (chosen && !save.buildings[chosen]) return chosen;
  return suggestions(save, c, 1)[0]?.b.id ?? null;
}

/** Welk gebouw in de keten naar het doel nu als eerste gekocht moet worden. */
export const nextStep = (save: Save, goal: string) => ancestry(goal).find((id) => !save.buildings[id]) ?? goal;

export interface GapPlan {
  missing: number;
  /** Zoveel nieuwe begrippen in één gebouw zijn genoeg; null als er te weinig over zijn. */
  fresh: { buildingId: string; count: number } | null;
  /** Zoveel bekende begrippen opnieuw goed; null als dat in één ronde niet kan. */
  repeat: { buildingId: string; count: number } | null;
}
/** Kortste manieren om een tekort weg te oefenen, alleen als er genoeg geschikte begrippen zijn. */
export function gapPlan(save: Save, c: ContentIndex, buildingId: string): GapPlan {
  const missing = Math.max(0, priceOf(buildingId) - save.balance);
  if (!missing) return { missing, fresh: null, repeat: null };
  let fresh: GapPlan["fresh"] = null;
  let repeat: GapPlan["repeat"] = null;
  for (const id of Object.keys(save.buildings)) {
    if (!isPlayable(c, id)) continue;
    const known = knownTargets(save, c, id);
    const open = playableTargets(c, id).filter((t) => t.core && !known.has(t.id));
    const paid = save.rewards[id]?.paidKnowledgeEntitlement ?? 0;
    const now = new Set(known);
    for (const [i, t] of open.entries()) {
      now.add(t.id);
      if (knowledgeEntitlement(id, now.size, coverageOf(c, id, now).spread) - paid < missing) continue;
      if (!fresh || i + 1 < fresh.count) fresh = { buildingId: id, count: i + 1 };
      break;
    }
    const count = Math.max(MIN_ROUND_FOR_REPEATS, Math.ceil(missing / factorOf(id)));
    if (known.size >= count && (!repeat || count < repeat.count)) repeat = { buildingId: id, count };
  }
  return { missing, fresh, repeat };
}

export const dueTargets = (save: Save, c: ContentIndex, now: string, buildingId?: string): LearningTarget[] =>
  Object.values(save.progress).filter((p) => isDue(p, now) && save.buildings[p.buildingId] && (!buildingId || p.buildingId === buildingId))
    .sort((a, b) => (a.nextReviewAt! < b.nextReviewAt! ? -1 : 1))
    .flatMap((p) => c.targets.get(p.targetId) ?? []).filter((t) => c.questionsByTarget.has(t.id));

export const openMistakes = (save: Save, c: ContentIndex, buildingId?: string): LearningTarget[] =>
  Object.values(save.progress).filter((p) => p.open && (!buildingId || p.buildingId === buildingId)).flatMap((p) => c.targets.get(p.targetId) ?? []);

export interface PartScore { buildingId: string; scope: string; title: string; correct: number; total: number }
/** Uitslag per onderdeel, alleen eerste pogingen. */
export function partScores(s: Session, c: ContentIndex): PartScore[] {
  const out = new Map<string, PartScore>();
  for (const slot of s.slots) {
    const a = s.attempts[slot.slotId];
    const t = c.targets.get(slot.targetId);
    if (slot.isCorrection || !a || !t || a.verdict === "onbeoordeelbaar") continue;
    const scope = `part:${t.buildingId}:${t.part}`;
    const p = out.get(scope) ?? { buildingId: t.buildingId, scope, title: t.partTitle, correct: 0, total: 0 };
    p.total++;
    if (a.verdict === "zelfstandig") p.correct++;
    out.set(scope, p);
  }
  return [...out.values()];
}
/** Zwakste onderdeel, pas vanaf drie pogingen; anders is het geen patroon. */
export function weakestPart(scores: PartScore[]): { weak: PartScore; strong: PartScore | null } | null {
  const fair = scores.filter((p) => p.total >= 3).sort((a, b) => a.correct / a.total - b.correct / b.total);
  const weak = fair[0];
  if (!weak || weak.correct === weak.total) return null;
  const strong = fair[fair.length - 1];
  return { weak, strong: strong !== weak && strong.correct > weak.correct ? strong : null };
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export interface Hits { buildings: string[]; targets: LearningTarget[] }
/** Zoekt in gebouwen, gebieden en begrippen; exacte namen eerst. */
export function search(c: ContentIndex | null, query: string, limit = 12): Hits {
  const q = fold(query);
  if (q.length < 2) return { buildings: [], targets: [] };
  const found = buildings.filter((b) => fold(b.title).includes(q) || b.regions.some((r) => fold(r.title).includes(q))).map((b) => b.id);
  const scored: [number, LearningTarget][] = [];
  if (c) for (const t of c.targets.values()) {
    const names = [t.nameNl, t.nameLa, ...t.aliases, t.partTitle].map(fold);
    const score = names.some((n) => n === q) ? 0 : names.some((n) => n.startsWith(q)) ? 1 : names.some((n) => n.includes(q)) ? 2 : 9;
    if (score < 9) scored.push([score, t]);
  }
  return { buildings: found.slice(0, limit), targets: scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map((x) => x[1]) };
}

export const totalOf = (c: ContentIndex, id: string) => targetsOf(c, id).filter((t) => t.core).length || getBuilding(id).coreTargets;
