import { describe, expect, it } from "vitest";
import { getBuilding } from "@/lib/city/catalog";
import { validatePack } from "@/lib/city/content";
import { evaluate } from "@/lib/city/evaluate";
import { pack } from "@/lib/city/packs/cel";
import type { Question, StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";

/** Een kloppende volgorde uit de partiële orde. */
function sorteer(ids: string[], before: [string, string][]) {
  const uit: string[] = [];
  while (uit.length < ids.length) {
    const vrij = ids.find((id) => !uit.includes(id) && before.every(([a, b]) => b !== id || uit.includes(a)));
    if (!vrij) throw new Error("kring in de volgorde");
    uit.push(vrij);
  }
  return uit;
}
function goed(s: TaskStep): StepResponse {
  if (s.kind === "choice") return { kind: "choice", optionId: s.accepted[0] };
  if (s.kind === "order") return { kind: "order", order: sorteer([...s.required].reverse(), s.before) };
  if (s.kind === "graph") return { kind: "graph", edges: s.accepted[0] };
  if (s.kind === "predict") return { kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, s.accepted[v.id][0]])) };
  throw new Error(`onverwachte stap ${s.kind}`);
}
function fout(s: TaskStep): StepResponse[] {
  if (s.kind === "choice") return s.options.filter((o) => !s.accepted.includes(o.id)).map((o) => ({ kind: "choice", optionId: o.id }));
  if (s.kind === "order") return [
    { kind: "order", order: sorteer(s.required, s.before).reverse() },
    ...s.items.filter((i) => !s.required.includes(i.id)).map((i): StepResponse => ({ kind: "order", order: [...sorteer(s.required, s.before), i.id] })),
  ];
  if (s.kind === "graph") return [{ kind: "graph", edges: s.accepted[0].slice(1) }, { kind: "graph", edges: s.accepted[0].map(([a], i) => [a, s.accepted[0][(i + 1) % s.accepted[0].length][1]]) }];
  if (s.kind === "predict") return s.variables.map((v) => ({ kind: "predict", values: { ...(goed(s) as Extract<StepResponse, { kind: "predict" }>).values, [v.id]: s.accepted[v.id].includes("up") ? "down" : "up" } }));
  throw new Error(`onverwachte stap ${s.kind}`);
}
const antwoord = (q: Question): TaskResponse => Object.fromEntries(q.steps.map((s) => [s.id, goed(s)]));

describe("vakpakket cel", () => {
  it("is technisch in orde en overal concept", () => {
    expect(validatePack(pack)).toEqual([]);
    expect([...pack.targets, ...pack.questions].every((x) => x.reviewStatus === "draft")).toBe(true);
  });
  it("dekt zes gebieden met minstens twee varianten per begrip", () => {
    expect(pack.targets.length).toBeGreaterThanOrEqual(18);
    for (const r of getBuilding("cel").regions) expect(pack.targets.filter((t) => t.regionId === r.id).length, r.title).toBeGreaterThanOrEqual(3);
    for (const t of pack.targets) {
      const eigen = pack.questions.filter((q) => q.targetId === t.id);
      expect(eigen.length, t.id).toBeGreaterThanOrEqual(2);
      expect(eigen.some((q) => q.examReady), t.id).toBe(true);
      expect(eigen.some((q) => q.steps[0].kind !== "choice"), t.id).toBe(true);
    }
  });
  it("speelt beide spelvormen; de beeldbank meldt eerlijk dat er geen preparaat is", () => {
    expect(new Set(pack.questions.map((q) => q.modeId))).toEqual(new Set(["04", "05"]));
    for (const q of pack.questions.filter((x) => x.modeId === "05")) {
      expect(q.limitation).toBe("Nog geen gecontroleerd preparaat beschikbaar");
      expect(q.steps.map((s) => s.id)).toEqual(["kenmerk", "duiding"]);
    }
    expect(pack.media).toEqual([]);
  });
  it.each(pack.questions.map((q) => [q.id, q] as const))("%s: sleutel goed, elke fout met uitleg", (_, q) => {
    expect(evaluate(q, antwoord(q)).verdict).toBe("zelfstandig");
    for (const s of q.steps) for (const f of fout(s)) {
      const e = evaluate(q, { ...antwoord(q), [s.id]: f });
      expect(e.verdict, JSON.stringify(f)).toBe("fout");
      expect(e.firstError?.feedback).toBeTruthy();
    }
  });
  it("accepteert gelijkwaardige volgordes bij parallelle takken", () => {
    const q = pack.questions.find((x) => x.id === "cel.gq-ip3.volgorde")!;
    const keten = (order: string[]) => evaluate(q, { keten: { kind: "order", order } }).verdict;
    expect(keten(["ligand", "gq", "plc", "dag", "ip3", "ca", "pkc"])).toBe("zelfstandig");
    expect(keten(["ligand", "gq", "plc", "ip3", "ca", "dag", "pkc"])).toBe("zelfstandig");
    expect(keten(["ligand", "gq", "plc", "ip3", "ca", "pkc", "dag"])).toBe("fout");
  });
  it("verraadt het antwoord niet in stam of beschrijving", () => {
    for (const q of pack.questions) for (const s of q.steps) if (s.kind === "choice" && s.id !== "kenmerk") {
      const label = s.options.find((o) => o.id === s.accepted[0])!.label.toLowerCase();
      expect(`${q.stem} ${q.context ?? ""} ${q.steps.map((x) => x.prompt).join(" ")}`.toLowerCase(), q.id).not.toContain(label);
      expect(s.options.every((o) => /^[a-e]$/.test(o.id))).toBe(true);
    }
  });
});
