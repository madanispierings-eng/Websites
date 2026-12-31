import { describe, expect, it } from "vitest";
import { chirality, components, pieceGap } from "@/lib/selectie/figures";
import { isCorrect, makeSet, parts } from "@/lib/selectie";
import { arithmetic, checking } from "@/lib/selectie/numbers";
import { Rng } from "@/lib/selectie/rng";
import { analogyBank, relationBank } from "@/lib/selectie/words";
import type { Level } from "@/lib/selectie/types";

const text = (o: unknown) => JSON.stringify(o);

describe("selectie: vragen", () => {
  it.each(parts.map((p) => [p.id, p] as const))("%s has NOA's answer format and unique options", (id, p) => {
    const nOptions = { rekenvaardigheid: 5, componenten: 6, woordrelaties: 4, cijferreeksen: 5, controleren: 2, spiegelbeelden: 6, woordanalogieen: 5, exclusie: 5 }[id];
    for (let seed = 1; seed <= 12; seed++) {
      const set = makeSet(id, p.items, seed * 977);
      expect(set).toHaveLength(p.items);
      for (const q of set) {
        expect(q.options).toHaveLength(nOptions);
        expect(q.answer).toHaveLength(p.pick);
        expect(new Set(q.options.map(text)).size).toBe(nOptions);
        expect(q.explain).not.toMatch(/NaN|undefined|Infinity/);
        expect(text(q)).not.toMatch(/NaN|null/);
      }
    }
  });

  it("gives the right answer for sums, checked independently", () => {
    const value = (s: string) => { const [n, d] = s.replace(",", ".").replace("−", "-").split("/").map(Number); return d ? n / d : n; };
    const calc = (s: string) => Function(`return (${s.replace(/(\d+)\/(\d+)/g, "($1/$2)").replace(/,/g, ".").replace(/×/g, "*").replace(/ : /g, " / ").replace(/−/g, "-")})`)() as number;
    const rng = new Rng(5);
    for (let i = 0; i < 6000; i++) {
      const q = arithmetic(rng, ((i % 3) + 1) as Level);
      const [l, r] = q.prompt!.split(" = ");
      const fits = q.options.filter((o) => {
        const v = `(${value((o as { text: string }).text)})`;
        return Math.abs(calc(l.replace("…", v)) - calc(r.replace("…", v))) < 1e-9;
      });
      expect(fits, q.prompt).toEqual([q.options[q.answer[0]]]);
    }
  });

  it("marks rows equal only when they are", () => {
    const rng = new Rng(9);
    for (let i = 0; i < 3000; i++) {
      const q = checking(rng, ((i % 3) + 1) as Level);
      const [a, b] = q.prompt!.split(" - ");
      expect(q.answer[0]).toBe(a === b ? 0 : 1);
    }
  });

  it("never lets a wrong figure be built from the pieces", () => {
    const rng = new Rng(3);
    for (let i = 0; i < 300; i++) {
      const q = components(rng, ((i % 3) + 1) as Level);
      q.check.options.forEach((o, k) => {
        const g = pieceGap(q.check.target, o);
        if (q.answer.includes(k)) expect(g).toBe(0); else expect(g).toBeGreaterThanOrEqual(0.05);
      });
    }
  });

  it("recognises a symmetric figure as its own mirror image", () => {
    expect(chirality([{ ps: [[-20, 0], [20, 0], [0, 30]], close: true }])).toBeLessThan(5);
    expect(chirality([{ ps: [[0, 0], [30, 0], [30, 12], [0, 40]] }])).toBeGreaterThan(5);
  });

  it("has clean word lists", () => {
    for (const r of relationBank) { expect(r.pair).toHaveLength(2); expect(r.rest).toHaveLength(2); expect(new Set([...r.pair, ...r.rest]).size).toBe(4); }
    for (const a of analogyBank) { expect(a.right).toBeTruthy(); expect(a.wrong).toHaveLength(4); expect(new Set([...a.wrong, a.right, a.a, a.b, a.c]).size).toBe(8); }
    expect(new Set(relationBank.map((r) => r.pair.join())).size).toBe(relationBank.length);
  });

  it("needs both answers when two are asked", () => {
    expect(isCorrect({ answer: [1, 4] }, [4, 1])).toBe(true);
    expect(isCorrect({ answer: [1, 4] }, [1])).toBe(false);
    expect(isCorrect({ answer: [1, 4] }, [1, 2])).toBe(false);
  });
});

