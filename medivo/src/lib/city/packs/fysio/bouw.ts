import type { ChoiceStep, CurveStep, DataTable, Figure, LearningTarget, NumberStep, Option, PredictStep, Question, TaskStep } from "../../types";

/** Bouwstenen voor opdrachten met rekenwerk en grafieken (Fysiologiecentrale en Statistiekatelier). */

/** Nederlandse notatie met een vast aantal decimalen. */
export const nl = (x: number, d = 0) => x.toFixed(d).replace(/^-(?=[0.]*$)/, "").replace("-", "−").replace(".", ",");

/** Vaste plek per opgave, zodat het goede antwoord niet altijd vooraan staat. */
const plek = (tekst: string, n: number) => [...tekst].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % n;

/** Meerkeuze met neutrale optie-id's; elke afleider heeft een eigen uitleg. */
export function keuze(id: string, prompt: string, goed: string, fout: [label: string, uitleg: string][], extra: Partial<ChoiceStep> = {}): ChoiceStep {
  const labels = fout.map(([l]) => l);
  const i = plek(prompt + goed, fout.length + 1);
  labels.splice(i, 0, goed);
  const options: Option[] = labels.map((label, n) => ({ id: "abcdef"[n], label }));
  const errors = Object.fromEntries(fout.map(([l, uitleg]) => [options.find((o) => o.label === l)!.id, uitleg]));
  return { id, kind: "choice", prompt, options, accepted: ["abcdef"[i]], errors, ...extra };
}

/** Rekenuitkomst: volle precisie als sleutel, marge van een halve laatste decimaal tenzij anders opgegeven. */
export function getal(id: string, prompt: string, value: number, unit: string, decimalen: number, fout: string, extra: Partial<NumberStep> = {}): NumberStep {
  return {
    id, kind: "number", prompt, value, unit, tolerance: 0.5 * 10 ** -decimalen,
    rounding: decimalen === 0 ? "Rond pas aan het eind af op een heel getal." : `Rond pas aan het eind af op ${decimalen} ${decimalen === 1 ? "decimaal" : "decimalen"}.`,
    errors: {
      waarde: fout, "*": fout,
      afronding: "Je zit dichtbij. Reken met alle decimalen door en rond pas de einduitkomst af.",
      schaal: "Je zit een macht van tien ernaast. Controleer de komma en de eenheid.",
    },
    ...extra,
  };
}

export type Richting = "up" | "down" | "same";
export function voorspel(id: string, prompt: string, variabelen: [label: string, richting: Richting, uitleg: string][], reveal: string): PredictStep {
  const ids = variabelen.map((_, i) => `v${i + 1}`);
  return {
    id, kind: "predict", prompt, reveal,
    variables: variabelen.map(([label], i) => ({ id: ids[i], label })),
    accepted: Object.fromEntries(variabelen.map(([, r], i) => [ids[i], [r]])),
    errors: Object.fromEntries(variabelen.map(([, , uitleg], i) => [ids[i], uitleg])),
  };
}

export function aflezen(id: string, prompt: string, figureId: string, target: number | [number, number], tolerance: number, fout: string): CurveStep {
  const punt = typeof target === "number";
  // Op twee decimalen: ruim binnen elke marge en leesbaar als referentie.
  const [van, tot] = (punt ? [target, target] : target).map((x) => Number(x.toFixed(2)));
  return { id, kind: "curve", prompt, figureId, mode: punt ? "point" : "range", target: [van, tot], tolerance, errors: { "*": fout } };
}

type As = [label: string, unit: string, min: number, max: number, stap: number];
const as = ([label, unit, min, max, stap]: As) => ({
  label, unit, min, max, ticks: Array.from({ length: Math.floor((max - min) / stap + 1e-9) + 1 }, (_, i) => Number((min + i * stap).toFixed(6))),
});
/** Hulplijnen staan achteraan: de aflezer in beeld volgt de eerste zichtbare lijn. */
const HULP = new Set(["ref", "nul", "start", "alfa"]);
export const figuur = (id: string, title: string, x: As, y: As, series: Figure["series"]): Figure => ({
  id, title, x: as(x), y: as(y), series: [...series.filter((s) => !HULP.has(s.id)), ...series.filter((s) => HULP.has(s.id))],
});

export const tabel = (title: string, columns: string[], rows: (string | number)[][], note?: string): DataTable => ({
  title, columns, note, rows: rows.map((cells, i) => ({ id: `r${i + 1}`, cells: cells.map((c) => (typeof c === "number" ? String(c).replace("-", "−").replace(".", ",") : c)) })),
});

/** [sleutel, gebied 1..6, onderdeel, onderdeeltitel, naam, schrijfwijzen, tags, bronnen] */
export type DoelRij = [string, number, string, string, string, string[], string[], string[]];
export const doelen = (buildingId: string, rijen: DoelRij[]): LearningTarget[] =>
  rijen.map(([key, gebied, part, partTitle, naam, aliases, tags, sourceIds]) => ({
    id: `${buildingId}.${key}`, buildingId, regionId: `${buildingId}.${gebied}`, part, partTitle, tags, side: null,
    nameNl: naam, nameLa: naam, aliases, core: true, sourceIds, reviewStatus: "draft",
  }));

const VERLOOP: Record<string, string> = { up: "neemt toe", down: "neemt af", same: "blijft gelijk" };
/** Zonder grafiek staat de uitkomst in woorden klaar zodra de voorspelling vastligt. */
const inWoorden = (s: TaskStep): TaskStep =>
  s.kind === "predict" && s.reveal ? { ...s, reveal: `${s.reveal} De uitkomst: ${s.variables.map((v) => `${v.label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())} ${VERLOOP[s.accepted[v.id][0]]}`).join(", ")}.` } : s;

export type Opgave = Pick<Question, "modeId" | "stem" | "steps" | "explanation" | "difficulty"> & Partial<Pick<Question, "figures" | "table" | "context" | "hint" | "limitation" | "examReady">>;
/** Zet de varianten van een doel om in vragen; `textOnly` volgt uit het ontbreken van een grafiek. */
export const vragen = (doel: LearningTarget, varianten: Opgave[]): Question[] =>
  varianten.map((v, i) => ({
    id: `${doel.id}#${i + 1}`, version: 1, buildingId: doel.buildingId, targetId: doel.id, examReady: true,
    ...v, ...(v.figures?.length ? {} : { steps: v.steps.map(inWoorden) }), textOnly: !v.figures?.length, sourceIds: doel.sourceIds, reviewStatus: "draft",
  }));
