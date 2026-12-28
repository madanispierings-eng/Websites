import { describe, expect, it } from "vitest";
import { getBuilding } from "@/lib/city/catalog";
import { validatePack } from "@/lib/city/content";
import { evaluate, normalizeText } from "@/lib/city/evaluate";
import { regionSize } from "@/lib/city/media";
import { pack } from "@/lib/city/packs/spieren";
import type { StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";

const media = new Map(pack.media.map((m) => [m.id, m]));
const targets = new Map(pack.targets.map((t) => [t.id, t]));

/** Alle goedgekeurde antwoorden per stap. */
function good(step: TaskStep): StepResponse[] {
  if (step.kind === "hotspot") return step.accepted.map((regionId) => ({ kind: "hotspot", regionId }));
  if (step.kind === "text") return step.accepted.map((text) => ({ kind: "text", text: text.toUpperCase() }));
  if (step.kind === "graph") return step.accepted.map((edges) => ({ kind: "graph", edges }));
  if (step.kind === "predict") return [{ kind: "predict", values: Object.fromEntries(step.variables.map((v) => [v.id, step.accepted[v.id][0]])) }];
  throw new Error(`onverwachte stap ${step.kind}`);
}
function wrong(step: TaskStep): StepResponse[] {
  if (step.kind === "hotspot") return media.get(step.mediaId)!.regions.filter((r) => !step.accepted.includes(r.id)).map((r) => ({ kind: "hotspot", regionId: r.id }));
  if (step.kind === "text") return pack.targets.filter((t) => ![t.nameNl, t.nameLa].some((n) => step.accepted.includes(n))).map((t) => ({ kind: "text", text: t.nameNl }));
  if (step.kind === "graph") {
    const [chain] = step.accepted;
    const others = step.nodes.filter((n) => !chain.flat().includes(n.id));
    return [
      { kind: "graph", edges: chain.slice(1) }, { kind: "graph", edges: chain.map(([a, b]) => [b, a]) },
      ...others.map((n): StepResponse => ({ kind: "graph", edges: chain.map(([a, b]): [string, string] => [step.nodes.find((x) => x.id === a)!.column === n.column ? n.id : a, step.nodes.find((x) => x.id === b)!.column === n.column ? n.id : b]) })),
    ];
  }
  if (step.kind === "predict") return step.variables.map((v) => ({ kind: "predict", values: Object.fromEntries(step.variables.map((x) => [x.id, x.id === v.id ? (step.accepted[x.id][0] === "same" ? "down" : "same") : step.accepted[x.id][0]])) }));
  throw new Error(`onverwachte stap ${step.kind}`);
}

describe("Spierarena", () => {
  it("is technisch geldig, concept en breed verdeeld", () => {
    expect(validatePack(pack)).toEqual([]);
    expect(pack.targets.length).toBeGreaterThanOrEqual(60);
    for (const r of getBuilding("spieren").regions) expect(pack.targets.filter((t) => t.regionId === r.id).length, r.title).toBeGreaterThanOrEqual(4);
    expect([...pack.targets, ...pack.questions].every((x) => x.reviewStatus === "draft")).toBe(true);
    expect(new Set(pack.targets.flatMap((t) => [normalizeText(t.nameNl)])).size).toBe(pack.targets.length);
  });

  it("geeft elk begrip minstens twee varianten, waarvan een zonder beeld en geen meerkeuze", () => {
    for (const t of pack.targets) {
      const own = pack.questions.filter((q) => q.targetId === t.id);
      expect(own.length, t.id).toBeGreaterThanOrEqual(2);
      expect(own.some((q) => q.textOnly && q.examReady), t.id).toBe(true);
      const pictured = own.some((q) => q.modeId === "01");
      expect(pictured || own.every((q) => q.limitation), t.id).toBe(true);
    }
    expect(pack.questions.flatMap((q) => q.steps).some((s) => s.kind === "choice")).toBe(false);
  });

  it("keurt elk goed antwoord goed en elk fout antwoord af met uitleg", () => {
    for (const q of pack.questions) {
      const base: TaskResponse = Object.fromEntries(q.steps.map((s) => [s.id, good(s)[0]]));
      for (const s of q.steps) {
        for (const r of good(s)) expect(evaluate(q, { ...base, [s.id]: r }).verdict, q.id).toBe("zelfstandig");
        for (const r of wrong(s)) {
          const result = evaluate(q, { ...base, [s.id]: r });
          expect(result.verdict, `${q.id} ${JSON.stringify(r)}`).toBe("fout");
          expect(result.firstError?.feedback, q.id).toBeTruthy();
        }
      }
    }
  });

  it("vraagt alleen naar vlakken die groot genoeg zijn", () => {
    for (const q of pack.questions) {
      const shown = [...(q.highlight ?? []).map((id) => [q.mediaId!, id]), ...q.steps.flatMap((s) => (s.kind === "hotspot" ? s.accepted.map((id) => [s.mediaId, id]) : []))];
      const best = new Map<string, { area: number; shortest: number }>();
      for (const [m, id] of shown) {
        const size = regionSize(media.get(m)!, id);
        if (size.area > (best.get(m)?.area ?? 0)) best.set(m, size);
      }
      for (const size of best.values()) {
        expect(size.shortest, q.id).toBeGreaterThanOrEqual(20);
        expect(size.area, q.id).toBeGreaterThanOrEqual(1000);
      }
    }
  });

  it("verraadt geen antwoord in stam, opties of ids", () => {
    for (const q of pack.questions) {
      const t = targets.get(q.targetId)!;
      const names = [t.nameNl, t.nameLa].map(normalizeText);
      const leaks = (text: string) => names.some((n) => normalizeText(text).includes(n));
      const hidden = q.id.endsWith(".benoem") || q.id.endsWith(".draai") || q.id.endsWith(".casus");
      if (hidden) expect(leaks(`${q.stem} ${q.context ?? ""} ${q.hint ?? ""} ${q.steps.map((s) => s.prompt).join(" ")}`), q.id).toBe(false);
      for (const s of q.steps) {
        if (s.kind === "graph") {
          expect(s.nodes.every((n) => /^k\dn\d$/.test(n.id))).toBe(true);
          expect(new Set(s.nodes.map((n) => n.label)).size, q.id).toBe(s.nodes.length);
          for (const n of s.nodes.filter((n) => n.label !== `[[${t.nameNl}|${t.nameLa}]]`)) expect(leaks(n.label), `${q.id}: ${n.label}`).toBe(false);
        }
        if (s.kind === "predict") expect(s.variables.every((v) => /^n\d$/.test(v.id))).toBe(true);
      }
      expect(JSON.stringify(q)).not.toMatch(/\{[a-z]|\u2014/);
    }
  });

  it("wijst in de klachtvragen maar een spier en zenuw aan", () => {
    const cases = pack.questions.filter((q) => q.id.endsWith(".casus"));
    expect(cases.length).toBeGreaterThanOrEqual(10);
    // Elke zenuw staat er een keer in, dus er is nooit een tweede verdedigbaar pad.
    for (const q of cases) expect(q.steps[0].kind === "graph" && q.steps[0].nodes.length).toBe(7);
  });
});
