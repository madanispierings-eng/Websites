import { getBuilding, START_BUILDING } from "./catalog";
import { examReadiness, isPlayable, type ContentIndex } from "./content";
import { factorOf, FIRST_PURCHASE_FLOOR, knowledgeEntitlement, MIN_ROUND_FOR_REPEATS } from "./economy";
import { evaluate } from "./evaluate";
import { coverageOf, knownTargets, reachableLevel, SPACED_DAYS } from "./knowledge";
import { rng, shuffle } from "./random";
import { emptyProgress, recordAttempt } from "./review";
import { emptyReward, MAX_CLOCK_MINUTES } from "./save";
import { makeSlot, pickExamQuestions, pickPracticeTargets, pickQuestion, targetsInFilter } from "./selection";
import type { BuildingPayout, LearningTarget, LedgerEntry, Question, Result, RoundFilter, RoundType, Save, Session, SessionResult, Slot, TaskResponse } from "./types";

export interface Ctx { content: ContentIndex; now: string; id: () => string; seed: () => number }

export const EXAM_BLOCK = 20;
const KEEP_SESSIONS = 40;
const NO_HELP = "In deze ronde kun je geen aanwijzing gebruiken.";
const NO_TEXT = "Voor deze selectie bestaat nog geen tekstvariant. Zet beeldvragen aan bij Profiel.";
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
/** Proeve en Oefenmix: geen hulp en geen herkansing, het oordeel volgt pas na inleveren. */
const judgedLater = (s: Session) => s.type === "proeve" || s.feedback === "achteraf";
const isOpen = (s: Session | undefined) => s?.status === "actief" || s?.status === "gepauzeerd";

/** De vraag zoals hij getrokken is. Een andere versie geldt als vervallen: een oud antwoord past niet bij een nieuwe sleutel. */
export const questionOf = (c: ContentIndex, slot: Slot): Question | null => {
  const q = c.questions.get(slot.questionId);
  return q?.version === slot.questionVersion ? q : null;
};
export const openExam = (save: Save, buildingId: string) =>
  Object.values(save.sessions).find((s) => s.type === "proeve" && s.buildingIds[0] === buildingId && isOpen(s)) ?? null;

/** Bij elke statuswissel: hoogstens één actieve ronde; andere open rondes staan gepauzeerd. */
function activate(save: Save, session: Session): Save {
  const sessions = { ...save.sessions };
  for (const s of Object.values(sessions)) if (s.status === "actief" && s.id !== session.id) sessions[s.id] = { ...s, status: "gepauzeerd" };
  sessions[session.id] = session;
  const done = Object.values(sessions).filter((s) => !isOpen(s)).sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
  for (const old of done.slice(KEEP_SESSIONS)) delete sessions[old.id];
  return { ...save, sessions, activeSessionId: isOpen(session) ? session.id : null };
}

/** Verdeelt een mix zo gelijk mogelijk over de gekozen gebouwen. */
export function splitEvenly(total: number, available: number[]): number[] {
  const out = available.map(() => 0);
  let left = Math.min(total, available.reduce((a, b) => a + b, 0));
  while (left > 0) for (let i = 0; i < out.length && left > 0; i++) if (out[i] < available[i]) { out[i]++; left--; }
  return out;
}

