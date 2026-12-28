import { describe, expect, it } from "vitest";
import { comparedMotions, kneeText, motionsFor, motionText, seated, type Motion } from "@/components/city/task/motions";
import { filterChoices, filterRoutes, keptRoutes, toggleKept } from "@/components/city/ui/dossier";
import { missingBuildings, type RouteDefinition, type RouteTask } from "@/lib/city/routes";
import { routes } from "@/lib/city/routes-data";
import { exportSave, importSave } from "@/lib/city/save";
import { world } from "./helpers";

const bend: Motion = { optionId: "a", hip: [0, 0], knee: [0, 110] };
const lift: Motion = { optionId: "b", hip: [0, 60], knee: [0, 0] };
const kick: Motion = { optionId: "c", hip: [90, 90], knee: [90, 0] };
const task: Pick<RouteTask, "steps" | "motions"> = {
  steps: [{ id: "s", kind: "choice", prompt: "", options: ["a", "b", "c"].map((id) => ({ id, label: id })), accepted: ["c"], errors: {} }], motions: [bend, lift, kick],
};

describe("bewegende beelden", () => {
  it("rekent de kniehoek om naar 180 graden bij een recht been", () => {
    expect(kneeText(kick)).toBe("De kniehoek gaat van 90 naar 180 graden en wordt dus groter.");
    expect(kneeText(bend)).toBe("De kniehoek gaat van 180 naar 70 graden en wordt dus kleiner.");
    expect(kneeText(lift)).toBe("De kniehoek blijft 180 graden.");
  });
  it("beschrijft het beeld zonder de kniehoek of de naam van de beweging te noemen", () => {
    expect(motionText(kick)).toBe("Been van opzij. Begin: bovenbeen recht naar voren, onderbeen recht omlaag. Eind: bovenbeen recht naar voren, onderbeen recht naar voren.");
    const inRoutes = routes.flatMap((r) => Object.values(r.nodes)).flatMap((n) => (n.kind === "opdracht" ? [n.task, n.remediation.task] : [])).flatMap((t) => t.motions ?? []);
    expect(inRoutes.length).toBeGreaterThan(0);
    for (const m of [bend, lift, kick, ...inRoutes]) expect(motionText(m)).not.toMatch(/strek|buig|hoek|graden|flexie|extensie/i);
  });
  it("zet alleen een zittend figuur op een bankje", () => expect([bend, lift, kick].map(seated)).toEqual([false, false, true]));
  it("hoort alleen bij een keuzestap die alle bewegingen als optie heeft", () => {
    expect(motionsFor(task.motions, [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }])?.size).toBe(3);
    expect(motionsFor(task.motions, [{ id: "a" }, { id: "b" }])).toBeNull();
    expect(motionsFor(undefined, [{ id: "a" }])).toBeNull();
  });
  it("vergelijkt bij het herstel de eigen keuze met de juiste beweging", () => {
    expect(comparedMotions(task, { s: { kind: "choice", optionId: "b" } })?.map((x) => [x.title, x.motion.optionId])).toEqual([["Jouw keuze", "b"], ["De juiste beweging", "c"]]);
    expect(comparedMotions(task, { s: { kind: "choice", optionId: "c" } })?.map((x) => [x.title, x.motion.optionId])).toEqual([["Een andere beweging", "a"], ["De juiste beweging", "c"]]);
    expect(comparedMotions({ steps: task.steps }, undefined)).toBeNull();
  });
});

describe("filters op het plein", () => {
  const { save } = world();
  const ids = (list: RouteDefinition[]) => list.map((r) => r.routeId);
  const choices = filterChoices(routes, (id) => id);
  it("laat zonder keuze alles staan en vindt bij elke aangeboden keuze minstens één route", () => {
    expect(ids(filterRoutes(routes, save, {}))).toEqual(ids(routes));
    for (const [key, options] of Object.entries(choices)) {
      expect(options.length, key).toBeGreaterThan(1);
      for (const o of options) expect(filterRoutes(routes, save, { [key]: o.id }).length, `${key} ${o.id}`).toBeGreaterThan(0);
    }
  });
  it("laat elke route op precies één duur, moeilijkheid en thema terugkomen", () => {
    for (const key of ["theme", "level", "length"] as const)
      expect(choices[key].flatMap((o) => ids(filterRoutes(routes, save, { [key]: o.id }))).sort(), key).toEqual(ids(routes).sort());
  });
  it("combineert keuzes en kent 'nu te spelen'", () => {
    const both = filterRoutes(routes, save, { building: "skelet", length: "kort" });
    expect(both.length).toBeGreaterThan(0);
    expect(both.every((r) => r.requiredBuildings.includes("skelet") && r.minutes[1] <= 5)).toBe(true);
    expect(filterRoutes(routes, save, { now: true })).toEqual(routes.filter((r) => !missingBuildings(save, r).length));
  });
  it("bewaart een route voor later in de gewone opslag en haalt hem er weer uit", () => {
    const kept = toggleKept(save, routes[1].routeId);
    expect(ids(filterRoutes(routes, kept, { kept: true }))).toEqual([routes[1].routeId]);
    const back = importSave(exportSave(kept), kept.mode);
    expect(back.ok && keptRoutes(back.value)).toEqual([routes[1].routeId]);
    expect(keptRoutes(toggleKept(kept, routes[1].routeId))).toEqual([]);
  });
});
