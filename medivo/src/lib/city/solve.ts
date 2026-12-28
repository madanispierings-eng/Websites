import type { Question, StepResponse, TaskResponse, TaskStep } from "./types";

/** Goed antwoord uit de sleutel. Alleen voor tests, de teststand en voorbeelduitwerkingen na inlevering. */
export function solveStep(s: TaskStep): StepResponse {
  switch (s.kind) {
    case "choice": return { kind: "choice", optionId: s.accepted[0] };
    case "multi": return { kind: "multi", optionIds: s.accepted[0] };
    case "hotspot": return { kind: "hotspot", regionId: s.accepted[0] };
    case "text": return { kind: "text", text: s.accepted[0] };
    case "number": return { kind: "number", raw: String(s.value).replace(".", ","), unit: s.unit };
    case "order": {
      const left = [...s.required];
      const order: string[] = [];
      while (left.length) {
        const i = left.findIndex((x) => !s.before.some(([a, b]) => b === x && left.includes(a)));
        order.push(...left.splice(Math.max(0, i), 1));
      }
      return { kind: "order", order };
    }
    case "classify": return { kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, s.accepted[i.id][0]])) };
    case "graph": return { kind: "graph", edges: s.accepted[0] };
    case "predict": return { kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, s.accepted[v.id][0]])) };
    case "curve": return { kind: "curve", from: s.target[0], to: s.target[1] };
  }
}
/** Zeker fout antwoord op dezelfde stap. */
export function failStep(s: TaskStep): StepResponse {
  switch (s.kind) {
    case "choice": return { kind: "choice", optionId: s.options.find((o) => !s.accepted.includes(o.id))?.id ?? "" };
    case "multi": return { kind: "multi", optionIds: [] };
    case "hotspot": return { kind: "hotspot", regionId: "?" };
    case "text": return { kind: "text", text: "weet ik niet" };
    case "number": return { kind: "number", raw: String(s.value * 3 + 17), unit: s.unit };
    case "order": return { kind: "order", order: [] };
    case "classify": return { kind: "classify", bins: {} };
    case "graph": return { kind: "graph", edges: [] };
    case "predict": return { kind: "predict", values: {} };
    case "curve": return { kind: "curve", from: s.target[1] + s.tolerance * 5 + 1, to: s.target[1] + s.tolerance * 9 + 2 };
  }
}
export const solve = (q: Pick<Question, "steps">): TaskResponse => Object.fromEntries(q.steps.map((s) => [s.id, solveStep(s)]));
export const flunk = (q: Pick<Question, "steps">): TaskResponse => Object.fromEntries(q.steps.map((s) => [s.id, failStep(s)]));