/** Een mix met `feedback: "achteraf"` is een Oefenmix; alleen die mag één gebouw en een klok (in minuten) hebben. */
export function startRound(save: Save, ctx: Ctx, input: { type: Exclude<RoundType, "proeve">; filter: RoundFilter; count: number; feedback?: "achteraf"; clock?: number }): Result {
  const { filter, type, feedback, clock } = input;
  if (feedback && type !== "mix") return fail("Uitslag achteraf kan alleen in een Oefenmix.");
  if (clock !== undefined && (!feedback || !Number.isInteger(clock) || clock < 1 || clock > MAX_CLOCK_MINUTES)) return fail("Deze klok kan niet bij deze ronde.");
  if (filter.buildingIds.some((b) => !save.buildings[b])) return fail("Dit gebouw staat nog niet in je stad.");
  if (type === "mix" && (filter.buildingIds.length < (feedback ? 1 : 2) || filter.buildingIds.length > 5)) return fail(feedback ? "Kies één tot vijf gebouwen voor een Oefenmix." : "Kies twee tot vijf gebouwen voor een mix.");
  const seed = ctx.seed();
  const candidates = targetsInFilter(ctx.content, filter, save);
  let picked: LearningTarget[];
  if (type === "mix") {
    const groups = filter.buildingIds.map((b) => candidates.filter((t) => t.buildingId === b));
    const shares = splitEvenly(input.count, groups.map((g) => g.length));
    picked = groups.flatMap((g, i) => pickPracticeTargets(save, g, shares[i], type, ctx.now, seed + i));
    // Door elkaar, zodat een aflopende klok niet steeds hetzelfde gebouw treft.
    if (feedback) picked = shuffle(picked, rng(seed ^ 0x2545f491));
  } else picked = pickPracticeTargets(save, candidates, input.count, type, ctx.now, seed);
  if (!picked.length && save.settings.textOnly && targetsInFilter(ctx.content, filter, { ...save, settings: { ...save.settings, textOnly: false } }).length) return fail(NO_TEXT);
  if (!picked.length) return fail(type === "herhalen" ? "Er staat nu niets klaar om te herhalen." : type === "fouten" ? "Je foutenlijst is leeg voor deze selectie." : "Er zijn geen vragen in deze selectie.");

  const random = rng(seed ^ 0x9e3779b9);
  const id = ctx.id();
  const slots: Slot[] = [];
  for (const t of picked) {
    const last = save.progress[t.id]?.lastQuestionId;
    const q = pickQuestion(ctx.content, t.id, { avoid: last ? [last] : [], textOnly: save.settings.textOnly, modeId: filter.modeId, first: !save.progress[t.id], random });
    if (q) slots.push(makeSlot(q, `${id}:${slots.length}`, random));
  }
  if (!slots.length) return fail(NO_TEXT);
  const session = makeSession(ctx, id, type, filter, seed, slots);
  if (feedback) session.feedback = feedback;
  if (clock !== undefined) session.clock = { minutes: clock, leftMs: clock * 60_000 };
  return { ok: true, value: activate({ ...save, freeTreeAvailable: save.freeTreeAvailable }, session) };
}

function makeSession(ctx: Ctx, id: string, type: RoundType, filter: RoundFilter, seed: number, slots: Slot[]): Session {
  return {
    id, type, buildingIds: filter.buildingIds, edition: Object.fromEntries(filter.buildingIds.map((b) => [b, ctx.content.packs.get(b)?.edition ?? ""])),
    filter, seed, slots, attempts: {}, partial: null, cursor: 0, status: "actief", startedAt: ctx.now, savedAt: ctx.now, result: null,
  };
}

export function startExam(save: Save, ctx: Ctx, buildingId: string): Result {
  if (!save.buildings[buildingId]) return fail("Dit gebouw staat nog niet in je stad.");
  const open = openExam(save, buildingId);
  if (open) return resumeSession(save, ctx, open.id);
  const ready = examReadiness(ctx.content, buildingId);
  if (!ready.ready) return fail(`De proeve gaat open zodra alle ${ready.total} begrippen een toetsvraag hebben (nu ${ready.covered}).`);
  const seed = ctx.seed();
  let questions: Question[];
  try { questions = pickExamQuestions(ctx.content, buildingId, seed, save.settings.textOnly); } catch { return fail("Nog niet elk begrip heeft een tekstvariant. Zet beeldvragen aan om de proeve te maken."); }
  const random = rng(seed ^ 0x51ed270b);
  const id = ctx.id();
  const slots = questions.map((q, i) => makeSlot(q, `${id}:${i}`, random));
  return { ok: true, value: activate(save, makeSession(ctx, id, "proeve", { buildingIds: [buildingId], scopes: [], side: null }, seed, slots)) };
}

