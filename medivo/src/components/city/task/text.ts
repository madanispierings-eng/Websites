import { checkStep, parseNumber } from "@/lib/city/evaluate";
import type { StepResponse, TaskStep } from "@/lib/city/types";

export type RegionName = (regionId: string) => string | null;

/** Vangnet: `[[Nederlands|Latijn]]` hoort al vertaald te zijn; toon anders het Nederlands. */
export const nl = (text: string) => text.replace(/\[\[([^\]|]*)(?:\|[^\]]*)?\]\]/g, "$1")
  // Een Latijnse naam binnen een toevoeging geeft anders dubbele haakjes: "(wandvlies (peritoneum))".
  .replace(/\(([^()]+) \(([^()]+)\)\)/g, "($1, $2)")
  // "-itis" en "p-waarde" breken niet af na hun streepje.
  .replace(/(?<![\p{L}\p{N}])(\p{L}?)-(?=\p{L})/gu, "$1\u2011");

export const fmt = (n: number) => n.toLocaleString("nl-NL", { maximumSignificantDigits: 8, useGrouping: false }).replace("-", "−");
export const TREND = { up: "stijgt", down: "daalt", same: "blijft gelijk" } as const;
export const TREND_SIGN = { up: "↑", down: "↓", same: "=" } as const;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Zet items in de vastgelegde volgorde; onbekende items blijven achteraan staan. */
export function arrange<T extends { id: string }>(items: T[], order?: string[]): T[] {
  if (!order) return items;
  const at = (id: string) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  return [...items].sort((a, b) => at(a.id) - at(b.id));
}

/** De geldige oplossing die het dichtst bij het gegeven antwoord ligt. */
export function closest<T>(accepted: T[][], given: T[], same: (a: T, b: T) => boolean): T[] {
  const score = (set: T[]) => set.filter((x) => given.some((g) => same(x, g))).length * 2 - set.length;
  return [...accepted].sort((a, b) => score(b) - score(a))[0] ?? [];
}

/** Oordeel bij één optie van een meervoudige keuze. Wat in een andere goede combinatie past, heet nooit zonder meer fout. */
export function optionVerdict(accepted: string[][], good: string[], id: string, on: boolean): { text: string; good: boolean | null } | null {
  if (good.includes(id)) return { text: on ? "Gekozen, juist" : "Gemist", good: true };
  const elsewhere = accepted.some((set) => set.includes(id));
  if (on) return { text: elsewhere ? "Past niet in deze combinatie" : "Hoort er niet bij", good: false };
  return elsewhere ? { text: "Kan ook, in een andere combinatie", good: null } : null;
}

/** Een rangorde waarin elke volgorde telt; daar past geen oordeel bij. */
export const isFreeOrder = (step: TaskStep) => step.kind === "order" && !step.before.length && step.items.length === step.required.length;

/** Afrondregel onder een invoerveld. Sommige vakken leveren hele zinnen, andere alleen "op een geheel getal". */
export const roundingNote = (rounding: string) => `${/[.!]$/.test(rounding.trim()) ? nl(rounding.trim()) : `Afronden: ${nl(rounding.trim())}.`} Komma en punt mogen allebei.`;

export const sameEdge = (directed: boolean) => (a: [string, string], b: [string, string]) =>
  (a[0] === b[0] && a[1] === b[1]) || (!directed && a[0] === b[1] && a[1] === b[0]);

/** Eén geldige volgorde; houdt zich waar mogelijk aan de volgorde van de speler. */
export function validOrder(step: Extract<TaskStep, { kind: "order" }>, given: string[] = []): string[] {
  const rest = [...given.filter((id) => step.required.includes(id)), ...step.required.filter((id) => !given.includes(id))];
  const out: string[] = [];
  while (rest.length) {
    const i = rest.findIndex((id) => !step.before.some(([a, b]) => b === id && rest.includes(a)));
    out.push(...rest.splice(Math.max(i, 0), 1));
  }
  return out;
}

/** Een antwoord als leesbare tekst, zonder punt vlak voor een scheidingsteken. Alleen tonen wat de speler zelf koos, of na de beoordeling. */
export const describe = (step: TaskStep, r: StepResponse | undefined, regionName?: RegionName) => answerText(step, r, regionName).replace(/\.(?=[:;]| →)/g, "");

function answerText(step: TaskStep, r: StepResponse | undefined, regionName?: RegionName): string {
  if (!r || r.kind !== step.kind) return "Niet beantwoord";
  const from = (list: { id: string; label: string }[], id: string) => nl(list.find((o) => o.id === id)?.label ?? "");
  switch (step.kind) {
    case "choice": return from(step.options, (r as { optionId: string }).optionId);
    case "multi": return (r as { optionIds: string[] }).optionIds.map((id) => from(step.options, id)).join("; ");
    case "hotspot": return regionName?.((r as { regionId: string }).regionId) ?? "Gemarkeerd in het beeld";
    case "text": return (r as { text: string }).text;
    case "number": { const n = r as { raw: string; unit: string }; return `${n.raw} ${n.unit}`; }
    case "order": return (r as { order: string[] }).order.map((id) => from(step.items, id)).join(" → ");
    case "classify": { const { bins } = r as { bins: Record<string, string> }; return step.items.map((i) => `${nl(i.label)}: ${from(step.bins, bins[i.id])}`).join("; "); }
    case "graph": return (r as { edges: [string, string][] }).edges.map(([a, b]) => `${from(step.nodes, a)} ${step.directed ? "→" : "en"} ${from(step.nodes, b)}`).join("; ");
    case "predict": { const { values } = r as { values: Record<string, keyof typeof TREND> }; return step.variables.map((v) => `${nl(v.label)} ${values[v.id] ? TREND[values[v.id]] : "niet ingevuld"}`).join("; "); }
    case "curve": { const c = r as { from: number; to: number }; return step.mode === "point" ? fmt(c.from) : `${fmt(Math.min(c.from, c.to))} tot ${fmt(Math.max(c.from, c.to))}`; }
  }
}

