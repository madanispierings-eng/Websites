import { NEEDED, passMark, ROUNDS, roundSize, STEPS, targetSeconds } from "./ladder";
import { parts } from "./parts";
import type { PartId } from "./types";

/** One finished practice round; `seconds` counts the answering only, not the reading of the explanation. */
export type RoundResult = { part: PartId; step: number; round: number; correct: number; seconds: number; at: string };

/** Questions per part on a practice day. */
export const DAILY = 50;

export const inTime = (r: RoundResult) => r.seconds <= targetSeconds(r.part, r.step) * roundSize(r.part);
export const passed = (r: RoundResult) => r.correct >= passMark(r.part) && inTime(r);
const flawless = (r: RoundResult) => r.correct === roundSize(r.part) && inTime(r);

/** The rounds of a step that count, and whether the step is done. */
export function stepState(part: PartId, step: number, all: RoundResult[]) {
  const own = all.filter((r) => r.part === part && r.step === step);
  const good = new Set(own.filter(passed).map((r) => r.round)).size;
  return { played: new Set(own.map((r) => r.round)).size, good, done: good >= NEEDED || own.some(flawless) };
}

export function openStep(part: PartId, all: RoundResult[]) {
  let step = 1;
  while (step < STEPS && stepState(part, step, all).done) step++;
  return step;
}
export const mastered = (part: PartId, all: RoundResult[]) => openStep(part, all) === STEPS && stepState(part, STEPS, all).done;

/** The first round of the step that has not been played yet, so the questions are always new. */
export function nextRound(part: PartId, step: number, all: RoundResult[]) {
  const seen = new Set(all.filter((r) => r.part === part && r.step === step).map((r) => r.round));
  let round = 1;
  while (seen.has(round)) round++;
  return round;
}

const dutch = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" });
const dayOf = (iso: string) => dutch.format(new Date(iso));
const shift = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

export const todayCount = (part: PartId, all: RoundResult[], today: string) =>
  all.filter((r) => r.part === part && dayOf(r.at) === today).length * roundSize(part);

/** Days in a row with at least one round; today still open does not break it. */
export function streak(all: RoundResult[], today: string) {
  const days = new Set(all.map((r) => dayOf(r.at)));
  let n = 0, d = days.has(today) ? today : shift(today, -1);
  while (days.has(d)) { n++; d = shift(d, -1); }
  return n;
}

/** Four parts one day, the other four the next, so every part returns within two days. */
export function partsOfDay(today: string) {
  const odd = Math.round(Date.parse(`${today}T00:00:00Z`) / 86400000) % 2;
  return parts.filter((_, i) => i % 2 === odd);
}
export const totalQuestions = parts.reduce((t, p) => t + STEPS * ROUNDS * roundSize(p.id), 0);