export function resumeSession(save: Save, ctx: Ctx, sessionId: string): Result {
  const s = save.sessions[sessionId];
  if (!isOpen(s)) return fail("Deze ronde is al afgesloten.");
  return { ok: true, value: activate(save, { ...s, status: "actief", savedAt: ctx.now }) };
}
export function pauseSession(save: Save, ctx: Ctx, sessionId: string): Result {
  const s = save.sessions[sessionId];
  if (!isOpen(s)) return fail("Deze ronde is al afgesloten.");
  return { ok: true, value: { ...save, sessions: { ...save.sessions, [s.id]: { ...s, status: "gepauzeerd", savedAt: ctx.now } }, activeSessionId: save.activeSessionId === s.id ? null : save.activeSessionId } };
}
/**
 * Bewaart de resterende tijd die het scherm meldt. De klok loopt nooit terug, ook niet met twee tabbladen, en tijd
 * waarin de ronde dicht is telt niet mee. Op nul wordt de ronde meteen ingeleverd met wat er beantwoord is.
 */
export function tickClock(save: Save, ctx: Ctx, sessionId: string, leftMs: number): Result {
  const s = save.sessions[sessionId];
  if (!isOpen(s) || !s.clock || !Number.isFinite(leftMs)) return { ok: true, value: save };
  const left = Math.min(s.clock.leftMs, Math.max(0, Math.round(leftMs)));
  if (left === s.clock.leftMs && left > 0) return { ok: true, value: save };
  const next = { ...save, sessions: { ...save.sessions, [s.id]: { ...s, clock: { ...s.clock, leftMs: left }, savedAt: ctx.now } } };
  return left > 0 ? { ok: true, value: next } : completeSession(next, ctx, s.id);
}
/** Bewust stoppen zonder beloning. */
export function cancelSession(save: Save, ctx: Ctx, sessionId: string): Result {
  const s = save.sessions[sessionId];
  if (!isOpen(s)) return fail("Deze ronde is al afgesloten.");
  const next = activate(save, { ...s, status: "geannuleerd", savedAt: ctx.now, partial: null });
  return { ok: true, value: { ...next, activeSessionId: save.activeSessionId === s.id ? null : save.activeSessionId } };
}

/** Bewaart een halve handeling, zodat herladen niets kost. Al vastgelegde stappen liggen vast. */
export function savePartial(save: Save, ctx: Ctx, sessionId: string, partial: Session["partial"]): Result {
  const s = save.sessions[sessionId];
  if (!isOpen(s) || !partial || s.attempts[partial.slotId]) return { ok: true, value: save };
  if (partial.assisted && s.feedback) return fail(NO_HELP);
  const old = s.partial?.slotId === partial.slotId ? s.partial : null;
  const response = { ...partial.response };
  for (const step of old?.lockedSteps ?? []) response[step] = old!.response[step];
  const merged = { ...partial, response, lockedSteps: [...new Set([...(old?.lockedSteps ?? []), ...partial.lockedSteps])], assisted: partial.assisted || Boolean(old?.assisted) };
  return { ok: true, value: { ...save, sessions: { ...save.sessions, [s.id]: { ...s, partial: merged, savedAt: ctx.now } } } };
}

/** Legt één antwoord vast. Een tweede inzending voor dezelfde opdracht verandert niets. */
export function answerSlot(save: Save, ctx: Ctx, input: { sessionId: string; slotId: string; response: TaskResponse; assisted: boolean; skipped?: boolean }): Result {
  const s = save.sessions[input.sessionId];
  if (!isOpen(s)) return fail("Deze ronde is al afgesloten.");
  const index = s.slots.findIndex((x) => x.slotId === input.slotId);
  if (index < 0) return fail("Deze opdracht hoort niet bij de ronde.");
  if (s.attempts[input.slotId]) return { ok: true, value: save };
  if (s.clock?.leftMs === 0) return fail("De tijd is om. Lever je ronde in.");
  if (input.assisted && s.feedback) return fail(NO_HELP);
  const slot = s.slots[index];
  const question = questionOf(ctx.content, slot);
  if (!question) return fail("Deze opdracht bestaat niet meer. Vervang hem om verder te gaan.");
  const response = { ...input.response };
  if (s.partial?.slotId === slot.slotId) for (const step of s.partial.lockedSteps) response[step] = s.partial.response[step];
  const assisted = !judgedLater(s) && (input.assisted || (s.partial?.slotId === slot.slotId && s.partial.assisted));
  const { verdict } = evaluate(question, response, { assisted });
  const attempts = { ...s.attempts, [slot.slotId]: { slotId: slot.slotId, response, verdict, assisted, skipped: Boolean(input.skipped), at: ctx.now } };

  let slots = s.slots;
  if (!judgedLater(s) && !slot.isCorrection && verdict === "fout") {
    const random = rng(s.seed + index * 7919);
    const variant = pickQuestion(ctx.content, slot.targetId, { avoid: [slot.questionId], textOnly: save.settings.textOnly, random });
    if (variant) {
      // Na twee tot vier andere vragen; bij een korte ronde vormt dit vanzelf een herstelblok aan het eind.
      const at = Math.min(s.slots.length, index + 3 + Math.floor(random() * 3));
      slots = [...s.slots.slice(0, at), makeSlot(variant, `${slot.slotId}:h`, random, slot.slotId), ...s.slots.slice(at)];
    }
  }
  const cursor = slots.findIndex((x) => !attempts[x.slotId]);
  return { ok: true, value: { ...save, sessions: { ...save.sessions, [s.id]: { ...s, slots, attempts, partial: null, cursor: cursor < 0 ? slots.length : cursor, savedAt: ctx.now } } } };
}