/** Het juiste antwoord als respons, zo dicht mogelijk bij wat de speler deed. */
export function solution(step: TaskStep, r?: StepResponse): StepResponse {
  const own = r?.kind === step.kind ? r : undefined;
  if (own && checkStep(step, own).passed) return own;
  switch (step.kind) {
    case "choice": return { kind: "choice", optionId: step.accepted[0] };
    case "multi": return { kind: "multi", optionIds: closest(step.accepted, (own as { optionIds: string[] })?.optionIds ?? [], (a, b) => a === b) };
    case "hotspot": return { kind: "hotspot", regionId: step.accepted[0] };
    case "text": return { kind: "text", text: nl(step.accepted[0]) };
    case "number": return { kind: "number", raw: fmt(step.value), unit: step.unit };
    case "order": return { kind: "order", order: validOrder(step, (own as { order: string[] })?.order) };
    case "classify": return { kind: "classify", bins: Object.fromEntries(step.items.map((i) => [i.id, step.accepted[i.id][0]])) };
    case "graph": return { kind: "graph", edges: closest(step.accepted, (own as { edges: [string, string][] })?.edges ?? [], sameEdge(step.directed)) };
    case "predict": return { kind: "predict", values: Object.fromEntries(step.variables.map((v) => [v.id, step.accepted[v.id][0]])) };
    case "curve": return { kind: "curve", from: step.target[0], to: step.target[1] };
  }
}

const NUMBER_HELP: Record<string, string> = {
  getal: "Dit is geen getal dat kan worden nagerekend.",
  eenheid: "De eenheid past niet bij deze grootheid.",
  schaal: "Je zit een macht van tien ernaast. Controleer de omrekening van de eenheden.",
  afronding: "Je zit er dichtbij. Reken met alle cijfers door en rond pas aan het eind af.",
  waarde: "De uitkomst klopt niet. Controleer welke waarden je gebruikt en hoe je ermee rekent.",
};

/** Algemene uitleg als de opdracht zelf geen tekst voor deze fout heeft. */
export function fallbackFeedback(step: TaskStep, r: StepResponse | undefined): string {
  const { key } = checkStep(step, r);
  if (key === "leeg") return "Deze stap is niet beantwoord.";
  const name = (id: string) => ("items" in step ? step.items : "variables" in step ? step.variables : "nodes" in step ? step.nodes : "options" in step ? step.options : []).find((o) => o.id === id)?.label;
  const quote = (id: string) => `“${nl(name(id) ?? "")}”`;
  switch (step.kind) {
    case "number": return NUMBER_HELP[key];
    case "multi": return key.startsWith("mist:") ? `${quote(key.slice(5))} hoort er ook bij.` : `${quote(key)} hoort hier niet bij.`;
    case "order": {
      if (key.startsWith("mist:")) return `${quote(key.slice(5))} ontbreekt.`;
      const [a, b] = key.split(">");
      return b ? `${cap(quote(a))} komt vóór ${quote(b)}.` : `${quote(key)} hoort niet in deze volgorde.`;
    }
    case "graph": {
      const [a, b] = key.replace("mist:", "").split(">");
      return key.startsWith("mist:") ? `De verbinding tussen ${quote(a)} en ${quote(b)} ontbreekt.` : `De verbinding tussen ${quote(a)} en ${quote(b)} klopt niet.`;
    }
    case "classify": return `${quote(key)} ligt in het verkeerde vak.`;
    case "predict": return `De voorspelling voor ${quote(key)} klopt niet.`;
    case "curve": return { "te-vroeg": "Je punt ligt te vroeg.", "te-laat": "Je punt ligt te laat.", begin: "Het begin van de periode klopt niet.", eind: "Het einde van de periode klopt niet." }[key] ?? "De meting klopt niet.";
    default: return "";
  }
}

// --- Kladberekening in het rekenlab ----------------------------------------

export type Token = { value: number; label: string } | "+" | "−" | "×" | "÷" | "(" | ")";

/** Eerste getal uit een tabelcel, als de cel precies één waarde bevat (dus geen bereik als 3,5-5,0). */
export function cellValue(cell: string): number | null {
  const [, value, rest] = cell.match(/^\s*([-−+]?\d+(?:[.,]\d+)*)(.*)$/) ?? [];
  return value && !/^\s*([/–-]|tot\b)\s*\d/.test(rest) ? parseNumber(value) : null;
}

/** Rekent een kladregel uit met de gewone voorrangsregels; null zolang hij niet af is. */
export function calculate(tokens: Token[]): number | null {
  let i = 0;
  const factor = (): number => {
    const t = tokens[i++];
    if (t === "(") { const v = sum(); return tokens[i++] === ")" ? v : NaN; }
    if (t === "−") return -factor();
    return typeof t === "object" ? t.value : NaN;
  };
  const product = (): number => {
    let v = factor();
    while (tokens[i] === "×" || tokens[i] === "÷") v = tokens[i++] === "×" ? v * factor() : v / factor();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (tokens[i] === "+" || tokens[i] === "−") v = tokens[i++] === "+" ? v + product() : v - product();
    return v;
  };
  const v = sum();
  return i === tokens.length && Number.isFinite(v) ? v : null;
}
