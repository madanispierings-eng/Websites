import { targetsOf, playableTargets, type ContentIndex } from "./content";
import { isDue } from "./review";
import { rng, shuffle } from "./random";
import type { LearningTarget, Question, RoundFilter, RoundType, Save, Slot } from "./types";

/** Is er een opdracht die deze speler nu kan maken, in de gekozen spelvorm en zonder beeld als dat is ingesteld? */
export const hasUsable = (c: ContentIndex, targetId: string, save?: Save, modeId?: string) =>
  (c.questionsByTarget.get(targetId) ?? []).some((q) => (!modeId || q.modeId === modeId) && (!save?.settings.textOnly || q.textOnly));

/** Alle begrippen in de selectie, elk hooguit één keer. Een filter voegt nooit stilletjes iets toe. */
export function targetsInFilter(c: ContentIndex, filter: RoundFilter, save?: Save): LearningTarget[] {
  const seen = new Map<string, LearningTarget>();
  for (const id of filter.buildingIds) for (const t of playableTargets(c, id)) {
    if (filter.targetIds && !filter.targetIds.includes(t.id)) continue;
    if (filter.side && t.side !== filter.side) continue;
    if (filter.scopes.length && !filter.scopes.some((s) => inScope(t, s))) continue;
    if (!hasUsable(c, t.id, save, filter.modeId)) continue;
    if (filter.onlyNew && save?.progress[t.id]?.firstIndependentSuccessAt) continue;
    seen.set(t.id, t);
  }
  return [...seen.values()];
}

export function inScope(t: LearningTarget, scope: string): boolean {
  if (scope.startsWith("tag:")) return t.tags.includes(scope.slice(4));
  if (scope.startsWith("part:")) {
    const part = scope.slice(5 + t.buildingId.length + 1);
    return scope.startsWith(`part:${t.buildingId}:`) && (t.part === part || t.part.startsWith(`${part}.`));
  }
  return t.regionId === scope;
}

/** Boom onder een gebouw: gebied → onderdeel, met aantallen. */
export function filterTree(c: ContentIndex, buildingId: string, regions: { id: string; title: string }[]) {
  const targets = targetsOf(c, buildingId);
  return regions.map((r) => {
    const own = targets.filter((t) => t.regionId === r.id);
    const parts = new Map<string, { scope: string; title: string; count: number }>();
    for (const t of own) {
      const p = parts.get(t.part) ?? { scope: `part:${buildingId}:${t.part}`, title: t.partTitle, count: 0 };
      p.count++;
      parts.set(t.part, p);
    }
    return { ...r, count: own.length, parts: [...parts.values()] };
  });
}

/** Tien vragen: 4 verschuldigd, 3 zwak, 2 nieuw, 1 eerder goed; tekorten worden binnen de selectie aangevuld. */
export function pickPracticeTargets(save: Save, candidates: LearningTarget[], count: number, type: RoundType, now: string, seed: number): LearningTarget[] {
  const random = rng(seed);
  const p = (t: LearningTarget) => save.progress[t.id];
  const due = candidates.filter((t) => p(t) && isDue(p(t), now)).sort((a, b) => (p(a).nextReviewAt! < p(b).nextReviewAt! ? -1 : 1));
  if (type === "herhalen") return due.slice(0, count);
  const weak = shuffle(candidates.filter((t) => p(t)?.open), random);
  if (type === "fouten") return weak.slice(0, count);
  const fresh = shuffle(candidates.filter((t) => !p(t)?.firstIndependentSuccessAt && !p(t)?.open), random);
  const known = shuffle(candidates.filter((t) => p(t)?.firstIndependentSuccessAt && !p(t)?.open), random);
  const picked = new Map<string, LearningTarget>();
  const take = (list: LearningTarget[], n: number) => {
    for (const t of list) {
      if (n <= 0 || picked.size >= count) return;
      if (picked.has(t.id)) continue;
      picked.set(t.id, t);
      n--;
    }
  };
  take(due, Math.round(count * 0.4));
  take(weak, Math.round(count * 0.3));
  take(fresh, Math.round(count * 0.2));
  take(known, Math.max(1, Math.round(count * 0.1)));
  // Aanvullen: eerst nieuw (ontdekken loont), dan zwak, verschuldigd en bekend.
  for (const list of [fresh, weak, due, known]) take(list, count);
  return shuffle([...picked.values()], random);
}

