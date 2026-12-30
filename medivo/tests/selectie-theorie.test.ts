import { describe, expect, it } from "vitest";
import { makeSet, parts } from "@/lib/selectie";
import { STEPS } from "@/lib/selectie/ladder";
import { sectionFor, theory } from "@/lib/selectie/theorie";

const num = (s: string) => Number(s.replace(",", ".").replace("−", "-"));

describe("theorie van de selectie", () => {
  it("explains every level of every part", () => {
    for (const p of parts) {
      for (let s = 1; s <= STEPS; s++) expect(sectionFor(p.id, s), `${p.id} ${s}`).toBeTruthy();
      expect(new Set(theory[p.id].sections.map((s) => s.id)).size).toBe(theory[p.id].sections.length);
    }
  });
  it("has series whose steps are right", () => {
    for (const s of theory.cijferreeksen.sections) for (const b of s.blocks) {
      if (b.t !== "row") continue;
      const all = [...b.row, b.next];
      expect(b.steps).toHaveLength(b.row.length);
      b.steps.forEach((step, i) => {
        if (/\d \+ \d/.test(step)) return expect(all[i] + all[i - 1]).toBe(all[i + 1]);
        if (!step) return;
        const v = step.split(" ").reduce((x, o) => { const n = Number(o.slice(1)); return o[0] === "×" ? x * n : o[0] === ":" ? x / n : o[0] === "+" ? x + n : x - n; }, all[i]);
        expect(v, `${b.row} ${step}`).toBe(all[i + 1]);
      });
    }
  });
  it("has sums that add up", () => {
    // Simple equations of two numbers anywhere in the arithmetic and series theory.
    const text = JSON.stringify([theory.rekenvaardigheid, theory.cijferreeksen]);
    const found = [...text.matchAll(/(?<![\d/,−×:+] ?)(\d+(?:,\d+)?) ([+−×:]) (\d+(?:,\d+)?) = (\d+(?:,\d+)?)(?![\d/]| [×:+−])/g)];
    expect(found.length).toBeGreaterThan(25);
    for (const [all, a, o, b, c] of found) {
      const x = num(a), y = num(b), v = o === "+" ? x + y : o === "−" ? x - y : o === "×" ? x * y : x / y;
      expect(v, all).toBeCloseTo(num(c), 6);
    }
  });
  it("has a question to try for the technique itself", () => {
    for (const p of parts) for (const s of theory[p.id].sections) for (const b of s.blocks) if (b.t === "try") {
      expect(s.levels).toContain(b.step);
      expect(makeSet(p.id, 1, b.seed, b.step)).toHaveLength(1);
    }
  });
});
