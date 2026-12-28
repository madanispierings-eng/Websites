import { describe, expect, it } from "vitest";
import { MODES } from "@/components/city/task/modes";
import { calculate, cellValue, describe as say, fallbackFeedback, nl, solution, validOrder } from "@/components/city/task/text";
import { buildings, getBuilding } from "@/lib/city/catalog";
import { validatePack } from "@/lib/city/content";
import { checkStep, evaluate, isComplete } from "@/lib/city/evaluate";
import { fixtureMedia, fixtures, fixtureSources, regelkamerModel } from "@/lib/city/fixtures";
import type { TaskStep } from "@/lib/city/types";

const CORE: Record<string, TaskStep["kind"][]> = {
  "01": ["hotspot"], "02": ["graph"], "03": ["predict", "curve"], "04": ["order", "predict"], "05": ["hotspot"], "06": ["curve", "number"], "07": ["number"], "08": ["classify"], "09": ["order"],
  "10": ["multi"], "11": ["choice"], "12": ["order", "classify"], "13": ["graph", "multi"], "14": ["order"], "15": ["multi"], "16": ["classify"], "17": ["classify"], "18": ["classify"],
};

describe("spelvormen", () => {
  it("alle 109 gebouwen hebben twee verschillende vormen met een werkblad en een speelbare opdracht", () => {
    expect(buildings).toHaveLength(109);
    const playable = new Set(fixtures.map((f) => f.question.modeId));
    for (const b of buildings) {
      expect(b.modes[0]).not.toBe(b.modes[1]);
      for (const m of b.modes) { expect(MODES[m]?.title, `${b.id} ${m}`).toBeTruthy(); expect(playable.has(m), `${b.id} ${m}`).toBe(true); }
    }
    expect(Object.keys(MODES)).toHaveLength(18);
    expect(playable.size).toBe(18);
  });
  it("elke spelvorm wordt met zijn eigen handeling gespeeld en niet met alleen meerkeuze", () => {
    for (const [mode, kinds] of Object.entries(CORE)) {
      const f = fixtures.find((x) => x.question.modeId === mode)!;
      for (const k of kinds) expect(f.question.steps.map((s) => s.kind), mode).toContain(k);
    }
  });
  it.each(fixtures.map((f) => [f.question.id, f] as const))("%s: technisch geldig, goede en foute antwoorden", (_, { question, valid, invalid }) => {
    expect(getBuilding(question.buildingId).modes).toContain(question.modeId);
    const target = { id: question.targetId, buildingId: question.buildingId, regionId: `${question.buildingId}.1`, part: "test", partTitle: "Test", tags: [], side: null, nameNl: "Test", nameLa: "Test", aliases: [], core: true, sourceIds: ["testinhoud"], reviewStatus: "draft" as const };
    expect(validatePack({ buildingId: question.buildingId, edition: "test", targets: [target], questions: [question], media: fixtureMedia, sources: fixtureSources })).toEqual([]);
    for (const r of valid) {
      expect(evaluate(question, r)).toMatchObject({ verdict: "zelfstandig", firstError: null });
      expect(question.steps.every((s) => isComplete(s, r[s.id]))).toBe(true);
    }
    expect(invalid.length).toBeGreaterThan(0);
    for (const { response, stepId } of invalid) expect(evaluate(question, response)).toMatchObject({ verdict: "fout", firstError: { stepId } });
    for (const s of question.steps) expect(checkStep(s, solution(s)).passed, `${question.id} ${s.id}`).toBe(true);
  });
  it("regelkamer: de uitkomst hangt aan de voorspelling en klopt met het model", () => {
    const { question } = fixtures.find((f) => f.question.modeId === "03")!;
    const at = question.steps.findIndex((s) => s.kind === "predict");
    const curveAt = question.steps.findIndex((s) => s.kind === "curve");
    expect(at).toBeLessThan(curveAt);
    for (const s of question.figures![0].series) expect(s.after).toBe(question.steps[at].id);
    expect([0, 25, 60].map((t) => regelkamerModel(t).output)).toEqual([4.2, 5.25, 6.3]);
  });
});

describe("hulpfuncties van de opdrachten", () => {
  it("leest alleen eenduidige celwaarden", () => {
    expect(["12,5 mg/L", "70 /min", "6 uur", "7,1 × 10⁹/L", "−3 °C"].map(cellValue)).toEqual([12.5, 70, 6, 7.1, -3]);
    expect(["8,5 - 11,0", "80 tot 100", "118/74 mmHg", "Astma", "30–300"].map(cellValue)).toEqual([null, null, null, null, null]);
  });
  it("rekent kladregels uit met voorrang en haakjes", () => {
    const v = (value: number) => ({ value, label: "" });
    expect(calculate([v(2), "+", v(3), "×", v(4)])).toBe(14);
    expect(calculate(["(", v(2), "+", v(3), ")", "×", v(4)])).toBe(20);
    expect(calculate([v(6), "÷", v(0)])).toBeNull();
    expect(calculate([v(6), "÷"])).toBeNull();
    expect(calculate([v(6), v(2)])).toBeNull();
    expect(calculate([])).toBeNull();
  });
  it("toont het merkteken in het Nederlands", () => expect(nl("Wijs [[het scheenbeen|de tibia]] aan")).toBe("Wijs het scheenbeen aan"));
  it("geeft een geldige volgorde die dicht bij die van de speler blijft", () => {
    const step = fixtures.find((f) => f.question.modeId === "04")!.question.steps[0] as Extract<TaskStep, { kind: "order" }>;
    expect(validOrder(step, ["a", "c", "b", "e", "d", "f"])).toEqual(["a", "b", "c", "e", "d", "f"]);
  });
  it("heeft voor elke fout uitleg, ook zonder eigen tekst", () => {
    for (const { question, invalid } of fixtures) for (const { response, stepId } of invalid) {
      const step = question.steps.find((s) => s.id === stepId)!;
      if (!["choice", "hotspot", "text"].includes(step.kind)) expect(fallbackFeedback(step, response[stepId])).not.toBe("");
      expect(say(step, response[stepId])).not.toBe("");
    }
  });
});
