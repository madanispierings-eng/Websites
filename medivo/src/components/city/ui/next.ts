import { buyStatus } from "@/lib/city/actions";
import { currentGoal, dueTargets, gapPlan, openMistakes } from "@/lib/city/advice";
import { getBuilding, START_BUILDING } from "@/lib/city/catalog";
import { isPlayable, playableTargets, type ContentIndex } from "@/lib/city/content";
import { knownTargets } from "@/lib/city/knowledge";
import type { Save, Session } from "@/lib/city/types";
import { theBuilding } from "./names";
import type { PracticePreset } from "./PracticePanel";

export type NextAction = { label: string } & (
  | { kind: "ronde"; sessionId: string } | { kind: "route"; routeId: string } | { kind: "herhalen" | "bouwen" }
  | { kind: "oefenen"; buildingId: string; preset?: PracticePreset }
);

const roundSize = (n: number) => (n <= 5 ? 5 : n <= 10 ? 10 : 20);
export const openSession = (save: Save): Session | undefined => (save.activeSessionId ? save.sessions[save.activeSessionId] : Object.values(save.sessions).filter((s) => s.status === "gepauzeerd").sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1))[0]);

/** Hooguit drie vervolgstappen voor terug in de stad, het dringendste eerst. Er is altijd minstens één. */
export function nextActions(save: Save, c: ContentIndex, now: string, route: { routeId: string; name: string } | null): NextAction[] {
  const out: NextAction[] = [];
  if (!Object.keys(save.sessions).length && !Object.keys(save.progress).length && save.buildings[START_BUILDING]) return [{ kind: "oefenen", buildingId: START_BUILDING, label: `Begin in ${theBuilding(getBuilding(START_BUILDING).title)}` }];
  const active = openSession(save);
  if (active) out.push({ kind: "ronde", sessionId: active.id, label: active.type === "proeve" ? "Verder met je proeve" : "Verder met je ronde" });
  if (route) out.push({ kind: "route", routeId: route.routeId, label: `Terug naar ${route.name}` });
  const due = dueTargets(save, c, now).length;
  if (due) out.push({ kind: "herhalen", label: `Vandaag herhalen: ${due}` });
  const goal = currentGoal(save, c);
  const state = goal ? buyStatus(save, c, goal).state : null;
  if (state === "koopbaar") out.push({ kind: "bouwen", label: "Je kunt bouwen" });
  const wrong = new Map<string, number>();
  for (const t of openMistakes(save, c)) if (save.buildings[t.buildingId]) wrong.set(t.buildingId, (wrong.get(t.buildingId) ?? 0) + 1);
  const [most] = [...wrong].sort((a, b) => b[1] - a[1]);
  if (most) out.push({ kind: "oefenen", buildingId: most[0], preset: { kind: "fouten", scopes: [], count: roundSize(most[1]) }, label: `Oefen je fouten: ${most[1]}` });
  if (goal && state !== "koopbaar") {
    const { fresh, repeat } = gapPlan(save, c, goal);
    const label = `Spaar voor ${theBuilding(getBuilding(goal).title)}`;
    if (fresh) out.push({ kind: "oefenen", buildingId: fresh.buildingId, preset: { onlyNew: true, scopes: [], count: roundSize(fresh.count) }, label });
    else if (repeat) out.push({ kind: "oefenen", buildingId: repeat.buildingId, preset: { onlyKnown: true, label: "Begrippen die je al kent", count: roundSize(repeat.count) }, label });
  }
  // Zonder iets dringends: het gebouw waar nog het meeste te ontdekken is.
  const left = (b: string) => { const known = knownTargets(save, c, b); return playableTargets(c, b).filter((t) => !known.has(t.id)).length; };
  const [home] = Object.keys(save.buildings).filter((b) => isPlayable(c, b)).map((b) => ({ b, n: left(b) })).sort((x, y) => y.n - x.n).map((x) => x.b);
  if (!out.length && home) out.push({ kind: "oefenen", buildingId: home, label: `Oefen in ${theBuilding(getBuilding(home).title)}` });
  return out.slice(0, 3);
}
