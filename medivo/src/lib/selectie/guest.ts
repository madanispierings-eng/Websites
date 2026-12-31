import type { PartId } from "./types";
import type { RoundResult } from "./rounds";

/** Level 1 of every part is open without an account; these rounds stay on the device until there is one. */
export const GUEST_STEP = 1;
export const guestKey = "medivo-selectie-gast";
export type GuestRound = RoundResult & { answers: Record<number, number[]> };

export const guestRounds = (all: GuestRound[], part: PartId): RoundResult[] =>
  all.filter((r) => r.part === part).map(({ part, step, round, correct, seconds, at }) => ({ part, step, round, correct, seconds, at }));

/** Newest first and no more than a student can play on level 1 of all parts together. */
export const addGuestRound = (all: GuestRound[], r: GuestRound) => [r, ...all].slice(0, 80);
