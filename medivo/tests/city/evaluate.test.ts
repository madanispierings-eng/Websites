import { describe, expect, it } from "vitest";
import { checkStep, evaluate, normalizeText, parseNumber } from "@/lib/city/evaluate";
import { emptyProgress, recordAttempt } from "@/lib/city/review";
import { pickPracticeTargets } from "@/lib/city/selection";
import type { TaskStep } from "@/lib/city/types";
import { world } from "./helpers";

const base = { id: "s", prompt: "" };

describe("beoordeling", () => {
  it("procesbouwer: onafhankelijke stappen mogen omgekeerd, een ontbrekende stap faalt", () => {
    const step: TaskStep = { ...base, kind: "order", items: ["a", "b", "c", "d"].map((id) => ({ id, label: id })), required: ["a", "b", "c", "d"], before: [["a", "b"], ["a", "c"], ["b", "d"], ["c", "d"]] };
    expect(checkStep(step, { kind: "order", order: ["a", "b", "c", "d"] }).passed).toBe(true);
    expect(checkStep(step, { kind: "order", order: ["a", "c", "b", "d"] }).passed).toBe(true);
    expect(checkStep(step, { kind: "order", order: ["b", "a", "c", "d"] })).toEqual({ passed: false, key: "a>b" });
    expect(checkStep(step, { kind: "order", order: ["a", "b", "d"] })).toEqual({ passed: false, key: "mist:c" });
  });
  it("verbindingen: alternatief pad geldig, ontbrekend verplicht verband faalt", () => {
    const step: TaskStep = { ...base, kind: "graph", directed: true, nodes: ["a", "b", "c"].map((id) => ({ id, label: id })), accepted: [[["a", "b"], ["b", "c"]], [["a", "c"]]] };
    expect(checkStep(step, { kind: "graph", edges: [["b", "c"], ["a", "b"]] }).passed).toBe(true);
    expect(checkStep(step, { kind: "graph", edges: [["a", "c"]] }).passed).toBe(true);
    expect(checkStep(step, { kind: "graph", edges: [["a", "b"]] })).toEqual({ passed: false, key: "mist:b>c" });
    expect(checkStep(step, { kind: "graph", edges: [["b", "a"], ["b", "c"]] }).passed).toBe(false);
  });
  it("rekenlab: komma, punt en eenheden; onderscheidt schaal, eenheid en afronding", () => {
    const step: TaskStep = { ...base, kind: "number", value: 2.5, tolerance: 0.05, unit: "L", altUnits: [{ unit: "mL", factor: 0.001 }], rounding: "één decimaal" };
    const check = (raw: string, unit = "L") => checkStep(step, { kind: "number", raw, unit });
    expect(check("2,5").passed).toBe(true);
    expect(check("2.5").passed).toBe(true);
    expect(check("2500", "mL").passed).toBe(true);
    expect(check("25").key).toBe("schaal");
    expect(check("2,6").key).toBe("afronding");
    expect(check("2,5", "dL").key).toBe("eenheid");
    expect(check("abc").key).toBe("getal");
    expect(parseNumber("1.000,5")).toBe(1000.5);
  });
  it("typen: synoniemen en hoofdletters, geen bijna-goed", () => {
    const step: TaskStep = { ...base, kind: "text", accepted: ["Tibia", "scheenbeen"] };
    expect(checkStep(step, { kind: "text", text: "  TIBIA " }).passed).toBe(true);
    expect(checkStep(step, { kind: "text", text: "Tibea" }).passed).toBe(false);
    expect(checkStep(step, { kind: "text", text: "" }).passed).toBe(false);
    expect(normalizeText("Os  naviculáre")).toBe("os naviculare");
  });
  it("multiselect telt alleen als volledige set", () => {
    const step: TaskStep = { ...base, kind: "multi", options: ["a", "b", "c"].map((id) => ({ id, label: id })), accepted: [["a", "b"]] };
    expect(checkStep(step, { kind: "multi", optionIds: ["b", "a"] }).passed).toBe(true);
    expect(checkStep(step, { kind: "multi", optionIds: ["a"] }).passed).toBe(false);
    expect(checkStep(step, { kind: "multi", optionIds: ["a", "b", "c"] })).toEqual({ passed: false, key: "c" });
  });
  it("alle controles moeten kloppen; hulp geeft nooit zelfstandig", () => {
    const steps: TaskStep[] = [{ ...base, id: "1", kind: "choice", options: [{ id: "x", label: "" }, { id: "y", label: "" }], accepted: ["x"] }, { ...base, id: "2", kind: "predict", variables: [{ id: "v", label: "" }], accepted: { v: ["up"] }, errors: { v: "Kijk naar v." } }];
    const good = { "1": { kind: "choice", optionId: "x" }, "2": { kind: "predict", values: { v: "up" } } } as const;
    expect(evaluate({ steps }, good).verdict).toBe("zelfstandig");
    expect(evaluate({ steps }, good, { assisted: true }).verdict).toBe("met-hulp");
    const wrong = evaluate({ steps }, { ...good, "2": { kind: "predict", values: { v: "down" } } });
    expect(wrong.verdict).toBe("fout");
    expect(wrong.firstError).toMatchObject({ stepId: "2", feedback: "Kijk naar v." });
    expect(evaluate({ steps }, good, { unusable: true }).verdict).toBe("onbeoordeelbaar");
  });
});

