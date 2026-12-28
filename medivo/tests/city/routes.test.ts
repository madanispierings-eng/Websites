import { describe, expect, it } from "vitest";
import { hasBuilding } from "@/lib/city/catalog";
import { evaluate, isComplete } from "@/lib/city/evaluate";
import { regionSize } from "@/lib/city/media";
import { advance, answerNode, answerSpot, factsOf, fillFacts, nodePhase, saveRoutePartial, scoreRoute, startRoute, validateRoute, type RouteDefinition, type RouteNode, type RouteTask } from "@/lib/city/routes";
import { routeMedia, routes, routeSources } from "@/lib/city/routes-data";
import { newSave } from "@/lib/city/save";
import type { OwnedBuilding, Save, StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";
import { must } from "./helpers";

const NOW = "2027-01-04T10:00:00.000Z";
const media = new Map(routeMedia.map((m) => [m.id, m]));
const route = (id: string) => routes.find((r) => r.routeId === id)!;
const sam = route("welke-kant");
const belly = route("het-begon-ergens-anders");
type Opdracht = Extract<RouteNode, { kind: "opdracht" }>;
const tasksOf = (r: RouteDefinition) => Object.values(r.nodes).filter((n): n is Opdracht => n.kind === "opdracht");

/** Volgorde die aan alle verplichte paren voldoet; `flip` kiest een andere geldige volgorde als die bestaat. */
function sorted(ids: string[], before: [string, string][], flip = false): string[] {
  const left = flip ? [...ids].reverse() : [...ids];
  const out: string[] = [];
  while (left.length) out.push(...left.splice(left.findIndex((id) => !before.some(([a, b]) => b === id && left.includes(a))), 1));
  return out;
}
function solve(s: TaskStep, flip = false): StepResponse {
  switch (s.kind) {
    case "choice": return { kind: "choice", optionId: flip ? s.accepted.at(-1)! : s.accepted[0] };
    case "multi": return { kind: "multi", optionIds: s.accepted[0] };
    case "hotspot": return { kind: "hotspot", regionId: flip ? s.accepted.at(-1)! : s.accepted[0] };
    case "text": return { kind: "text", text: s.accepted[0] };
    case "number": return { kind: "number", raw: String(s.value), unit: s.unit };
    case "order": return { kind: "order", order: sorted(s.required, s.before, flip) };
    case "classify": return { kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, s.accepted[i.id][0]])) };
    case "graph": return { kind: "graph", edges: s.accepted[0] };
    case "predict": return { kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, s.accepted[v.id][0]])) };
    default: throw new Error(s.kind);
  }
}
/** Een volledig ingevuld maar fout antwoord, of null als elke invulling geldig is. */
function spoil(s: TaskStep): StepResponse | null {
  switch (s.kind) {
    case "choice": return { kind: "choice", optionId: s.options.find((o) => !s.accepted.includes(o.id))!.id };
    case "multi": return { kind: "multi", optionIds: s.options.filter((o) => !s.accepted[0].includes(o.id)).concat(s.options).slice(0, s.accepted[0].length).map((o) => o.id) };
    case "hotspot": return { kind: "hotspot", regionId: media.get(s.mediaId)!.regions.find((r) => !s.accepted.includes(r.id))!.id };
    case "text": return { kind: "text", text: "iets anders" };
    case "number": return { kind: "number", raw: String(s.value * 3 + 1), unit: s.unit };
    case "order": return s.before.length ? { kind: "order", order: sorted(s.required, s.before).reverse() } : null;
    case "classify": return { kind: "classify", bins: Object.fromEntries(s.items.map((i) => [i.id, s.bins.find((b) => !s.accepted[i.id].includes(b.id))!.id])) };
    case "graph": return { kind: "graph", edges: [s.accepted[0][0]] };
    case "predict": return { kind: "predict", values: Object.fromEntries(s.variables.map((v) => [v.id, (["up", "down"] as const).find((x) => !s.accepted[v.id].includes(x))!])) };
    default: throw new Error(s.kind);
  }
}
const right = (t: RouteTask, flip = false): TaskResponse => Object.fromEntries(t.steps.map((s) => [s.id, solve(s, flip)]));
const wrong = (t: RouteTask): TaskResponse => Object.fromEntries(t.steps.map((s) => [s.id, spoil(s) ?? solve(s)]));

