import type { TargetProgress } from "./types";

/** Herhaling na 1, 3, 7, 14 en daarna steeds 30 dagen. */
export const REVIEW_DAYS = [1, 3, 7, 14, 30] as const;
const DAY = 86_400_000;
const plusDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY).toISOString();

export const emptyProgress = (targetId: string, buildingId: string): TargetProgress => ({
  targetId, buildingId, firstIndependentSuccessAt: null, attempts: 0, independentCorrect: 0, wrongCount: 0,
  assisted: 0, lastCorrect: null, lastAt: null, open: false, reviewStep: 0, nextReviewAt: null, lastQuestionId: null,
});

/** Begin van de kalenderdag van de speler: "morgen" is vanaf middernacht, niet na 24 uur. */
export const isDue = (p: TargetProgress, now: string) => p.nextReviewAt !== null && new Date(p.nextReviewAt).setHours(0, 0, 0, 0) <= Date.parse(now);

/** Verwerkt één eerste poging. Eerder oefenen dan gepland verschuift de planning niet. */
export function recordAttempt(p: TargetProgress, ok: boolean, questionId: string, now: string, assisted = false): TargetProgress {
  const next: TargetProgress = { ...p, attempts: p.attempts + 1, assisted: (p.assisted ?? 0) + (assisted ? 1 : 0), lastAt: now, lastQuestionId: questionId };
  // Goed met hulp is geen fout en ook geen zelfstandig succes: lijst en planning blijven zoals ze waren.
  if (ok && assisted) return next;
  next.lastCorrect = ok;
  if (!ok) return { ...next, wrongCount: p.wrongCount + 1, open: true, reviewStep: 0, nextReviewAt: plusDays(now, REVIEW_DAYS[0]) };
  next.independentCorrect += 1;
  next.open = false;
  if (!p.firstIndependentSuccessAt) return { ...next, firstIndependentSuccessAt: now, reviewStep: 0, nextReviewAt: plusDays(now, REVIEW_DAYS[0]) };
  if (!isDue(p, now)) return next;
  const step = Math.min(p.reviewStep + 1, REVIEW_DAYS.length - 1);
  return { ...next, reviewStep: step, nextReviewAt: plusDays(now, REVIEW_DAYS[step]) };
}
