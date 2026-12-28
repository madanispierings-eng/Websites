import { describe, expect, it } from "vitest";
import { validatePack } from "@/lib/city/content";
import { checkStep, evaluate, normalizeText } from "@/lib/city/evaluate";
import { pack } from "@/lib/city/packs/fysio";
import * as m from "@/lib/city/packs/fysio/model";
import type { Question, StepResponse, TaskStep } from "@/lib/city/types";

function antwoord(s: TaskStep, goed: boolean): StepResponse {
  switch (s.kind) {
    case "choice": return { kind: "choice", optionId: goed ? s.accepted[0] : s.options.find((o) => !s.accepted.includes(o.id))!.id };
    case "predict": return { kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, goed ? s.accepted[v.id][0] : (["up", "down", "same"] as const).find((r) => !s.accepted[v.id].includes(r))!])) };
    case "number": { const d = Number(s.rounding.match(/op (\d) decima/)?.[1] ?? 0); return { kind: "number", raw: (goed ? s.value : s.value * 1.5 + 7).toFixed(d).replace(".", ","), unit: s.unit }; }
    case "curve": return { kind: "curve", from: s.target[0] + (goed ? 0 : 3 * s.tolerance), to: s.target[1] };
    default: throw new Error(`onverwachte stap ${s.kind}`);
  }
}
const invullen = (q: Question, fout?: string) => Object.fromEntries(q.steps.map((s) => [s.id, antwoord(s, s.id !== fout)]));