const own = (id: string): OwnedBuilding => ({ buildingId: id, districtId: "x", tile: { col: 0, row: 0 }, rotation: 0, knowledgeLevel: 1, levelReachedAt: {}, purchasedPhase: 1, activePhase: 1, activeStyle: "klassiek", boughtAt: NOW });
const city = (r: RouteDefinition): Save => ({ ...newSave("preview", "speler", NOW), buildings: Object.fromEntries(r.requiredBuildings.map((b) => [b, own(b)])) });

interface Plan { wrong?: string[]; assisted?: string[]; badRemedies?: number; choices?: Record<string, string>; flip?: boolean; seed?: number; every?: (s: Save) => Save }
function walk(save: Save, r: RouteDefinition, plan: Plan = {}): Save {
  const every = plan.every ?? ((s: Save) => s);
  let cur = every(must(startRoute(save, r, NOW, plan.seed ?? 0, false)));
  for (let i = 0; i < 60; i++) {
    const run = cur.routeRuns[r.routeId];
    if (run.finishedAt) return cur;
    const n = r.nodes[run.nodeId];
    if (n.kind === "opdracht") {
      cur = every(must(answerNode(cur, r, plan.wrong?.includes(n.objectiveId) ? wrong(n.task) : right(n.task, plan.flip), plan.assisted?.includes(n.objectiveId) ?? false)));
      for (let bad = 0; nodePhase(cur.routeRuns[r.routeId], n) === "herstel"; bad++) cur = every(must(answerNode(cur, r, bad < (plan.badRemedies ?? 0) ? wrong(n.remediation.task) : right(n.remediation.task), false)));
    }
    cur = every(must(advance(cur, r, NOW, n.kind === "gesprek" ? plan.choices?.[n.id] ?? n.choices[0].id : undefined)));
  }
  throw new Error("route eindigt niet");
}
const outcome = (s: Save, r: RouteDefinition) => scoreRoute(r, s.routeRuns[r.routeId]);
/** Alle keuzecombinaties in gesprekken. */
function allChoices(r: RouteDefinition): Record<string, string>[] {
  return Object.values(r.nodes).reduce<Record<string, string>[]>((acc, n) => (n.kind === "gesprek" ? acc.flatMap((a) => n.choices.map((c) => ({ ...a, [n.id]: c.id }))) : acc), [{}]);
}
const strings = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);

