import type { CheckResult, Evaluation, NumberStep, Question, StepResponse, TaskResponse, TaskStep } from "./types";

/** Hoofdletters, spaties, accenten en leestekens gelijktrekken. Bewust géén gok op bijna-goede spelling. */
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[.,;:()'’"-]/g, " ").replace(/\s+/g, " ").trim();
}

/** Een lidwoord vooraan is geen fout: "het schouderblad" is hetzelfde antwoord als "schouderblad". */
const bareName = (text: string) => normalizeText(text).replace(/^(de|het|een) (?=\S)/, "");

/** Komma en punt als decimaalteken; een duizendpunt alleen als hij eenduidig is (1.000,5 of 1.234.567). */
export function parseNumber(raw: string): number | null {
  let t = raw.replace(/\s/g, "").replace("−", "-");
  if (t.includes(",") && t.includes(".")) t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  else if (/^[-+]?[1-9]\d{0,2}(\.\d{3}){2,}$/.test(t)) t = t.replace(/\./g, "");
  else t = t.replace(",", ".");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  return Number(t);
}

/** Alle lezingen van een invoer: "1.800" kan 1,8 en 1800 betekenen. */
function readings(raw: string): number[] {
  const value = parseNumber(raw);
  if (value === null) return [];
  const t = raw.replace(/\s/g, "").replace("−", "-");
  return /^[-+]?[1-9]\d{0,2}\.\d{3}$/.test(t) ? [value, Number(t.replace(".", ""))] : [value];
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));
const edgeKey = (e: readonly [string, string], directed: boolean) => (directed || e[0] < e[1] ? `${e[0]}>${e[1]}` : `${e[1]}>${e[0]}`);

function checkNumber(step: NumberStep, raw: string, unit: string): { passed: boolean; key: string } {
  const values = readings(raw);
  if (!values.length) return { passed: false, key: "getal" };
  const factor = unit === step.unit ? 1 : step.altUnits?.find((u) => u.unit === unit)?.factor;
  if (factor === undefined) return { passed: false, key: "eenheid" };
  const judged = values.map((v) => judgeValue(step, v * factor));
  return judged.find((j) => j.passed) ?? judged.find((j) => j.key === "afronding") ?? judged[0];
}

function judgeValue(step: NumberStep, inBase: number): { passed: boolean; key: string } {
  const slack = step.tolerance + Math.abs(step.value) * 1e-9;
  if (Math.abs(inBase - step.value) <= slack) return { passed: true, key: "" };
  // Macht van tien ernaast: herkenbare schaalfout.
  if (inBase !== 0 && step.value !== 0) {
    const ratio = Math.log10(Math.abs(inBase / step.value));
    if (Math.round(ratio) !== 0 && Math.abs(ratio - Math.round(ratio)) < 0.01) return { passed: false, key: "schaal" };
  }
  // Alleen vlak buiten de gevraagde precisie is het afronding; verder weg kan het een denkfout zijn.
  if (Math.abs(inBase - step.value) <= Math.min(Math.abs(step.value) * 0.05, step.tolerance * 3)) return { passed: false, key: "afronding" };
  return { passed: false, key: "waarde" };
}