describe("pakket fysio", () => {
  it("is technisch geldig, met genoeg doelen en varianten per gebied", () => {
    expect(validatePack(pack)).toEqual([]);
    expect(pack.targets).toHaveLength(21);
    for (let r = 1; r <= 6; r++) expect(pack.targets.filter((t) => t.regionId === `fysio.${r}`).length, `gebied ${r}`).toBeGreaterThanOrEqual(3);
    for (const t of pack.targets) {
      const qs = pack.questions.filter((q) => q.targetId === t.id);
      expect(qs.length, t.id).toBeGreaterThanOrEqual(2);
      expect(qs.some((q) => q.textOnly), t.id).toBe(true);
      expect(new Set(qs.map((q) => q.stem + q.context + JSON.stringify(q.steps))).size).toBe(qs.length);
    }
    expect(new Set(pack.questions.map((q) => q.modeId))).toEqual(new Set(["03", "06"]));
    expect([...pack.targets, ...pack.questions].every((x) => x.reviewStatus === "draft")).toBe(true);
  });

  it("keurt het goede antwoord goed en elke foute stap af, met uitleg", () => {
    for (const q of pack.questions) {
      expect(evaluate(q, invullen(q)).verdict, q.id).toBe("zelfstandig");
      for (const s of q.steps) {
        const e = evaluate(q, invullen(q, s.id));
        expect(e.firstError?.stepId, `${q.id} ${s.id}`).toBe(s.id);
        expect(e.firstError?.feedback, `${q.id} ${s.id}`).toBeTruthy();
      }
    }
  });

  it("regelkamer: eerst voorspellen, de uitkomst is tot dan afgedekt; grafiekvorm heeft altijd een meetpunt", () => {
    for (const q of pack.questions) {
      expect(q.context, q.id).toMatch(/onstant|berekend|Vergelijk|Bekijk/);
      if (q.modeId === "06") { expect(q.steps[0].kind, q.id).toBe("curve"); continue; }
      expect(q.steps[0].kind, q.id).toBe("predict");
      for (const f of q.figures ?? []) expect(f.series.some((s) => s.after === q.steps[0].id), q.id).toBe(true);
      const voor = q.stem + (q.context ?? "") + q.steps[0].prompt;
      expect(voor).not.toMatch(/doorgerekende curve is nu/);
    }
  });

  it("houdt elke grafiek binnen de assen en elk meetpunt op een getekende curve", () => {
    for (const q of pack.questions) {
      for (const f of q.figures ?? []) {
        for (const s of f.series) for (const [x, y] of s.points) {
          expect(x >= f.x.min - 1e-6 && x <= f.x.max + 1e-6 && y >= f.y.min - 1e-6 && y <= f.y.max + 1e-6, `${q.id} ${s.id} (${x}, ${y})`).toBe(true);
        }
        expect(`${f.y.label} (${f.y.unit})`.length, `${q.id}: aslabel past niet op een telefoon`).toBeLessThanOrEqual(28);
      }
      for (const s of q.steps) if (s.kind === "curve") {
        const f = q.figures!.find((x) => x.id === s.figureId)!;
        expect(s.target.every((t) => t >= f.x.min && t <= f.x.max), q.id).toBe(true);
        // De aflezer volgt de eerste lijn: dat moet de gevraagde curve zijn, niet een hulplijn.
        expect(["ref", "nul", "start"]).not.toContain(f.series[0].id);
        expect(s.tolerance / (f.x.max - f.x.min), q.id).toBeGreaterThanOrEqual(0.015);
      }
    }
  });

  it("verraadt het antwoord niet in optie-id's of opgave", () => {
    for (const q of pack.questions) for (const s of q.steps) if (s.kind === "choice") {
      expect(s.options.map((o) => o.id)).toEqual([..."abcdef"].slice(0, s.options.length));
      const goed = s.options.find((o) => o.id === s.accepted[0])!.label;
      if (goed.length > 12) expect(normalizeText(q.stem + (q.context ?? "")), `${q.id} ${goed}`).not.toContain(normalizeText(goed));
    }
  });

  /** Los van de modelcode nagerekend, met de getallen uit de opgave. */
  const log = Math.log10;
  const verwacht: Record<string, number> = {
    "hersteltijd#1 duur": 15, "hersteltijd#2 duur": 20, "hersteltijd#3 uitkomst": 0.693147 / 0.1,
    "sterkte#1 uitkomst": 0.03 / 0.06, "sterkte#2 uitkomst": 0.02 / 0.02,
    "isotoon#1 uitkomst": 14 + 1.5, "isotoon#2 uitkomst": (100 * 2) / 12,
    "water-zonder-zout#1 uitkomst": (1.5 * 28) / 42, "water-zonder-zout#2 uitkomst": (36 * 290) / 33, "zoutbelasting#2 uitkomst": (36 * 290 + 300) / 36,
    "verdelingsvolume#1 uitkomst": 600 / 15, "verdelingsvolume#2 uitkomst": 420 / 30, "verdelingsvolume#3 uitkomst": 40,
    "osmolariteit#1 uitkomst": 290, "osmolariteit#2 uitkomst": 275,
    "celvolume#1 uitkomst": 40 + (60 * 290) / 200, "celvolume#2 uitkomst": 40 + (60 * 290) / 400, "celvolume#3 uitkomst": 70,
    "concentratieverschil#1 uitkomst": (12 - 4) * 0.5, "concentratieverschil#2 uitkomst": (11 - 9) * 0.4, "concentratieverschil#3 uitkomst": 12 * 0.3,
    "dikte-oppervlak#1 uitkomst": 25, "dikte-oppervlak#3 uitkomst": 75, "evenwicht#1 uitkomst": 8, "evenwicht#2 uitkomst": 8, "evenwicht#3 uitkomst": 9,
    "diffusietijd#1 uitkomst": 200 ** 2 / 2000, "diffusietijd#2 uitkomst": 100 ** 2 / 1000, "diffusietijd#3 uitkomst": 9,
    "nernst-kalium#1 uitkomst": 61.5 * log(8 / 140), "nernst-kalium#2 uitkomst": 61.5 * log(3 / 120), "nernst-kalium#3 uitkomst": 61.5 * log(5 / 100),
    "nernst-lading#1 uitkomst": 61.5 * log(12), "nernst-lading#2 uitkomst": -61.5 * log(5.5),
    "rustpotentiaal#1 uitkomst": (-45 + 6) / 0.6, "rustpotentiaal#2 uitkomst": (-63 + 6) / 0.8, "rustpotentiaal#3 uitkomst": -75,
    "drijvende-kracht#1 kracht": 30, "drijvende-kracht#2 kracht": -40, "drijvende-kracht#3 uitkomst": 20,
  };
  it("rekent elke getaluitkomst onafhankelijk na", () => {
    const periodes = new Set(["vertraging#1 duur", "vertraging#2 duur"]); // zie de modeltest hieronder
    for (const q of pack.questions) for (const s of q.steps) if (s.kind === "number") {
      const key = `${q.id.replace("fysio.", "")} ${s.id}`;
      if (periodes.has(key)) continue;
      expect(verwacht[key], key).toBeDefined();
      expect(s.value, key).toBeCloseTo(verwacht[key], 4);
    }
  });

  it("elke voorspelling met grafiek klopt met de berekende curve", () => {
    // [vraag, variabele, reeks, tijdstip, drempel waaronder het 'gelijk' heet]
    const controles: [string, string, string, number, number][] = [
      ["verstoring#1", "v1", "t", 70, 0.05], ["verstoring#1", "v2", "t", 180, 0.05], ["verstoring#2", "v1", "t", 80, 0.05], ["verstoring#2", "v2", "t", 240, 0.05],
      ["instelpunt#1", "v2", "t", 180, 0.05], ["instelpunt#2", "v2", "t", 180, 0.05],
      ["isotoon#1", "v1", "ecv", 60, 0.01], ["isotoon#1", "v2", "icv", 60, 0.01], ["water-zonder-zout#1", "v1", "ecv", 60, 0.01], ["water-zonder-zout#1", "v2", "icv", 60, 0.01],
      ["zoutbelasting#1", "v1", "ecv", 60, 0.01], ["zoutbelasting#1", "v2", "icv", 60, 0.01],
      ["celvolume#1", "v1", "v", 60, 0.5], ["celvolume#2", "v1", "v", 60, 0.5], ["doordringend#1", "v1", "v", 10, 0.5], ["doordringend#1", "v2", "v", 240, 0.5], ["doordringend#2", "v1", "v", 10, 0.5], ["doordringend#2", "v2", "v", 240, 0.5],
      ["evenwicht#1", "v1", "a", 60, 0.05], ["evenwicht#1", "v2", "b", 60, 0.05], ["rustpotentiaal#1", "v1", "v", 10, 0.5], ["rustpotentiaal#2", "v1", "v", 10, 0.5], ["positief#1", "v1", "x", 5, 0.5],
    ];
    for (const [id, variabele, reeks, t, drempel] of controles) {
      const q = pack.questions.find((x) => x.id === `fysio.${id}`)!;
      const p = q.figures![0].series.find((s) => s.id === reeks)!.points;
      const d = p.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1] - p[0][1];
      const s = q.steps[0];
      if (s.kind !== "predict") throw new Error(id);
      expect(s.accepted[variabele], `${id} ${variabele} ${d}`).toEqual([Math.abs(d) < drempel ? "same" : d > 0 ? "up" : "down"]);
    }
  });
});