/** Onbruikbaar beeld of technische fout: gelijkwaardige variant, zonder scoreverlies. */
export function replaceSlot(save: Save, ctx: Ctx, sessionId: string, slotId: string): Result {
  const s = save.sessions[sessionId];
  if (!isOpen(s) || s.attempts[slotId]) return fail("Deze opdracht is al beantwoord.");
  const slot = s.slots.find((x) => x.slotId === slotId);
  if (!slot) return fail("Deze opdracht hoort niet bij de ronde.");
  const options = (ctx.content.questionsByTarget.get(slot.targetId) ?? []).filter((q) => (q.id !== slot.questionId || q.version !== slot.questionVersion) && (s.type !== "proeve" || q.examReady));
  const random = rng(s.seed + 104729 + s.slots.indexOf(slot));
  const variant = options.find((q) => q.textOnly) ?? options[0];
  if (!variant) return fail(`Voor dit begrip is nog geen andere variant. Je ronde blijft bewaard.`);
  const slots = s.slots.map((x) => (x.slotId === slotId ? { ...makeSlot(variant, slotId, random), isCorrection: x.isCorrection, corrects: x.corrects } : x));
  return { ok: true, value: { ...save, sessions: { ...save.sessions, [s.id]: { ...s, slots, partial: null, savedAt: ctx.now } } } };
}

export interface Preview { knowledge: number; repeats: number }
/** Verwachte opbrengst als alle genoemde begrippen meteen goed gaan. */
export function expectedPayout(save: Save, c: ContentIndex, buildingId: string, targetIds: string[], exam: boolean): Preview {
  const known = knownTargets(save, c, buildingId);
  const merged = new Set([...known, ...targetIds.filter((id) => c.targets.get(id)?.core)]);
  const right = knowledgeEntitlement(buildingId, merged.size, coverageOf(c, buildingId, merged).spread);
  const repeats = exam || new Set(targetIds).size < MIN_ROUND_FOR_REPEATS ? 0 : targetIds.filter((id) => known.has(id)).length * factorOf(buildingId);
  return { knowledge: Math.max(0, right - (save.rewards[buildingId]?.paidKnowledgeEntitlement ?? 0)), repeats };
}

/** Boekt één keer per gebeurtenissleutel. */
export function book(save: Save, entry: Omit<LedgerEntry, "id" | "balance">): Save {
  if (entry.delta === 0 || save.ledger.some((l) => l.eventKey === entry.eventKey)) return save;
  const balance = save.balance + entry.delta;
  if (balance < 0) throw new Error("Saldo kan niet negatief worden");
  return { ...save, balance, ledger: [...save.ledger, { ...entry, id: save.ledger.length + 1, balance }] };
}

/**
 * Rondt een ronde af. Alles in één stap: status, voortgang, spreiding, niveau, kennisrecht, herhaalmunten en saldo.
 * Opnieuw aanroepen (dubbele tik, tweede tabblad) geeft de save ongewijzigd terug.
 */