describe.each(routes.map((r) => [r.routeId, r] as const))("route %s", (_, r) => {
  it("is technisch in orde", () => {
    expect(validateRoute(r, media)).toEqual([]);
    expect(r.requiredBuildings.every(hasBuilding)).toBe(true);
    expect(r.reviewStatus).toBe("draft");
    expect(r.sourceIds.every((id) => routeSources.some((s) => s.id === id))).toBe(true);
    expect(tasksOf(r).every((n) => n.practiceLabel && n.replyRight && n.replyWrong)).toBe(true);
  });
  it("heeft geldige opdrachten: goed is goed, fout is fout met uitleg", () => {
    for (const n of tasksOf(r)) for (const t of [n.task, n.remediation.task]) {
      expect(evaluate(t, right(t)).verdict, n.id).toBe("zelfstandig");
      expect(evaluate(t, right(t, true)).verdict, n.id).toBe("zelfstandig");
      for (const s of t.steps) {
        const bad = spoil(s);
        expect(isComplete(s, solve(s)), `${n.id}.${s.id}`).toBe(true);
        if (!bad) continue;
        const check = evaluate(t, { ...right(t), [s.id]: bad });
        expect(check.verdict, `${n.id}.${s.id}`).toBe("fout");
        expect(check.firstError!.feedback, `${n.id}.${s.id}`).toBeTruthy();
        if (s.kind === "choice" || s.kind === "multi") {
          const good = s.accepted.flat();
          for (const o of s.options) if (!good.includes(o.id)) expect(s.errors?.[o.id], `${n.id}.${s.id}.${o.id}`).toBeTruthy();
        }
        // Orden- en verdeelopdrachten staan niet al in de goede volgorde.
        if (s.kind === "order") expect(evaluate({ steps: [s] }, { [s.id]: { kind: "order", order: s.items.map((i) => i.id) } }).verdict, `${n.id}.${s.id}`).toBe("fout");
      }
    }
  });
  it("wijst alleen vlakken aan die groot genoeg en aanwezig zijn", () => {
    for (const n of tasksOf(r)) for (const t of [n.task, n.remediation.task]) {
      for (const h of t.highlight ?? []) expect(media.get(t.mediaId!)!.regions.some((x) => x.id === h), h).toBe(true);
      for (const s of t.steps) if (s.kind === "hotspot") {
        const m = media.get(s.mediaId)!;
        const present = s.accepted.filter((a) => m.regions.some((x) => x.id === a));
        expect(present, `${n.id}.${s.id}`).toEqual(s.accepted);
        expect(Math.max(...present.map((a) => regionSize(m, a).shortest)), `${n.id}.${s.id}`).toBeGreaterThanOrEqual(20);
      }
    }
  });
  it("eindigt op elk pad en in elke variant met dezelfde noemer en maximumscore, zonder munten", () => {
    for (const choices of allChoices(r)) for (const seed of r.variants.keys()) for (const bad of [false, true]) {
      const start = city(r);
      const end = walk(start, r, { choices, seed, wrong: bad ? r.objectives.map((o) => o.id) : [] });
      expect(outcome(end, r)).toMatchObject(bad ? { score: 0, total: r.objectives.length, medal: "brons" } : { score: r.objectives.length, total: r.objectives.length, medal: "goud" });
      expect([end.balance, end.ledger.length, end.progress]).toEqual([start.balance, start.ledger.length, start.progress]);
    }
  });
  it("toont in geen enkele tekst een feit dat nog niet onthuld is", () => {
    for (const choices of allChoices(r)) {
      let cur = must(startRoute(city(r), r, NOW, 0, false));
      for (let i = 0; i < 60 && !cur.routeRuns[r.routeId].finishedAt; i++) {
        const run = cur.routeRuns[r.routeId];
        const n = r.nodes[run.nodeId];
        const shown = strings(n.kind === "gesprek" ? [n.title, n.scene, n.choices.map((c) => c.label)] : n);
        for (const s of shown) for (const [, key] of s.matchAll(/\{\{([\w-]+)\}\}/g)) expect(run.revealedFacts, `${n.id}: ${s}`).toContain(key);
        expect(fillFacts(shown.join(" "), r, run)).not.toMatch(/nog niet bekend|\{\{/);
        if (n.kind === "opdracht") cur = must(answerNode(cur, r, right(n.task), false));
        cur = must(advance(cur, r, NOW, n.kind === "gesprek" ? choices[n.id] : undefined));
      }
    }
  });
  it("gebruikt rustig Nederlands zonder em-dash", () => expect(strings(r).filter((s) => /[—–]/.test(s))).toEqual([]));
});

describe("aanbod", () => {
  it("heeft een kennismaking voor alle acht eerste aankopen", () => {
    const intro = routes.filter((r) => r.kind === "kennismaking");
    expect(intro.map((r) => r.requiredBuildings.join("+")).sort()).toEqual(["brein", "cel", "fysio", "gewricht", "organen", "spieren", "stat", "taal"].map((b) => `skelet+${b}`));
    expect(new Set(routes.map((r) => r.routeId)).size).toBe(routes.length);
  });
  it("start niet zonder alle gebouwen", () => expect(startRoute(newSave("preview", "speler", NOW), sam, NOW, 0, false).ok).toBe(false));
});

describe("Sam", () => {
  it("S2 en S4 fout geeft 3/5 en brons, met precies twee oefenknoppen", () => {
    const end = walk(city(sam), sam, { wrong: ["s2", "s4"] });
    expect(outcome(end, sam)).toMatchObject({ score: 3, total: 5, medal: "brons" });
    const run = end.routeRuns[sam.routeId];
    expect(run.recoveredObjectives).toEqual(["s2", "s4"]);
    expect(tasksOf(sam).filter((n) => !run.firstChoices[n.objectiveId].independent).map((n) => n.practiceLabel)).toEqual(["Zijde herkennen", "Beweging koppelen"]);
  });
  it("4/5 zonder kritieke misser is zilver, met kritieke misser brons, 5/5 goud", () => {
    for (const id of ["s1", "s3", "s4", "s5"]) expect(outcome(walk(city(sam), sam, { wrong: [id] }), sam)).toMatchObject({ score: 4, medal: "zilver" });
    expect(outcome(walk(city(sam), sam, { wrong: ["s2"] }), sam)).toMatchObject({ score: 4, medal: "brons", missedCritical: true });
    expect(outcome(walk(city(sam), sam), sam)).toMatchObject({ score: 5, medal: "goud" });
  });
  it("hulp telt niet als zelfstandig", () => {
    const end = walk(city(sam), sam, { assisted: ["s3"] });
    expect(outcome(end, sam)).toMatchObject({ score: 4, medal: "zilver" });
    expect(end.routeRuns[sam.routeId].assistedObjectives).toEqual(["s3"]);
  });
  it("vergelijkt zijden bij femur.L en grenst het bovenbeen af bij een ander bot", () => {
    const t = tasksOf(sam).find((n) => n.id === "s2")!.task;
    const say = (regionId: string) => evaluate(t, { bot: { kind: "hotspot", regionId } }).firstError?.feedback;
    expect(say("femur.R")).toBeUndefined();
    expect(say("femur.L")).toMatch(/linkerkant/);
    expect(say("tibia.R")).toMatch(/heup tot de knie/);
  });
  it("houdt één haltebord en de beste medaille bij herhaling", () => {
    const gold = walk(city(sam), sam);
    const again = walk(gold, sam, { wrong: ["s1", "s2", "s3"] });
    expect(Object.keys(again.routes)).toEqual([sam.routeId]);
    expect(again.routes[sam.routeId]).toEqual(gold.routes[sam.routeId]);
  });
  it("dezelfde variant opnieuw is vrij oefenen; alleen een nieuwe variant kan de medaille verbeteren", () => {
    const bronze = walk(city(sam), sam, { wrong: ["s2", "s4"] });
    const same = walk(bronze, sam);
    expect(same.routeRuns[sam.routeId].free).toBe(true);
    expect(same.routes).toEqual(bronze.routes);
    const first = walk(city(belly), belly, { wrong: ["b7"] });
    const second = walk(first, belly);
    expect(second.routeRuns[belly.routeId].variantId).not.toBe(first.routeRuns[belly.routeId].variantId);
    expect(second.routes[belly.routeId]).toMatchObject({ medal: "goud", bestScore: 7, boardStyle: "goud", playedVariants: ["a", "b"] });
    expect(Object.keys(second.routes)).toHaveLength(1);
    expect(must(startRoute(second, belly, NOW, 0, false)).routeRuns[belly.routeId].free).toBe(true);
  });
  it("een gebruikte aanwijzing blijft na herladen tellen", () => {
    const n = tasksOf(sam)[0];
    let cur = must(startRoute(city(sam), sam, NOW, 0, false));
    cur = must(saveRoutePartial(cur, sam, { response: {}, lockedSteps: [], assisted: true }));
    cur = must(saveRoutePartial(JSON.parse(JSON.stringify(cur)) as Save, sam, { response: {}, lockedSteps: [] }));
    cur = must(answerNode(cur, sam, right(n.task), false));
    expect(cur.routeRuns[sam.routeId]).toMatchObject({ assistedObjectives: ["s1"], firstChoices: { s1: { independent: false } } });
  });
  it("een dubbele inzending verandert niets", () => {
    const n = tasksOf(sam)[0];
    const start = must(startRoute(city(sam), sam, NOW, 0, false));
    const spot = answerSpot(start.routeRuns[sam.routeId]);
    const once = must(answerNode(start, sam, wrong(n.task), false, spot));
    expect(must(answerNode(once, sam, wrong(n.task), false, spot))).toBe(once);
    expect(once.routeRuns[sam.routeId].remediationAttempts).toEqual({});
  });
  it("een poging van een oudere routeversie begint opnieuw en houdt de medaille", () => {
    const gold = walk(city(sam), sam);
    const open = must(startRoute(gold, sam, NOW, 0, false));
    const changes = [{ version: 0 }, { nodeId: "weg" }, { variantId: "weg" }, { visited: ["weg"] }];
    for (const change of changes) {
      const stale: Save = { ...open, routeRuns: { [sam.routeId]: { ...open.routeRuns[sam.routeId], ...change } } };
      expect(answerNode(stale, sam, {}, false).ok).toBe(false);
      expect(advance(stale, sam, NOW).ok).toBe(false);
      expect(saveRoutePartial(stale, sam, { response: {}, lockedSteps: [] })).toEqual({ ok: true, value: stale });
      const fresh = must(startRoute(stale, sam, NOW, 0, false));
      expect(fresh.routeRuns[sam.routeId]).toMatchObject({ version: sam.version, nodeId: sam.startNode });
      expect(fresh.routes).toEqual(gold.routes);
    }
  });
  it("noemt alleen een gemiste kritieke controle kritiek, niet een aanwijzing", () => {
    expect(outcome(walk(city(sam), sam, { assisted: ["s2"] }), sam)).toMatchObject({ score: 4, medal: "zilver", missedCritical: false });
  });
  it("vraagt nergens om een knop die er niet is", () => {
    for (const r of routes) expect(strings(r).filter((t) => /draaifunctie|oriëntatielaag|aan en uit|vertraagd/i.test(t)), r.routeId).toEqual([]);
  });
  it("herladen en verplaatsen bij elke stap veranderen niets", () => {
    let shift = 0;
    const every = (s: Save): Save => {
      const copy = JSON.parse(JSON.stringify(s)) as Save;
      return { ...copy, buildings: Object.fromEntries(Object.entries(copy.buildings).map(([id, b]) => [id, { ...b, tile: { col: ++shift, row: shift } }])) };
    };
    for (const r of [sam, belly]) {
      const plan: Plan = { wrong: [r.objectives[1].id], seed: 1 };
      const a = walk(city(r), r, plan);
      const b = walk(city(r), r, { ...plan, every });
      expect(b.routeRuns).toEqual(a.routeRuns);
      expect(b.routes).toEqual(a.routes);
    }
  });
  it("een vastgelegde deelstap blijft na herladen staan", () => {
    const n = tasksOf(sam).find((x) => x.id === "s3")!;
    let cur = must(startRoute(city(sam), sam, NOW, 0, false));
    cur = { ...cur, routeRuns: { [sam.routeId]: { ...cur.routeRuns[sam.routeId], nodeId: "s3" } } };
    cur = must(saveRoutePartial(cur, sam, { response: { laag: { kind: "choice", optionId: "a" } }, lockedSteps: ["laag"] }));
    cur = must(answerNode(JSON.parse(JSON.stringify(cur)) as Save, sam, right(n.task), false));
    expect(cur.routeRuns[sam.routeId].firstChoices.s3.independent).toBe(false);
  });
  it("twee mislukte herstelkeuzes geven een demonstratie en de route gaat verder", () => {
    const n = tasksOf(sam)[0];
    let cur = must(startRoute(city(sam), sam, NOW, 0, false));
    cur = must(answerNode(cur, sam, wrong(n.task), false));
    expect(advance(cur, sam, NOW).ok).toBe(false);
    cur = must(answerNode(must(answerNode(cur, sam, wrong(n.remediation.task), false)), sam, wrong(n.remediation.task), false));
    expect(nodePhase(cur.routeRuns[sam.routeId], n)).toBe("demonstratie");
    expect(must(advance(cur, sam, NOW)).routeRuns[sam.routeId].nodeId).toBe("s2");
    for (const r of routes) expect(outcome(walk(city(r), r, { wrong: r.objectives.map((o) => o.id), badRemedies: 2 }), r)).toMatchObject({ score: 0, medal: "brons" });
  });
  it("het zijpad verandert score en noemer niet", () => {
    const side = walk(city(sam), sam, { choices: { zijpad: "a" } });
    const direct = walk(city(sam), sam, { choices: { zijpad: "b" } });
    expect(side.routeRuns[sam.routeId].visited).toContain("vergelijken");
    expect(outcome(side, sam)).toEqual(outcome(direct, sam));
  });
});

describe("compacte buikroute", () => {
  it("speelt met vier gebouwen en hergebruikt de eerste vier doelen", () => {
    const short = route(belly.compactRouteId!);
    expect(short).toMatchObject({ kind: "regulier", testOnly: true, requiredBuildings: ["gesprek", "organen", "darm", "reden"] });
    expect(short.objectives.slice(0, 4)).toEqual(belly.objectives.slice(0, 4));
    expect(short.variants).toHaveLength(2);
    expect(strings(short.variants).join(" ")).not.toMatch(/appendi|CRP/i);
  });
  it("beoordeelt de speler niet in de nabespreking", () => {
    for (const r of routes) for (const s of Object.values(r.endSummary)) expect(s, r.routeId).not.toMatch(/passend, omdat|^Je |Daarna wees je/);
  });
});

describe("buikroute", () => {
  it("is alleen voor de teststand en noemt vooraf geen diagnose", () => {
    expect(belly.testOnly).toBe(true);
    expect([belly.objectives.length, belly.variants.length]).toEqual([7, 2]);
    expect([belly.title, belly.complaint, belly.patient.opening].join(" ")).not.toMatch(/appendi|blindedarm|infectie|ontsteking/i);
    expect(belly.variants[0].facts.begin).toBe(belly.variants[1].facts.begin);
    expect(belly.variants[0].facts.nu).toBe(belly.variants[1].facts.nu);
  });
  it("legt de variant vast bij de start", () => {
    const first = must(startRoute(city(belly), belly, NOW, 0, false));
    const again = must(startRoute(first, belly, NOW, 1, true));
    expect(again).toBe(first);
    expect(must(startRoute(city(belly), belly, NOW, 1, false)).routeRuns[belly.routeId].variantId).not.toBe(first.routeRuns[belly.routeId].variantId);
  });
  it("een andere rangorde van hypothesen verandert geen feiten en geen score", () => {
    const node = tasksOf(belly).find((n) => n.id === "rangorde")!;
    const results = [["a", "b", "c"], ["c", "b", "a"], ["b", "c", "a"]].map((ranking) => {
      let cur = must(startRoute(city(belly), belly, NOW, 0, false));
      cur = { ...cur, routeRuns: { [belly.routeId]: { ...cur.routeRuns[belly.routeId], nodeId: "rangorde" } } };
      cur = must(answerNode(cur, belly, { ...right(node.task), hypothesen: { kind: "order", order: ranking } }, false));
      const run = cur.routeRuns[belly.routeId];
      expect(run.firstChoices.b4.response.hypothesen).toEqual({ kind: "order", order: ranking });
      return { variant: run.variantId, revealed: run.revealedFacts, facts: factsOf(belly, run), good: run.firstChoices.b4.independent };
    });
    expect(results[1]).toEqual(results[0]);
    expect(results[2]).toEqual(results[0]);
    expect(results[0].good).toBe(true);
  });
  it("laboratorium en beeld mogen in beide volgordes, met dezelfde feiten en maximumscore", () => {
    const a = walk(city(belly), belly, { choices: { opvragen: "a" } });
    const b = walk(city(belly), belly, { choices: { opvragen: "b" }, flip: true });
    expect(a.routeRuns[belly.routeId].visited).toEqual(expect.arrayContaining(["lab-1", "beeld-2"]));
    expect(b.routeRuns[belly.routeId].visited).toEqual(expect.arrayContaining(["beeld-1", "lab-2"]));
    expect(outcome(b, belly)).toEqual(outcome(a, belly));
    expect(outcome(a, belly)).toMatchObject({ score: 7, total: 7, medal: "goud" });
    expect([...b.routeRuns[belly.routeId].revealedFacts].sort()).toEqual([...a.routeRuns[belly.routeId].revealedFacts].sort());
  });
  it("vraagt om verduidelijking als alleen de huidige plek is uitgevraagd", () => {
    const end = walk(city(belly), belly, { choices: { start: "c" } });
    expect(end.routeRuns[belly.routeId].visited.slice(0, 3)).toEqual(["start", "na-nu", "tijdlijn"]);
  });
  it("geeft een zekere uitspraak op een onvoldoende beeld nooit goed", () => {
    const n = tasksOf(belly).find((x) => x.id === "beeld-1")!;
    for (const optionId of ["a", "c"]) expect(evaluate(n.task, { ...right(n.task), oordeel: { kind: "choice", optionId } }).verdict).toBe("fout");
    for (const v of belly.variants) expect(v.facts.echo).toMatch(/appendix is door darmgas niet herkenbaar/);
  });
});