/** Beoordeelt één stap. `key` wijst de passende foutuitleg aan. */
export function checkStep(step: TaskStep, response: StepResponse | undefined): { passed: boolean; key: string } {
  if (!response || response.kind !== step.kind) return { passed: false, key: "leeg" };
  switch (step.kind) {
    case "choice": {
      const r = response as Extract<StepResponse, { kind: "choice" }>;
      return { passed: step.accepted.includes(r.optionId), key: r.optionId };
    }
    case "multi": {
      const r = response as Extract<StepResponse, { kind: "multi" }>;
      if (step.accepted.some((set) => sameSet(set, r.optionIds))) return { passed: true, key: "" };
      const wrong = r.optionIds.find((o) => !step.accepted.some((set) => set.includes(o)));
      const missing = step.accepted[0]?.find((o) => !r.optionIds.includes(o));
      return { passed: false, key: wrong ?? (missing ? `mist:${missing}` : "*") };
    }
    case "hotspot": {
      const r = response as Extract<StepResponse, { kind: "hotspot" }>;
      return { passed: step.accepted.includes(r.regionId), key: r.regionId };
    }
    case "text": {
      const r = response as Extract<StepResponse, { kind: "text" }>;
      const given = bareName(r.text);
      const known = (name: string) => bareName(name) !== "" && step.accepted.some((a) => bareName(a) === bareName(name));
      // "kleine hersenen (cerebellum)", zoals het spel het zelf schrijft: goed als beide namen kloppen.
      const both = /^([^()]+)\(([^()]+)\)\s*$/.exec(r.text);
      return { passed: known(r.text) || Boolean(both && known(both[1]) && known(both[2])), key: given };
    }
    case "number": {
      const r = response as Extract<StepResponse, { kind: "number" }>;
      return checkNumber(step, r.raw, r.unit);
    }
    case "order": {
      const { order } = response as Extract<StepResponse, { kind: "order" }>;
      if (new Set(order).size !== order.length) return { passed: false, key: "dubbel" };
      const missing = step.required.find((id) => !order.includes(id));
      if (missing) return { passed: false, key: `mist:${missing}` };
      const extra = order.find((id) => !step.required.includes(id));
      if (extra) return { passed: false, key: extra };
      const broken = step.before.find(([a, b]) => order.indexOf(a) > order.indexOf(b));
      return broken ? { passed: false, key: `${broken[0]}>${broken[1]}` } : { passed: true, key: "" };
    }
    case "classify": {
      const { bins } = response as Extract<StepResponse, { kind: "classify" }>;
      const bad = step.items.find((i) => !(step.accepted[i.id] ?? []).includes(bins[i.id]));
      return bad ? { passed: false, key: bad.id } : { passed: true, key: "" };
    }
    case "graph": {
      const { edges } = response as Extract<StepResponse, { kind: "graph" }>;
      const given = [...new Set(edges.map((e) => edgeKey(e, step.directed)))];
      const solutions = step.accepted.map((s) => s.map((e) => edgeKey(e, step.directed)));
      if (solutions.some((s) => sameSet(s, given))) return { passed: true, key: "" };
      const wrong = given.find((e) => !solutions.some((s) => s.includes(e)));
      const missing = solutions[0]?.find((e) => !given.includes(e));
      return { passed: false, key: wrong ?? (missing ? `mist:${missing}` : "*") };
    }
    case "predict": {
      const { values } = response as Extract<StepResponse, { kind: "predict" }>;
      const bad = step.variables.find((v) => !(step.accepted[v.id] ?? []).includes(values[v.id]));
      return bad ? { passed: false, key: bad.id } : { passed: true, key: "" };
    }
    case "curve": {
      const r = response as Extract<StepResponse, { kind: "curve" }>;
      const near = (a: number, b: number) => Math.abs(a - b) <= step.tolerance + 1e-9;
      if (step.mode === "point") return { passed: near(r.from, step.target[0]), key: r.from < step.target[0] ? "te-vroeg" : "te-laat" };
      const [from, to] = r.from <= r.to ? [r.from, r.to] : [r.to, r.from];
      if (!near(from, step.target[0])) return { passed: false, key: "begin" };
      return { passed: near(to, step.target[1]), key: "eind" };
    }
  }
}

/**
 * Eén oordeel voor alle spelvormen: dezelfde handelingen geven altijd hetzelfde resultaat.
 * Alleen als alle verplichte controles kloppen, zonder hulp, is een opdracht "zelfstandig" goed.
 */
export function evaluate(question: Pick<Question, "steps">, response: TaskResponse, options: { assisted?: boolean; unusable?: boolean } = {}): Evaluation {
  if (options.unusable || question.steps.length === 0) return { verdict: "onbeoordeelbaar", checks: [], firstError: null };
  const checks: CheckResult[] = question.steps.map((step) => {
    const { passed, key } = checkStep(step, response[step.id]);
    return { stepId: step.id, passed, critical: Boolean(step.critical), feedback: passed ? null : (step.errors?.[key] ?? step.errors?.["*"] ?? null) };
  });
  const firstError = checks.find((c) => !c.passed) ?? null;
  return { verdict: firstError ? "fout" : options.assisted ? "met-hulp" : "zelfstandig", checks, firstError };
}

/** Is er genoeg ingevuld om te bevestigen? (Een tik in lege ruimte is dus nooit een antwoord.) */
export function isComplete(step: TaskStep, r: StepResponse | undefined): boolean {
  if (!r || r.kind !== step.kind) return false;
  switch (r.kind) {
    case "choice": return r.optionId !== "";
    case "multi": return r.optionIds.length >= ((step.kind === "multi" && step.min) || 1);
    case "hotspot": return r.regionId !== "";
    case "text": return r.text.trim() !== "";
    case "number": return parseNumber(r.raw) !== null && r.unit !== "";
    case "order": return step.kind === "order" && r.order.length >= step.required.length;
    case "classify": return step.kind === "classify" && step.items.every((i) => r.bins[i.id]);
    case "graph": return r.edges.length > 0;
    case "predict": return step.kind === "predict" && step.variables.every((v) => r.values[v.id]);
    case "curve": return Number.isFinite(r.from) && Number.isFinite(r.to);
  }
}
