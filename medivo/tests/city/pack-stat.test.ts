import { describe, expect, it } from "vitest";
import { validatePack } from "@/lib/city/content";
import { checkStep, evaluate, isComplete, normalizeText } from "@/lib/city/evaluate";
import { pack } from "@/lib/city/packs/stat";
import * as r from "@/lib/city/packs/stat/reken";
import type { Question, StepResponse, TaskStep } from "@/lib/city/types";

function antwoord(s: TaskStep, goed: boolean): StepResponse {
  switch (s.kind) {
    case "choice": return { kind: "choice", optionId: goed ? s.accepted[0] : s.options.find((o) => !s.accepted.includes(o.id))!.id };
    case "multi": return { kind: "multi", optionIds: goed ? [...s.accepted[0]].reverse() : s.accepted[0].slice(1) };
    case "classify": return { kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, goed ? s.accepted[i.id][0] : s.bins.find((b) => !s.accepted[i.id].includes(b.id))!.id])) };
    case "number": { const d = Number(s.rounding.match(/op (\d) decima/)?.[1] ?? 0); return { kind: "number", raw: (goed ? s.value : s.value * 1.5 + 7).toFixed(d).replace(".", ","), unit: s.unit }; }
    case "curve": return { kind: "curve", from: s.target[0] + (goed ? 0 : 3 * s.tolerance), to: s.target[1] };
    default: throw new Error(`onverwachte stap ${s.kind}`);
  }
}
const invullen = (q: Question, fout?: string) => Object.fromEntries(q.steps.map((s) => [s.id, antwoord(s, s.id !== fout)]));
const vraag = (id: string) => pack.questions.find((q) => q.id === `stat.${id}`)!;

