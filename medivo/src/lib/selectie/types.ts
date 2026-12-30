/** One drawable stroke or shape; figures are plain SVG paths so they render identically everywhere. */
export type Mark = { d: string; fill?: boolean; w?: number };
export type Figure = { w: number; h: number; marks: Mark[] };

export type PartId =
  | "rekenvaardigheid" | "componenten" | "woordrelaties" | "cijferreeksen"
  | "controleren" | "spiegelbeelden" | "woordanalogieen" | "exclusie";

/** Rough difficulty used inside the generators; the student sees ten steps (see ladder.ts). */
export type Level = 1 | 2 | 3;
export type Tier = 1 | 2 | 3 | 4 | 5;
export type OptionContent = { text: string } | { fig: Figure };

export type SelQuestion = {
  /** "college" is a plain exam question from an education day. */
  part: PartId | "college";
  level: Level;
  /** Text above the options: the sum, the row, the analogy or the two strings to compare. */
  prompt?: string;
  /** The figure on the left (componenten, spiegelbeelden). */
  figure?: Figure;
  options: OptionContent[];
  /** Indexes of the right options: one, or two for componenten, spiegelbeelden and woordrelaties. */
  answer: number[];
  explain: string;
};

export const letters = ["a", "b", "c", "d", "e", "f"] as const;

export function isCorrect(q: Pick<SelQuestion, "answer">, given: number[] | undefined) {
  return !!given && given.length === q.answer.length && q.answer.every((a) => given.includes(a));
}