/** Kiest een variant; bij voorkeur een andere dan de vorige keer. */
export function pickQuestion(c: ContentIndex, targetId: string, options: { avoid?: string[]; textOnly?: boolean; modeId?: string; first?: boolean; random: () => number }): Question | null {
  const all = c.questionsByTarget.get(targetId) ?? [];
  let pool = options.modeId ? all.filter((q) => q.modeId === options.modeId) : all;
  if (options.textOnly) pool = pool.filter((q) => q.textOnly);
  // De Regelkamer speelt een doorgerekend scenario af; de tekstvariant is er voor wie geen beeld gebruikt.
  if (options.modeId === "03" && !options.textOnly && pool.some((q) => q.figures?.length)) pool = pool.filter((q) => q.figures?.length);
  if (!pool.length) return null;
  if (options.first) {
    // Eerste kennismaking: liever één stap met beeld dan een beschrijving of een lange opdracht.
    const seen = pool.filter((q) => !q.textOnly);
    const short = seen.filter((q) => q.steps.length === 1);
    pool = short.length ? short : seen.length ? seen : pool;
  }
  const other = pool.filter((q) => !options.avoid?.includes(q.id));
  const from = other.length ? other : pool;
  return from[Math.floor(options.random() * from.length)];
}

const isPlainChoice = (q: Question) => q.steps.every((s) => s.kind === "choice" || s.kind === "multi");
export const MAX_EXAM_CHOICE_SHARE = 0.4;

/** Vaste verdeling voor de grote proeve: elk kernbegrip één opdracht, hooguit 40% gewone meerkeuze waar dat kan. */
export function pickExamQuestions(c: ContentIndex, buildingId: string, seed: number, textOnly = false): Question[] {
  const random = rng(seed);
  const core = shuffle(targetsOf(c, buildingId).filter((t) => t.core), random);
  let choicesLeft = Math.floor(core.length * MAX_EXAM_CHOICE_SHARE);
  const pools = core.map((t) => {
    const ready = (c.questionsByTarget.get(t.id) ?? []).filter((q) => q.examReady && (!textOnly || q.textOnly));
    return { active: ready.filter((q) => !isPlainChoice(q)), plain: ready.filter(isPlainChoice) };
  });
  choicesLeft -= pools.filter((p) => !p.active.length).length;
  return pools.map(({ active, plain }) => {
    const useChoice = !active.length || (plain.length > 0 && choicesLeft > 0 && random() < 0.35);
    if (useChoice && active.length) choicesLeft--;
    const pool = useChoice ? plain : active;
    const q = pool[Math.floor(random() * pool.length)];
    if (!q) throw new Error("Niet elk kernbegrip heeft een toetsvraag");
    return q;
  });
}

export function makeSlot(q: Question, slotId: string, random: () => number, correction?: string): Slot {
  const optionOrder: Slot["optionOrder"] = {};
  for (const s of q.steps) {
    if (s.kind === "choice" || s.kind === "multi") optionOrder[s.id] = shuffle(s.options.map((o) => o.id), random);
    if (s.kind === "order" || s.kind === "classify") {
      const ids = s.items.map((o) => o.id);
      let mixed = shuffle(ids, random);
      // Een volgorde die toevallig al goed ligt, zou het antwoord weggeven.
      if (s.kind === "order" && mixed.length > 1 && s.before.every(([a, b]) => mixed.indexOf(a) < mixed.indexOf(b))) mixed = [...mixed].reverse();
      optionOrder[s.id] = mixed;
    }
  }
  return {
    slotId, buildingId: q.buildingId, questionId: q.id, questionVersion: q.version, targetId: q.targetId, optionOrder,
    isCorrection: Boolean(correction), ...(correction ? { corrects: correction } : {}),
  };
}