export function completeSession(save: Save, ctx: Ctx, sessionId: string): Result {
  const s = save.sessions[sessionId];
  if (!s) return fail("Deze ronde bestaat niet.");
  if (s.status === "ingeleverd") return { ok: true, value: save };
  if (s.status === "geannuleerd") return fail("Deze ronde is geannuleerd.");
  const first = s.slots.filter((x) => !x.isCorrection);
  const answered = first.filter((x) => s.attempts[x.slotId]);
  if (s.type === "proeve" && answered.length < first.length) return fail(`Nog ${first.length - answered.length} vragen te gaan voordat je kunt inleveren.`);
  if (!answered.length && s.clock?.leftMs !== 0) return fail("Beantwoord eerst een vraag.");

  let next: Save = { ...save, progress: { ...save.progress }, rewards: { ...save.rewards }, buildings: { ...save.buildings } };
  const payouts: BuildingPayout[] = [];
  let perfectExam = false;
  const involved = [...new Set(answered.map((x) => x.buildingId))];

  for (const buildingId of involved) {
    const slots = answered.filter((x) => x.buildingId === buildingId);
    const knownBefore = knownTargets(save, ctx.content, buildingId);
    const correct = [...new Set(slots.filter((x) => s.attempts[x.slotId].verdict === "zelfstandig").map((x) => x.targetId))];
    for (const x of slots) {
      const a = s.attempts[x.slotId];
      if (a.verdict === "onbeoordeelbaar") continue;
      next.progress[x.targetId] = recordAttempt(next.progress[x.targetId] ?? emptyProgress(x.targetId, buildingId), a.verdict !== "fout", x.questionId, ctx.now, a.assisted);
    }
    const isCore = (id: string) => ctx.content.targets.get(id)?.core ?? false;
    const newTargets = correct.filter((id) => isCore(id) && !knownBefore.has(id));
    const eligible = s.type !== "proeve" && new Set(slots.map((x) => x.targetId)).size >= MIN_ROUND_FOR_REPEATS;
    // Een begrip dat in deze ronde nieuw was, is in dezelfde ronde nooit een herhaling.
    const repeatTargets = eligible ? correct.filter((id) => knownBefore.has(id)) : [];

    const cov = coverageOf(ctx.content, buildingId, knownTargets(next, ctx.content, buildingId));
    let reward = next.rewards[buildingId] ?? emptyReward(buildingId);
    const right = knowledgeEntitlement(buildingId, cov.known, cov.spread);
    const knowledgeCoins = Math.max(0, right - reward.paidKnowledgeEntitlement);
    const repeatCoins = repeatTargets.length * factorOf(buildingId);
    reward = { ...reward, paidKnowledgeEntitlement: Math.max(right, reward.paidKnowledgeEntitlement) };

    let examPassed = false;
    if (s.type === "proeve") {
      examPassed = coverageOf(ctx.content, buildingId, new Set(correct)).routeReady;
      const perfect = correct.length === getBuilding(buildingId).coreTargets;
      if (perfect) { perfectExam = true; reward.perfectExamAt ??= ctx.now; }
      if (!reward.bestExam || correct.length > reward.bestExam.correct) reward.bestExam = { correct: correct.length, total: slots.length, at: ctx.now };
    }
    const routeAchieved = cov.routeReady && !reward.routeAchievedAt;
    if (routeAchieved) { reward.routeAchievedAt = ctx.now; reward.routeVia = examPassed ? "proeve" : "verspreid"; }

    // Gespreide herhaalronde voor niveau 6.
    const owned = next.buildings[buildingId];
    const levelFive = owned?.levelReachedAt[5];
    if (levelFive && s.type !== "proeve" && !reward.spacedReviewPassedAt && slots.length >= 20 && Date.parse(ctx.now) - Date.parse(levelFive) >= SPACED_DAYS * 86_400_000
      && correct.length * 20 >= slots.length * 18 && slots.some((x) => ctx.content.questions.get(x.questionId)?.difficulty === 3)) reward.spacedReviewPassedAt = ctx.now;
    next.rewards[buildingId] = reward;

    const title = getBuilding(buildingId).title;
    next = book(next, { eventKey: `${s.id}:kennis:${buildingId}`, delta: knowledgeCoins, reason: `Nieuwe kennis in ${title}`, sessionId: s.id, buildingId, createdAt: ctx.now });
    next = book(next, { eventKey: `${s.id}:herhaal:${buildingId}`, delta: repeatCoins, reason: `Herhaling in ${title}`, sessionId: s.id, buildingId, createdAt: ctx.now });

    let topUp = 0;
    if (buildingId === START_BUILDING && routeAchieved && !next.firstPurchaseTopUpUsed) {
      const hasNext = Object.keys(next.buildings).some((b) => b !== START_BUILDING);
      if (!hasNext && next.balance < FIRST_PURCHASE_FLOOR) {
        topUp = FIRST_PURCHASE_FLOOR - next.balance;
        next = { ...book(next, { eventKey: "aanvulling:eerste-aankoop", delta: topUp, reason: "Aanvulling voor je eerste aankoop", sessionId: s.id, buildingId, createdAt: ctx.now }), firstPurchaseTopUpUsed: true };
      }
    }

    const levelBefore = owned?.knowledgeLevel ?? 1;
    const levelAfter = owned ? reachableLevel(cov, reward, owned.knowledgeLevel) : 1;
    if (owned && levelAfter > levelBefore) {
      const levelReachedAt = { ...owned.levelReachedAt };
      for (let l = levelBefore + 1; l <= levelAfter; l++) levelReachedAt[l as 2] ??= ctx.now;
      next.buildings = { ...next.buildings, [buildingId]: { ...owned, knowledgeLevel: levelAfter, levelReachedAt } };
    }
    payouts.push({ buildingId, newTargets, repeatTargets, knowledgeCoins, repeatCoins, topUp, routeAchieved, levelBefore, levelAfter });
  }

  const wrong = answered.filter((x) => s.attempts[x.slotId].verdict === "fout");
  const recoveredIds = new Set(s.slots.filter((x) => x.isCorrection && s.attempts[x.slotId]?.verdict === "zelfstandig").map((x) => x.corrects));
  const result: SessionResult = {
    correct: answered.filter((x) => s.attempts[x.slotId].verdict === "zelfstandig").length,
    total: s.feedback ? first.length : answered.length,
    ...(s.feedback ? { unanswered: first.length - answered.length } : {}),
    recovered: wrong.filter((x) => recoveredIds.has(x.slotId)).length,
    stillWrong: wrong.filter((x) => !recoveredIds.has(x.slotId)).length,
    assisted: answered.filter((x) => s.attempts[x.slotId].verdict === "met-hulp").length,
    coins: payouts.reduce((n, p) => n + p.knowledgeCoins + p.repeatCoins + p.topUp, 0),
    payouts, perfectExam,
  };
  const done: Session = { ...s, status: "ingeleverd", savedAt: ctx.now, partial: null, result };
  const active = save.activeSessionId === s.id ? null : save.activeSessionId;
  next = { ...activate(next, done), activeSessionId: active };
  return { ok: true, value: next };
}

export interface PartTally { buildingId: string; scope: string; title: string; correct: number; unanswered: number; total: number }
/** Uitsplitsing van een Oefenmix per onderdeel; niet beantwoorde vragen staan apart. */
export function partTally(s: Session, c: ContentIndex): PartTally[] {
  const out = new Map<string, PartTally>();
  for (const slot of s.slots) {
    const t = c.targets.get(slot.targetId);
    const a = s.attempts[slot.slotId];
    if (!t || slot.isCorrection || a?.verdict === "onbeoordeelbaar") continue;
    const scope = `part:${t.buildingId}:${t.part}`;
    const p = out.get(scope) ?? { buildingId: t.buildingId, scope, title: t.partTitle, correct: 0, unanswered: 0, total: 0 };
    p.total++;
    if (!a) p.unanswered++;
    else if (a.verdict === "zelfstandig") p.correct++;
    out.set(scope, p);
  }
  return [...out.values()].sort((a, b) => s.buildingIds.indexOf(a.buildingId) - s.buildingIds.indexOf(b.buildingId) || a.title.localeCompare(b.title, "nl"));
}

export { isPlayable };