describe("rekenmodel", () => {
  it("regelkring: de exacte oplossing klopt met numerieke integratie en met q / k", () => {
    const r = { T0: 37, k: 0.05, q: 0.04, aan: 10, uit: 70 };
    const num = m.integreer(([T], t) => [-r.k * (T - r.T0) + (t >= r.aan && t < r.uit ? r.q : 0)], [37], 180, 0.01);
    for (const t of [5, 10, 40, 70, 71, 100, 180]) expect(m.regelkring(r, t)).toBeCloseTo(num[Math.round(t / 0.01)].y[0], 3);
    expect(m.regelkring(r, 70)).toBeCloseTo(37.7602, 4);
    expect(m.regelkring({ ...r, uit: 1e6 }, 1e5) - 37).toBeCloseTo(m.blijvendeAfwijking(r.q, r.k), 9);
    expect(m.regelkring(r, 70 + m.halveringstijd(r.k)) - 37).toBeCloseTo((m.regelkring(r, 70) - 37) / 2, 9);
  });
  it("het proefscenario: aflezen, voorspellen en concluderen worden los beoordeeld", () => {
    const q = pack.questions.find((x) => x.id === "fysio.verstoring#1")!;
    const punten = q.figures![0].series.find((s) => s.after === "voorspelling")!.points;
    const top = punten.reduce((a, p) => (p[1] > a[1] ? p : a));
    expect(top[0]).toBe(70);
    const curve = q.steps[1];
    expect(checkStep(curve, { kind: "curve", from: 72, to: 72 }).passed).toBe(true);
    expect(checkStep(curve, { kind: "curve", from: 60, to: 60 })).toEqual({ passed: false, key: "te-vroeg" });
    expect(evaluate(q, invullen(q, "voorspelling")).checks.map((c) => c.passed)).toEqual([false, true, true]);
  });
  it("vertraagde terugkoppeling voldoet aan de vergelijking en de periode is die van de curve", () => {
    for (const [k, tau, id] of [[0.65, 2, 1], [0.45, 3, 2]] as const) {
      for (const t of [tau * 1.5, tau * 3.3, tau * 7.2]) {
        const helling = (m.vertraagd(k, tau, 1, t + 1e-4) - m.vertraagd(k, tau, 1, t - 1e-4)) / 2e-4;
        expect(helling).toBeCloseTo(-k * m.vertraagd(k, tau, 1, t - tau), 5);
      }
      const [a, b] = m.toppen(k, tau, 12 * tau);
      const s = pack.questions.find((q) => q.id === `fysio.vertraging#${id}`)!.steps[1];
      expect(s.kind === "number" && s.value).toBeCloseTo(b - a, 6);
      expect(m.vertraagd(k, tau, 1, b)).toBeLessThan(m.vertraagd(k, tau, 1, a));
    }
  });
  it("zelfversterking is de oplossing van de groeivergelijking", () => {
    const num = m.integreer(([x]) => [0.5 * x * (1 - x / 100)], [2], 20, 0.01);
    for (const t of [2, 7.8, 20]) expect(m.zelfversterking(2, 0.5, 100, t)).toBeCloseTo(num[Math.round(t * 100)].y[0], 5);
  });
  it("waterverdeling behoudt water en deeltjes", () => {
    const voor = { ecv: 14, icv: 28, osm: 290 };
    for (const [l, mos] of [[1.5, 435], [1.5, 0], [0.5, 500], [-3, 0]]) {
      const na = m.verdeelWater(voor, l, mos);
      expect(na.ecv + na.icv).toBeCloseTo(42 + l, 9);
      expect((na.ecv + na.icv) * na.osm).toBeCloseTo(42 * 290 + mos, 6);
      expect(na.icv * na.osm).toBeCloseTo(28 * 290, 6);
    }
  });
  it("celmodel eindigt in het evenwicht van Boyle-van 't Hoff; ureum geeft geen blijvend effect", () => {
    const bad = { osmStart: 290, zout: 200, ureum: 0, vast: 40, Lp: 0.02, Pu: 0 };
    expect(m.celverloop(bad, 200).at(-1)![1]).toBeCloseTo(m.celvolume(290, 200, 40), 2);
    expect(m.celverloop({ ...bad, zout: 290, ureum: 100, Pu: 2 }, 3000).at(-1)![1]).toBeCloseTo(100, 2);
  });
  it("Fick, twee ruimten, Nernst en rustpotentiaal", () => {
    expect(m.fick(2, 3, 4, 6)).toBe(4);
    const [a, b] = m.tweeRuimten(12, 4, 0.1, 5);
    expect(a + b).toBeCloseTo(16, 9);
    expect(a - b).toBeCloseTo(8 * Math.exp(-0.5), 9);
    expect((8.314462 * 310.15 * Math.LN10 * 1000) / 96485.33).toBeCloseTo(m.NERNST, 1);
    expect(m.nernst(10, 10, 1)).toBeCloseTo(0, 9);
    expect(m.nernst(100, 10, 2)).toBeCloseTo(30.75, 9);
    const ionen = [{ g: 9, E: -90 }, { g: 1, E: 60 }];
    expect(ionen.reduce((s, i) => s + i.g * (m.rustpotentiaal(ionen) - i.E), 0)).toBeCloseTo(0, 9);
  });
});
