import { describe, expect, it } from "vitest";
import { getBuilding } from "@/lib/city/catalog";
import { validatePack } from "@/lib/city/content";
import { evaluate } from "@/lib/city/evaluate";
import { regionSize } from "@/lib/city/media";
import { pack } from "@/lib/city/packs/taal";
import type { Media, Question, StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";

function goed(s: TaskStep): StepResponse {
  if (s.kind === "choice") return { kind: "choice", optionId: s.accepted[0] };
  if (s.kind === "hotspot") return { kind: "hotspot", regionId: s.accepted[0] };
  if (s.kind === "classify") return { kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, s.accepted[i.id][0]])) };
  throw new Error(`onverwachte stap ${s.kind}`);
}
function fout(s: TaskStep): StepResponse[] {
  if (s.kind === "choice") return s.options.filter((o) => !s.accepted.includes(o.id)).map((o) => ({ kind: "choice", optionId: o.id }));
  if (s.kind === "hotspot") return s.highlight!.filter((h) => !s.accepted.includes(h)).map((regionId) => ({ kind: "hotspot", regionId }));
  if (s.kind === "classify") return s.items.map((i) => ({ kind: "classify", bins: { ...(goed(s) as Extract<StepResponse, { kind: "classify" }>).bins, [i.id]: s.bins.find((b) => !s.accepted[i.id].includes(b.id))!.id } }));
  throw new Error(`onverwachte stap ${s.kind}`);
}
const antwoord = (q: Question): TaskResponse => Object.fromEntries(q.steps.map((s) => [s.id, goed(s)]));
const beeld = pack.questions.filter((q) => q.modeId === "01");
const media = new Map(pack.media.map((m) => [m.id, m]));
const plek = (q: Question) => q.steps[0] as Extract<TaskStep, { kind: "hotspot" }>;
/** Omhullende van een vlak in beeldcoördinaten. */
function vak(m: Media, id: string) {
  const p = m.regions.find((r) => r.id === id)!.polygons.flat();
  const [x, y] = [p.map((c) => c[0]), p.map((c) => c[1])];
  return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y), x: (Math.min(...x) + Math.max(...x)) / 2, y: (Math.min(...y) + Math.max(...y)) / 2 };
}
const vraag = (id: string) => { const q = beeld.find((x) => x.id === `taal.${id}.beeld`)!; const s = plek(q); const m = media.get(s.mediaId)!; return { s, m, juist: vak(m, s.accepted[0]), rest: s.highlight!.filter((h) => h !== s.accepted[0]).map((h) => ({ id: h, ...vak(m, h) })) }; };

describe("vakpakket taal", () => {
  it("is technisch in orde en overal concept", () => {
    expect(validatePack(pack)).toEqual([]);
    expect([...pack.targets, ...pack.questions].every((x) => x.reviewStatus === "draft")).toBe(true);
  });
  it("dekt zes gebieden, met per begrip meerdere varianten en een tekstvariant", () => {
    expect(pack.targets.length).toBeGreaterThanOrEqual(24);
    for (const r of getBuilding("taal").regions) expect(pack.targets.filter((t) => t.regionId === r.id).length, r.title).toBeGreaterThanOrEqual(4);
    for (const t of pack.targets) {
      const eigen = pack.questions.filter((q) => q.targetId === t.id);
      expect(eigen.length, t.id).toBeGreaterThanOrEqual(2);
      expect(eigen.some((q) => q.textOnly && q.examReady), t.id).toBe(true);
    }
    expect(new Set(pack.questions.map((q) => q.modeId))).toEqual(new Set(["08", "01"]));
  });
  it.each(pack.questions.map((q) => [q.id, q] as const))("%s: sleutel goed, elke fout met uitleg", (_, q) => {
    expect(evaluate(q, antwoord(q)).verdict).toBe("zelfstandig");
    for (const s of q.steps) for (const f of fout(s)) {
      const e = evaluate(q, { ...antwoord(q), [s.id]: f });
      expect(e.verdict, JSON.stringify(f)).toBe("fout");
      expect(e.firstError?.feedback).toBeTruthy();
    }
  });
  it("laat bij elke sorteeropgave minstens één vak leeg, zonder dubbele vakken", () => {
    for (const q of pack.questions) for (const s of q.steps) if (s.kind === "classify") {
      expect(new Set(Object.values(s.accepted).flat()).size, q.id).toBeLessThan(s.bins.length);
      expect(new Set(s.bins.map((b) => b.label)).size, q.id).toBe(s.bins.length);
      expect(new Set(s.items.map((i) => i.label)).size, q.id).toBe(s.items.length);
    }
  });
  it("toont bij de keuzes unieke labels en verraadt het antwoord niet", () => {
    for (const q of pack.questions) for (const s of q.steps) if (s.kind === "choice") {
      expect(new Set(s.options.map((o) => o.label)).size, q.id).toBe(s.options.length);
      const label = s.options.find((o) => o.id === s.accepted[0])!.label.toLowerCase();
      expect(`${q.stem} ${q.steps.map((x) => x.prompt).join(" ")}`.toLowerCase(), q.id).not.toContain(label);
    }
  });
  it("vraagt alleen naar vlakken die groot genoeg zijn", () => {
    for (const q of beeld) for (const h of plek(q).highlight!) {
      const maat = regionSize(media.get(plek(q).mediaId)!, h);
      expect(maat.shortest, `${q.id} ${h}`).toBeGreaterThanOrEqual(20);
      expect(maat.area, `${q.id} ${h}`).toBeGreaterThanOrEqual(400);
    }
  });
  it("klopt met de ligging op het beeld", () => {
    // Hoogte: y loopt naar beneden.
    for (const id of ["proximaal", "craniaal"]) { const v = vraag(id); expect(v.rest.every((r) => v.juist.y < r.y), id).toBe(true); }
    for (const id of ["distaal", "caudaal"]) { const v = vraag(id); expect(v.rest.filter((r) => !r.id.endsWith(".R")).every((r) => v.juist.y > r.y), id).toBe(true); }
    // Zijaanzicht van links: voorkant links. Van rechts: voorkant rechts, dus achter ligt links.
    for (const id of ["ventraal", "dorsaal", "frontaal"]) { const v = vraag(id); expect(v.rest.every((r) => v.juist.x < r.x), id).toBe(true); }
    // Achteraanzicht: rechts van de persoon staat rechts in beeld; lateraal is dan het verst naar rechts.
    const lat = vraag("lateraal"); expect(lat.rest.every((r) => lat.juist.x > r.x)).toBe(true);
    // Vlakken als lijn door het genoemde bot.
    const med = vraag("mediaan"); expect(med.juist.x0 < 0.5 && med.juist.x1 > 0.5).toBe(true); expect(med.rest.every((r) => r.x1 < 0.5 || r.x0 > 0.5)).toBe(true);
    const sag = vraag("sagittaal"); const lijnX = vak(sag.m, "scapula.L").x; expect(sag.juist.x0 < lijnX && sag.juist.x1 > lijnX).toBe(true); expect(sag.rest.every((r) => r.x1 < lijnX || r.x0 > lijnX)).toBe(true);
    const tra = vraag("transversaal"); const lijnY = vak(tra.m, "sternum").y; expect(tra.juist.y0 < lijnY && tra.juist.y1 > lijnY).toBe(true); expect(tra.rest.every((r) => r.y1 < lijnY || r.y0 > lijnY)).toBe(true);
  });
});
