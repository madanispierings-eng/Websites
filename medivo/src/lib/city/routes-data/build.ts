import type { RouteDefinition, RouteNode, RouteTask } from "../routes";
import type { ChoiceStep, ClassifyStep, HotspotStep, MultiStep, NumberStep, Option, OrderStep, PredictStep, TaskStep } from "../types";

type Errors = Record<string, string>;
type Labels = Record<string, string>;
type Extra = { critical?: boolean; reveal?: string };

const list = (labels: Labels): Option[] => Object.entries(labels).map(([id, label]) => ({ id, label }));
/** Dezelfde foutuitleg voor meerdere structuren. */
export const each = (ids: string[], text: string): Errors => Object.fromEntries(ids.map((id) => [id, text]));
export const sides = (ids: string[], side: "L" | "R") => ids.map((id) => `${id}.${side}`);

export const choice = (id: string, prompt: string, options: Labels, accepted: string[], errors: Errors, extra: Extra = {}): ChoiceStep =>
  ({ id, kind: "choice", prompt, options: list(options), accepted, errors, ...extra });
export const multi = (id: string, prompt: string, options: Labels, accepted: string[], errors: Errors, extra: Extra = {}): MultiStep =>
  ({ id, kind: "multi", prompt, options: list(options), accepted: [accepted], min: accepted.length, max: accepted.length, errors, ...extra });
export const hotspot = (id: string, prompt: string, mediaId: string, accepted: string[], errors: Errors, extra: Extra = {}): HotspotStep =>
  ({ id, kind: "hotspot", prompt, mediaId, accepted, errors, ...extra });
/** `before` bevat alleen de verplichte paren; een leeg lijstje maakt elke rangorde geldig. */
export const order = (id: string, prompt: string, items: Labels, before: [string, string][], errors: Errors, extra: Extra = {}): OrderStep =>
  ({ id, kind: "order", prompt, items: list(items), before, required: Object.keys(items), errors, ...extra });
/** Alle opeenvolgende paren uit een vaste volgorde. */
export const chain = (...ids: string[]): [string, string][] => ids.slice(1).map((id, i) => [ids[i], id]);
export const classify = (id: string, prompt: string, bins: Labels, items: Record<string, [label: string, bin: string]>, errors: Errors, extra: Extra = {}): ClassifyStep => ({
  id, kind: "classify", prompt, bins: list(bins), items: Object.entries(items).map(([key, [label]]) => ({ id: key, label })),
  accepted: Object.fromEntries(Object.entries(items).map(([key, [, bin]]) => [key, [bin]])), errors, ...extra,
});
export const predict = (id: string, prompt: string, variables: Record<string, [label: string, change: "up" | "down" | "same"]>, errors: Errors): PredictStep => ({
  id, kind: "predict", prompt, variables: Object.entries(variables).map(([key, [label]]) => ({ id: key, label })),
  accepted: Object.fromEntries(Object.entries(variables).map(([key, [, change]]) => [key, [change]])), errors,
});
export const count = (id: string, prompt: string, value: number, unit: string, rounding: string, errors: Errors): NumberStep =>
  ({ id, kind: "number", prompt, value, tolerance: 0, unit, rounding, errors });

export const task = (stem: string, steps: TaskStep[], explanation: string, extra: Partial<RouteTask> = {}): RouteTask => ({ stem, steps, explanation, ...extra });

export const nodes = (all: RouteNode[]): Record<string, RouteNode> => Object.fromEntries(all.map((n) => [n.id, n]));

/** Eigen inhoud van de tweede variant; de samenvatting noemt geen antwoorden, want hij is ook na variant a te lezen. */
export interface Second { nodes: RouteNode[]; summary: string; alternative: string }
type Intro = Omit<RouteDefinition, "version" | "kind" | "variants" | "nodes" | "startNode" | "endSummary" | "reviewStatus" | "minutes"> & { version?: number; summary: string; nodes: RouteNode[]; second: Second };
/** Kennismaking: twee gebouwen, twee onafhankelijke varianten, drie tot vijf minuten. */
export const introduction = ({ version = 1, summary, nodes: all, second, ...rest }: Intro): RouteDefinition => ({
  ...rest, version, kind: "kennismaking", minutes: [3, 5], startNode: all[0].id, nodes: nodes(all),
  variants: [{ variantId: "a", facts: {} }, { variantId: "b", facts: {}, nodes: nodes(second.nodes), alternative: second.alternative }],
  endSummary: { a: summary, b: second.summary }, reviewStatus: "draft",
});