describe("herhaalplanning", () => {
  const day = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString();
  it("1, 3, 7, 14, 30, 30 dagen; vroeg oefenen verschuift niets; fout gaat terug naar morgen", () => {
    let p = recordAttempt(emptyProgress("t", "skelet"), true, "q", day(0));
    expect(p.nextReviewAt).toBe(day(1));
    expect(recordAttempt(p, true, "q", day(0)).nextReviewAt).toBe(day(1));
    let at = 1;
    for (const gap of [3, 7, 14, 30, 30]) { p = recordAttempt(p, true, "q", day(at)); at += gap; expect(p.nextReviewAt).toBe(day(at)); }
    p = recordAttempt(p, false, "q", day(at));
    expect(p).toMatchObject({ reviewStep: 0, open: true, nextReviewAt: day(at + 1) });
  });
  it("een gemengde ronde van tien pakt 4 verschuldigd, 3 zwak, 2 nieuw en 1 bekend", () => {
    const w = world();
    const all = [...w.content.packs.get("skelet")!.targets];
    const save = { ...w.save, progress: { ...w.save.progress } };
    all.slice(0, 30).forEach((t, i) => {
      const kind = i % 3;
      save.progress[t.id] = { ...emptyProgress(t.id, "skelet"), firstIndependentSuccessAt: kind === 1 ? null : day(0), open: kind === 1, nextReviewAt: kind === 0 ? day(1) : "2099-01-01T00:00:00.000Z" };
    });
    const picked = pickPracticeTargets(save, all, 10, "oefenen", day(5), 42);
    const kindOf = (id: string) => { const i = all.findIndex((t) => t.id === id); return i >= 30 ? "nieuw" : ["verschuldigd", "zwak", "bekend"][i % 3]; };
    const count = (k: string) => picked.filter((t) => kindOf(t.id) === k).length;
    expect([count("verschuldigd"), count("zwak"), count("nieuw"), count("bekend")]).toEqual([4, 3, 2, 1]);
    expect(new Set(picked.map((t) => t.id)).size).toBe(10);
  });
});

describe("typen zoals het spel het schrijft", () => {
  const step: TaskStep = { id: "n", kind: "text", prompt: "Naam", accepted: ["kleine hersenen", "cerebellum"], errors: {} };
  it("keurt 'Nederlands (Latijn)' goed als beide namen kloppen, anders niet", () => {
    const passed = (text: string) => checkStep(step, { kind: "text", text }).passed;
    expect(passed("kleine hersenen (cerebellum)")).toBe(true);
    expect(passed("kleine hersenen (cerebrum)")).toBe(false);
    expect(passed("cerebellum")).toBe(true);
  });
});