describe("pakket stat", () => {
  it("is technisch geldig, met genoeg doelen en varianten per gebied", () => {
    expect(validatePack(pack)).toEqual([]);
    expect(pack.targets).toHaveLength(18);
    for (let g = 1; g <= 6; g++) expect(pack.targets.filter((t) => t.regionId === `stat.${g}`), `gebied ${g}`).toHaveLength(3);
    for (const t of pack.targets) {
      const qs = pack.questions.filter((q) => q.targetId === t.id);
      expect(qs.length, t.id).toBeGreaterThanOrEqual(2);
      expect(qs.some((q) => q.textOnly), t.id).toBe(true);
      expect(new Set(qs.map((q) => JSON.stringify([q.table, q.figures]))).size, t.id).toBe(qs.length);
    }
    expect([...pack.targets, ...pack.questions].every((x) => x.reviewStatus === "draft")).toBe(true);
  });

  it("speelt elke vorm echt: rekenlab met tabel en berekening, grafiek met meetpunt", () => {
    for (const q of pack.questions) {
      if (q.modeId === "07") { expect(q.table, q.id).toBeDefined(); expect(q.steps.some((s) => s.kind === "number"), q.id).toBe(true); }
      else { expect(q.modeId).toBe("06"); expect(q.steps[0].kind, q.id).toBe("curve"); }
    }
    expect(new Set(pack.questions.map((q) => q.modeId)).size).toBe(2);
  });

  it("keurt het goede antwoord goed en elke foute stap af, met uitleg", () => {
    for (const q of pack.questions) {
      const goed = invullen(q);
      expect(evaluate(q, goed).verdict, q.id).toBe("zelfstandig");
      for (const s of q.steps) {
        expect(isComplete(s, goed[s.id]), `${q.id} ${s.id}`).toBe(true);
        const e = evaluate(q, invullen(q, s.id));
        expect(e.firstError?.stepId, `${q.id} ${s.id}`).toBe(s.id);
        expect(e.firstError?.feedback, `${q.id} ${s.id}`).toBeTruthy();
      }
    }
  });

  it("houdt grafieken binnen de assen en verraadt niets in opties", () => {
    for (const q of pack.questions) {
      for (const f of q.figures ?? []) for (const s of f.series) for (const [x, y] of s.points) {
        expect(x >= f.x.min - 1e-6 && x <= f.x.max + 1e-6 && y >= f.y.min - 1e-6 && y <= f.y.max + 1e-6, `${q.id} ${s.id} (${x}, ${y})`).toBe(true);
      }
      for (const s of q.steps) if (s.kind === "choice" || s.kind === "multi") {
        expect(s.options.map((o) => o.id)).toEqual([..."abcdefgh"].slice(0, s.options.length));
        const goed = s.kind === "choice" ? s.options.find((o) => o.id === s.accepted[0])!.label : "";
        if (goed.length > 12) expect(normalizeText(q.stem + (q.context ?? "")), q.id).not.toContain(normalizeText(goed));
      }
    }
  });

  // Los nagerekend uit de tabel die de student ziet (rij en kolom vanaf 0), dus niet uit de pakketcode.
  type Kolom = (k: number) => number[];
  const som = (x: number[]) => x.reduce((a, b) => a + b, 0);
  const gem = (x: number[]) => som(x) / x.length;
  const sort = (x: number[]) => [...x].sort((a, b) => a - b);
  const kruis = (x: number[], y: number[]) => som(x.map((v, i) => v * y[i])) - x.length * gem(x) * gem(y);
  const se = (k: Kolom, s: number, n: number) => k(1)[s] / Math.sqrt(k(1)[n]);
  const formules: Record<string, (k: Kolom, q: Question) => number> = {
    "noemer#1 uitkomst": (k) => (100 * k(1)[3]) / k(1)[1], "noemer#2 uitkomst": (k) => (100 * k(2)[0]) / k(1)[0], "noemer#3 uitkomst": (k) => (k(1)[2] / 100) * k(1)[1],
    "meetniveau#1 uitkomst": (_, q) => (100 * q.table!.rows.filter((x) => x.cells[1] === "O").length) / q.table!.rows.length,
    "meetniveau#2 uitkomst": (_, q) => (100 * q.table!.rows.filter((x) => x.cells[1] === "Leiden").length) / q.table!.rows.length,
    "incidentie#1 risico": (k) => k(1)[0] - k(1)[1], "incidentie#2 risico": (k) => k(1)[0] - k(1)[1],
    "incidentie#1 uitkomst": (k) => (100 * k(1)[2]) / (k(1)[0] - k(1)[1]), "incidentie#2 uitkomst": (k) => (100 * k(1)[2]) / (k(1)[0] - k(1)[1]),
    "scheefheid#3 gemiddelde": (k) => gem(k(1)), "scheefheid#3 mediaan": (k) => sort(k(1))[4],
    "cumulatief#1 aandeel": (_, q) => { const p = q.figures![0].series[0].points; const op = (x: number) => p.find((v) => v[0] === x)![1]; return op(15) - op(10); },
    "cumulatief#2 totaal": (k) => som(k(1)), "cumulatief#2 uitkomst": (k) => (100 * (k(1)[0] + k(1)[1])) / som(k(1)),
    "normaalgebied#2 uitkomst": (k) => k(1)[1] - 1.96 * k(1)[2], "normaalgebied#2 aantal": (k) => 0.95 * k(1)[0],
    "standaarddeviatie#1 gemiddelde": (k) => gem(k(1)), "standaarddeviatie#2 gemiddelde": (k) => gem(k(1)),
    "standaarddeviatie#1 sd": (k) => Math.sqrt(kruis(k(1), k(1)) / 4), "standaarddeviatie#2 sd": (k) => Math.sqrt(kruis(k(1), k(1)) / 4),
    "kwartielafstand#1 q1": (k) => (sort(k(1))[1] + sort(k(1))[2]) / 2, "kwartielafstand#1 q3": (k) => (sort(k(1))[5] + sort(k(1))[6]) / 2, "kwartielafstand#1 uitkomst": () => 13.5 - 5.5,
    "kwartielafstand#2 uitkomst": () => (44 + 50) / 2 - (26 + 30) / 2,
    "z-score#1 uitkomst": (k) => (172 - k(1)[0]) / k(1)[1], "z-score#2 uitkomst": () => 30 / 15,
    "standaardfout#1 uitkomst": (k) => se(k, 1, 2), "standaardfout#2 uitkomst": () => 4,
    ...Object.fromEntries([1, 2].flatMap((n) => [
      [`bi-gemiddelde#${n} se`, (k: Kolom) => se(k, 1, 2)], [`bi-gemiddelde#${n} onder`, (k: Kolom) => k(1)[0] - 1.96 * se(k, 1, 2)], [`bi-gemiddelde#${n} boven`, (k: Kolom) => k(1)[0] + 1.96 * se(k, 1, 2)],
      [`t-toets#${n} t`, (k: Kolom) => (k(1)[0] - k(1)[1]) / se(k, 2, 3)],
      [`pearson#${n} teller`, (k: Kolom) => kruis(k(1), k(2))], [`pearson#${n} r`, (k: Kolom) => kruis(k(1), k(2)) / Math.sqrt(kruis(k(1), k(1)) * kruis(k(2), k(2)))],
    ])),
    "bi-verschil#2 verschil": (k) => k(1)[0] - k(1)[1], "bi-verschil#2 onder": (k) => k(1)[0] - k(1)[1] - 1.96 * k(1)[2], "bi-verschil#2 boven": (k) => k(1)[0] - k(1)[1] + 1.96 * k(1)[2],
    "p-waarde#2 teller": (k) => k(1)[0] + k(1)[3], "p-waarde#2 p": (k) => (k(1)[0] + k(1)[3]) / som(k(1)),
    "power#2 power": (k) => (100 * k(1)[0]) / (k(1)[0] + k(2)[0]), "power#2 alfa": (k) => (100 * k(1)[1]) / (k(1)[1] + k(2)[1]),
    "regressie#1 helling": () => 5.9, "regressie#2 helling": (k) => kruis(k(1), k(2)) / kruis(k(1), k(1)),
    "regressie#2 start": (k) => gem(k(2)) - (kruis(k(1), k(2)) / kruis(k(1), k(1))) * gem(k(1)), "regressie#2 voorspelling": () => 5.5 + 2.1 * 7,
    "verklaarde-variantie#1 uitkomst": (k) => 100 * k(1)[0] ** 2, "verklaarde-variantie#2 uitkomst": (k) => 100 * k(1)[1] ** 2,
  };
  it("rekent elke getaluitkomst na uit de getoonde dataset", () => {
    const gebruikt = new Set<string>();
    for (const q of pack.questions) for (const s of q.steps) if (s.kind === "number") {
      const key = `${q.id.replace("stat.", "")} ${s.id}`;
      const kolom: Kolom = (k) => q.table!.rows.map((x) => parseFloat(x.cells[k].replace("−", "-").replace(",", ".")));
      expect(formules[key], key).toBeDefined();
      expect(s.value, key).toBeCloseTo(formules[key](kolom, q), 6);
      gebruikt.add(key);
    }
    expect(Object.keys(formules).filter((k) => !gebruikt.has(k))).toEqual([]);
  });

  it("rekent de afleespunten na", () => {
    const doel = (id: string) => { const s = vraag(id).steps[0]; return s.kind === "curve" ? s.target : []; };
    const verwacht: Record<string, number[]> = {
      "scheefheid#1": [3], "scheefheid#2": [8.5], "cumulatief#1": [12.5], "normaalgebied#1": [120 - 19.6, 120 + 19.6], "kwartielafstand#2": [28, 47], "z-score#2": [76],
      "standaardfout#2": [100], "bi-verschil#1": [-5.96, -2.04], "p-waarde#1": [1.96], "power#1": [(2 * 100 * (1.96 + 0.841621) ** 2) / 25], "pearson#3": [6], "regressie#1": [50],
    };
    expect(pack.questions.filter((q) => q.modeId === "06").map((q) => q.id.replace("stat.", "")).sort()).toEqual(Object.keys(verwacht).sort());
    for (const [id, w] of Object.entries(verwacht)) w.forEach((v, i) => expect(doel(id)[i], id).toBeCloseTo(v, 2));
  });

  it("de conclusies volgen uit de gegevens", () => {
    const goed = (id: string, stap: string) => { const s = vraag(id).steps.find((x) => x.id === stap)!; return s.kind === "choice" ? s.options.find((o) => o.id === s.accepted[0])!.label : ""; };
    const ligduur = [1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 11, 13];
    expect(gem(ligduur)).toBeGreaterThan(r.mediaan(ligduur));
    expect(goed("scheefheid#1", "maten")).toContain("hoger dan de mediaan");
    const cijfers = [3.2, 3.8, 4.1, 4.6, 5.3, 5.5, 5.9, 6.1, 6.4, 6.6, 6.8, 7.0, 7.2, 7.5, 7.7, 7.9, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.8, 8.9, 9.1, 9.4];
    expect(gem(cijfers)).toBeLessThan(r.mediaan(cijfers));
    expect(goed("scheefheid#2", "maten")).toContain("lager dan de mediaan");
    expect(goed("t-toets#1", "besluit")).toContain("niet"); // t = 2,0 < 2,06
    expect(goed("t-toets#2", "besluit")).not.toContain("niet"); // t = 3,0 > 2,03
    const [x, y] = [[1, 2, 3, 4, 5, 6, 7, 8], [2, 3, 5, 5, 6, 1, 7, 9]];
    const zonder = (a: number[]) => a.filter((_, i) => i !== 5);
    expect(r.correlatie(zonder(x), zonder(y))).toBeGreaterThan(r.correlatie(x, y) + 0.1);
    expect(r.tweezijdig(1.5)).toBeGreaterThan(0.05);
  });

  it("herkent de verkeerde noemer en de ruwe schaalfout", () => {
    const s = vraag("noemer#1").steps.find((x) => x.id === "uitkomst")!;
    expect(checkStep(s, { kind: "number", raw: "12", unit: "%" })).toEqual({ passed: false, key: "waarde" }); // 96 / 800
    expect(checkStep(s, { kind: "number", raw: "0,15", unit: "%" }).key).toBe("schaal");
    expect(checkStep(s, { kind: "number", raw: "0,15", unit: "deel van 1" }).passed).toBe(true);
  });
});

describe("rekenregels", () => {
  it("normale verdeling, power en kwartielen kloppen met bekende waarden", () => {
    expect(r.phi(0)).toBe(0.5);
    expect(r.phi(1.96)).toBeCloseTo(0.9750021, 6);
    expect(r.phi(-1)).toBeCloseTo(0.1586553, 6);
    expect(r.phi(4)).toBeCloseTo(0.9999683, 6);
    expect(r.power(63, 5, 10)).toBeCloseTo(0.8013, 2);
    expect(r.kwartielen([7, 1, 3, 5, 9])).toEqual([2, 8]);
    expect(r.regressie([0, 1, 2], [1, 3, 5])).toEqual({ helling: 2, start: 1 });
  });
  it("elk histogram telt alle waarnemingen precies één keer", () => {
    for (const [id, n] of [["scheefheid#1", 19], ["scheefheid#2", 27]] as const) {
      const p = vraag(id).figures![0].series[0].points;
      expect(som4(p)).toBe(n);
    }
  });
});
/** Elke staaf bestaat uit vier punten; het tweede heeft de hoogte. */
const som4 = (p: [number, number][]) => p.filter((_, i) => i % 4 === 1).reduce((a, [, y]) => a + y, 0);
