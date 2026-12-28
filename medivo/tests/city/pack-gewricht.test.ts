import { describe, expect, it } from "vitest";
import { getBuilding } from "@/lib/city/catalog";
import { validatePack } from "@/lib/city/content";
import { evaluate, normalizeText } from "@/lib/city/evaluate";
import { regionSize } from "@/lib/city/media";
import { pack } from "@/lib/city/packs/gewricht";
import type { StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";

/** Alle volledig goede antwoorden op een stap. */
function goede(s: TaskStep): StepResponse[] {
  switch (s.kind) {
    case "choice": return s.accepted.map((optionId) => ({ kind: "choice", optionId }));
    case "multi": return s.accepted.map((optionIds) => ({ kind: "multi", optionIds }));
    case "hotspot": return s.accepted.map((regionId) => ({ kind: "hotspot", regionId }));
    case "text": return s.accepted.map((text) => ({ kind: "text", text }));
    case "order": return [{ kind: "order", order: s.items.map((i) => i.id) }];
    case "classify": return [{ kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, s.accepted[i.id][0]])) }];
    case "graph": return s.accepted.map((edges) => ({ kind: "graph", edges }));
    case "predict": return [{ kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, s.accepted[v.id][0]])) }];
    default: throw new Error(s.kind);
  }
}
/** Foute antwoorden die een speler echt kan geven. */
function foute(s: TaskStep): StepResponse[] {
  switch (s.kind) {
    case "choice": return s.options.filter((o) => !s.accepted.includes(o.id)).map((o) => ({ kind: "choice", optionId: o.id }));
    case "multi": return [{ kind: "multi", optionIds: [] }];
    case "hotspot": return pack.media.find((m) => m.id === s.mediaId)!.regions.filter((r) => !s.accepted.includes(r.id)).map((r) => ({ kind: "hotspot", regionId: r.id }));
    case "text": return [{ kind: "text", text: "onbekend" }];
    case "order": return [{ kind: "order", order: s.items.map((i) => i.id).reverse() }];
    case "classify": return s.items.map((x) => ({ kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, i.id === x.id ? s.bins.find((b) => !s.accepted[i.id].includes(b.id))!.id : s.accepted[i.id][0]])) }));
    case "graph": return [{ kind: "graph", edges: s.accepted[0].slice(1) }, { kind: "graph", edges: s.nodes.slice(1).map((n) => [s.nodes[0].id, n.id]) }];
    case "predict": return s.variables.map((x) => ({ kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, v.id === x.id ? (["up", "down", "same"] as const).find((r) => !s.accepted[v.id].includes(r))! : s.accepted[v.id][0]])) }));
    default: throw new Error(s.kind);
  }
}
const per = (id: string) => pack.questions.filter((q) => q.targetId === id);

describe("pakket gewricht", () => {
  it("is technisch geldig en dekt alle gebieden", () => {
    expect(validatePack(pack)).toEqual([]);
    expect(pack.targets.length).toBeGreaterThanOrEqual(30);
    for (const r of getBuilding("gewricht").regions) expect(pack.targets.some((t) => t.regionId === r.id), r.title).toBe(true);
  });
  it("heeft per doel minstens twee varianten, waarvan één zonder beeld en één die geen meerkeuze is", () => {
    for (const t of pack.targets) {
      const qs = per(t.id);
      expect(qs.length, t.id).toBeGreaterThanOrEqual(2);
      expect(qs.some((q) => q.textOnly), t.id).toBe(true);
      expect(qs.some((q) => q.steps.some((s) => s.kind !== "choice")), t.id).toBe(true);
      expect(new Set(qs.map((q) => JSON.stringify([q.stem, q.steps]))).size, t.id).toBe(qs.length);
    }
  });
  it("gebruikt alleen de twee eigen spelvormen en blijft concept", () => {
    expect([...new Set(pack.questions.map((q) => q.modeId))].sort()).toEqual([...getBuilding("gewricht").modes].sort());
    expect([...pack.targets, ...pack.questions].every((x) => x.reviewStatus === "draft")).toBe(true);
  });
  it("keurt elk goed antwoord goed en elk fout antwoord af, met uitleg", () => {
    for (const q of pack.questions) {
      const basis: TaskResponse = Object.fromEntries(q.steps.map((s) => [s.id, goede(s)[0]]));
      for (const s of q.steps) {
        for (const r of goede(s)) expect(evaluate(q, { ...basis, [s.id]: r }).verdict, `${q.id} ${JSON.stringify(r)}`).toBe("zelfstandig");
        for (const r of foute(s)) {
          const e = evaluate(q, { ...basis, [s.id]: r });
          expect(e.verdict, `${q.id} ${JSON.stringify(r)}`).toBe("fout");
          expect(e.firstError?.feedback, `${q.id} ${JSON.stringify(r)}`).toBeTruthy();
        }
      }
    }
  });
  it("verklapt geen antwoord in vraagtekst, beeldtitel of optie-id", () => {
    for (const q of pack.questions) for (const s of q.steps) {
      if (s.kind === "choice") expect(s.options.every((o) => /^[a-f]$/.test(o.id)), q.id).toBe(true);
      if (s.kind !== "text") continue;
      const beelden = pack.media.filter((m) => m.id === q.mediaId).map((m) => m.altText);
      const tekst = ` ${normalizeText([q.stem, q.context, s.prompt, ...beelden].join(" "))} `;
      for (const a of s.accepted) expect(tekst.includes(` ${normalizeText(a)} `), `${q.id}: ${a}`).toBe(false);
    }
  });
  it("vraagt alleen naar vlakken die groot genoeg zijn", () => {
    const klein: string[] = [];
    for (const q of pack.questions) {
      const vlakken = [...(q.highlight ?? []).map((h) => [q.mediaId!, h]), ...q.steps.flatMap((s) => (s.kind === "hotspot" ? s.accepted.map((a) => [s.mediaId, a]) : []))];
      for (const [m, r] of vlakken) {
        const { area, shortest } = regionSize(pack.media.find((x) => x.id === m)!, r);
        if (area < 800 || shortest < 20) klein.push(`${q.id} ${m} ${r} ${Math.round(area)} ${Math.round(shortest)}`);
      }
    }
    expect(klein).toEqual([]);
  });
  it("speelt de kern van beide spelvormen: verbinden, en voorspellen vóór de onthulling", () => {
    for (const t of pack.targets) {
      expect(per(t.id).some((q) => q.modeId === "02" && q.steps[0].kind === "graph"), t.id).toBe(true);
      const [voorspel] = per(t.id).find((q) => q.modeId === "03")!.steps;
      expect(voorspel.kind === "predict" && Boolean(voorspel.reveal), t.id).toBe(true);
    }
  });
});
