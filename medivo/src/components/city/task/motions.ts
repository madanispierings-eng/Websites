import type { RouteTask } from "@/lib/city/routes";
import type { TaskResponse } from "@/lib/city/types";

export type Motion = NonNullable<RouteTask["motions"]>[number];

/** Hoek tussen boven- en onderbeen: 180 graden is een recht been. */
export const kneeAngle = (bend: number) => 180 - bend;
export const kneeText = ({ knee: [from, to] }: Motion) =>
  from === to ? `De kniehoek blijft ${kneeAngle(from)} graden.` : `De kniehoek gaat van ${kneeAngle(from)} naar ${kneeAngle(to)} graden en wordt dus ${to < from ? "groter" : "kleiner"}.`;

/** Het bovenbeen ligt de hele tijd vooruit: dan zit het figuur op een bankje. */
export const seated = ({ hip }: Motion) => Math.min(...hip) >= 70 && Math.max(...hip) <= 100;

/** Stand ten opzichte van recht omlaag; positief is naar voren. */
const heading = (deg: number) => {
  const a = Math.abs(deg);
  const side = deg > 0 ? "naar voren" : "naar achteren";
  return a < 15 ? "recht omlaag" : a < 65 ? `schuin ${side}` : a <= 110 ? `recht ${side}` : `${side} en omhoog`;
};
/** Zelfde informatie als het beeld, in woorden. Zonder eigen beschrijving volgt die uit de standen; noemt de kniehoek en de naam van de beweging niet. */
export function motionText({ hip, knee, description }: Motion) {
  if (description) return description;
  const pose = (i: 0 | 1) => `bovenbeen ${heading(hip[i])}, onderbeen ${heading(hip[i] - knee[i])}`;
  return `Been van opzij. Begin: ${pose(0)}. Eind: ${pose(1)}.`;
}

/** De bewegingen horen bij de keuzestap die ze als optie heeft; een optie als "bij beide" mag zonder beeld. */
export function motionsFor(motions: RouteTask["motions"], options: { id: string }[]): Map<string, Motion> | null {
  const map = new Map(motions?.map((m) => [m.optionId, m]));
  return map.size > 0 && [...map.keys()].every((id) => options.some((o) => o.id === id)) ? map : null;
}

/** De gekozen en de juiste beweging van een eerste poging. Koos de speler goed, dan komt er een andere naast. */
export function comparedMotions(task: Pick<RouteTask, "steps" | "motions">, response: TaskResponse | undefined): { title: string; motion: Motion }[] | null {
  for (const s of task.steps) {
    const map = s.kind === "choice" ? motionsFor(task.motions, s.options) : null;
    if (s.kind !== "choice" || !map) continue;
    const given = response?.[s.id];
    const own = given?.kind === "choice" ? given.optionId : null;
    const right = map.get(s.accepted[0]);
    const other = map.get(own && !s.accepted.includes(own) ? own : s.options.find((o) => !s.accepted.includes(o.id))?.id ?? "");
    return right && other ? [{ title: other.optionId === own ? "Jouw keuze" : "Een andere beweging", motion: other }, { title: "De juiste beweging", motion: right }] : null;
  }
  return null;
}