describe("selectie: levels", () => {
  it.each(parts.map((p) => [p.id, p] as const))("%s has ten full steps of distinct, well-formed questions", async (id, p) => {
    const { ROUNDS, STEPS, roundSize, roundQuestions } = await import("@/lib/selectie/ladder");
    const nOptions = { rekenvaardigheid: 5, componenten: 6, woordrelaties: 4, cijferreeksen: 5, controleren: 2, spiegelbeelden: 6, woordanalogieen: 5, exclusie: 5 }[id];
    const seen = new Set<string>();
    for (let step = 1; step <= STEPS; step++) {
      const qs = Array.from({ length: ROUNDS }, (_, r) => roundQuestions(id, step, r + 1)).flat();
      expect(qs).toHaveLength(ROUNDS * roundSize(id));
      for (const q of qs) {
        expect(q.options).toHaveLength(nOptions);
        expect(new Set(q.options.map(text)).size, text(q)).toBe(nOptions);
        expect(q.answer).toHaveLength(p.pick);
        expect(text(q)).not.toMatch(/NaN|undefined|null|Infinity/);
        seen.add((q.prompt ?? "") + text([...q.options].map(text).sort()));
      }
    }
    // Practically nothing comes back in another step.
    expect(seen.size / (STEPS * ROUNDS * roundSize(id))).toBeGreaterThan(0.95);
  }, 60000);
});

describe("selectie: voortgang", () => {
  const at = "2027-01-10T12:00:00Z";
  const run = (step: number, round: number, correct: number, perQuestion = 1, when = at) => ({ part: "rekenvaardigheid" as const, step, round, correct, seconds: perQuestion * 10, at: when });
  it("opens the next step on accuracy and tempo together", async () => {
    const { nextRound, openStep } = await import("@/lib/selectie/rounds");
    expect(openStep("rekenvaardigheid", [])).toBe(1);
    expect(openStep("rekenvaardigheid", [run(1, 1, 8)])).toBe(1);
    expect(openStep("rekenvaardigheid", [run(1, 1, 8), run(1, 2, 9)])).toBe(2);
    // The same round twice is no proof; neither is a slow one.
    expect(openStep("rekenvaardigheid", [run(1, 1, 8), run(1, 1, 9)])).toBe(1);
    expect(openStep("rekenvaardigheid", [run(1, 1, 8), run(1, 2, 9, 500)])).toBe(1);
    expect(openStep("rekenvaardigheid", [run(1, 1, 10)])).toBe(2);
    expect(nextRound("rekenvaardigheid", 1, [run(1, 1, 3), run(1, 2, 3)])).toBe(3);
  });
  it("counts today and the streak by Dutch date", async () => {
    const { streak, todayCount } = await import("@/lib/selectie/rounds");
    const rs = [run(1, 1, 8, 1, "2027-01-08T10:00:00Z"), run(1, 2, 8, 1, "2027-01-09T10:00:00Z"), run(1, 3, 8, 1, "2027-01-09T23:30:00Z")];
    expect(todayCount("rekenvaardigheid", rs, "2027-01-10")).toBe(10);
    expect(streak(rs, "2027-01-10")).toBe(3);
    expect(streak(rs, "2027-01-11")).toBe(3);
    expect(streak(rs, "2027-01-12")).toBe(0);
  });
});

describe("selectie: studievaardigheden", () => {
  it("scores reversed statements the other way round and spots contradictions", async () => {
    const { contradictions, hardSituations, mixedStatements, points, profile, scales, situations, statements } = await import("@/lib/selectie/studie");
    expect(statements).toHaveLength(80);
    expect(points({ key: -1 }, 5)).toBe(1);
    const best = Object.fromEntries(statements.map((s) => [s.id, s.key === 1 ? 5 : 1]));
    expect(profile(best).every((p) => p.mean === 5)).toBe(true);
    expect(contradictions(best)).toMatchObject({ total: 20, off: [] });
    // Agreeing with everything contradicts itself on every pair.
    expect(contradictions(Object.fromEntries(statements.map((s) => [s.id, 5]))).off).toHaveLength(20);
    for (const s of scales) expect(statements.filter((x) => x.scale === s.id && x.key === -1).length).toBeGreaterThanOrEqual(3);
    for (const s of [...situations, ...hardSituations]) expect(s.options).toHaveLength(4);
    expect(new Set(hardSituations.map((s) => s.scale)).size).toBe(10);
    const mixed = mixedStatements();
    expect(new Set(mixed.map((s) => s.id)).size).toBe(80);
    for (const p of new Set(statements.flatMap((s) => s.pair ?? []))) { const [a, b] = mixed.flatMap((s, i) => (s.pair === p ? [i] : [])); expect(b - a).toBeGreaterThanOrEqual(10); }
  });
});

describe("selectie: zonder account", () => {
  it("keeps rounds per part and leaves the answers out of the progress", async () => {
    const { addGuestRound, guestRounds } = await import("@/lib/selectie/guest");
    const r = (part: "cijferreeksen" | "rekenvaardigheid", round: number) => ({ part, step: 1, round, correct: 8, seconds: 50, at: "2027-01-01T10:00:00Z", answers: { 0: [1] } });
    const all = addGuestRound(addGuestRound([r("cijferreeksen", 1)], r("rekenvaardigheid", 1)), r("cijferreeksen", 2));
    expect(guestRounds(all, "cijferreeksen").map((x) => x.round)).toEqual([2, 1]);
    expect(guestRounds(all, "cijferreeksen")[0]).not.toHaveProperty("answers");
  });
});
