import { hasBuilding } from "./catalog";
import { evaluate } from "./evaluate";
import type { Media, Medal, Question, Result, RouteRun, Save, TaskResponse } from "./types";

export interface RouteMotion {
  optionId: string; hip: [from: number, to: number]; knee: [from: number, to: number];
  /** Wat er te zien is, voor wie het beeld niet ziet. Noemt nooit de gevraagde beweging. */
  description?: string;
}

/** Een route is een gerichte boom zonder lussen; herstel gebeurt binnen de knoop zelf. */
export interface RouteTask extends Pick<Question, "steps" | "mediaId" | "highlight" | "figures" | "table" | "context" | "hint"> {
  stem: string; explanation: string;
  /** Bewegende beelden bij de opties van een keuzestap, per optie-id. Hoeken in graden: 0 = gestrekt, positief = buigen (heup naar voren, knie hiel naar achteren). */
  motions?: RouteMotion[];
}

export type RouteNode =
  | {
    id: string; kind: "opdracht"; buildingId: string; title: string; scene: string; objectiveId: string; task: RouteTask;
    /** Oefenknop in de eindbespreking. */
    practiceLabel: string;
    critical?: boolean;
    /** Wat de patiënt zegt na een goede of andere eerste keuze. */
    replyRight?: string; replyWrong?: string;
    reveals?: string[];
    remediation: { text: string; task: RouteTask };
    next: string;
  }
  | { id: string; kind: "gesprek"; buildingId: string; title: string; scene: string; choices: { id: string; label: string; next: string; reply?: string; reveals?: string[] }[] }
  | { id: string; kind: "einde"; buildingId: string; title: string; scene: string };

/** Onderwerp voor het filter op het plein; noemt nooit een uitkomst. */
export type RouteTheme = "Bewegen" | "Bouw van het lichaam" | "Processen in het lichaam" | "Taal en cijfers" | "Buikpijn";

export interface RouteVariant {
  variantId: string; facts: Record<string, string>;
  /** Eigen inhoud van deze variant per halte; wat ontbreekt, komt uit de route zelf. Lees een lopende route altijd via `routeFor`. */
  nodes?: Record<string, RouteNode>;
  alternative?: string;
}

export interface RouteDefinition {
  routeId: string;
  version: number;
  title: string;
  kind: "kennismaking" | "regulier" | "overleg";
  minutes: [number, number];
  complaint: string;
  theme?: RouteTheme;
  /** Moeilijkheid: 1 instap, 2 gemiddeld, 3 pittig. */
  level?: 1 | 2 | 3;
  requiredBuildings: string[];
  patient: { name: string; age: number; opening: string };
  objectives: { id: string; label: string }[];
  /** Vaste patiëntfeiten per variant; teksten verwijzen met {{sleutel}}. Een variant kan ook eigen opdrachten hebben. */
  variants: RouteVariant[];
  startNode: string;
  nodes: Record<string, RouteNode>;
  /** Eindbespreking per variant. */
  endSummary: Record<string, string>;
  alternative: string;
  sourceIds: string[];
  reviewStatus: Question["reviewStatus"];
  /** Kortere route met dezelfde patiënt, voor wie nog niet alle gebouwen heeft. */
  compactRouteId?: string;
  /** Alleen in de teststand. */
  testOnly?: boolean;
}

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
export const MAX_REMEDIATION = 2;

export const missingBuildings = (save: Save, r: RouteDefinition) => r.requiredBuildings.filter((b) => !save.buildings[b]);
export const factsOf = (r: RouteDefinition, run: RouteRun) => r.variants.find((v) => v.variantId === run.variantId)?.facts ?? {};
/** De route zoals deze variant hem speelt. Nog een keer toepassen verandert niets. */
export function routeFor(r: RouteDefinition, variantId: string | undefined): RouteDefinition {
  const v = r.variants.find((x) => x.variantId === variantId);
  return v?.nodes || v?.alternative ? { ...r, nodes: { ...r.nodes, ...v.nodes }, alternative: v.alternative ?? r.alternative } : r;
}
/** Past een bewaarde poging nog bij deze routeversie? Zo niet, dan begint de route opnieuw; de medaille blijft. */
export const isCurrentRun = (r: RouteDefinition, run: RouteRun) =>
  run.version === r.version && r.variants.some((v) => v.variantId === run.variantId) && [run.nodeId, ...run.visited].every((id) => r.nodes[id]);

/** Vult patiëntfeiten in; een feit dat nog niet onthuld is, komt er als open plek in te staan. */
export function fillFacts(text: string, r: RouteDefinition, run: RouteRun, extra: string[] = []): string {
  const facts = factsOf(r, run);
  return text.replace(/\{\{([\w-]+)\}\}/g, (_, key: string) => (run.revealedFacts.includes(key) || extra.includes(key) ? (facts[key] ?? "?") : "nog niet bekend"));
}

export function startRoute(save: Save, r: RouteDefinition, now: string, seed: number, guided: boolean): Result {
  const missing = missingBuildings(save, r);
  if (missing.length) return fail("Voor deze route ontbreekt nog een gebouw.");
  const open = save.routeRuns[r.routeId];
  if (open && !open.finishedAt && isCurrentRun(r, open)) return { ok: true, value: save };
  const played = save.routes[r.routeId]?.playedVariants ?? [];
  const fresh = r.variants.filter((v) => !played.includes(v.variantId));
  const pool = fresh.length ? fresh : r.variants;
  const run: RouteRun = {
    routeId: r.routeId, version: r.version, variantId: pool[seed % pool.length].variantId, guided, nodeId: r.startNode, visited: [r.startNode],
    revealedFacts: [], firstChoices: {}, assistedObjectives: [], recoveredObjectives: [], remediationAttempts: {}, log: [], partial: null, ...(fresh.length ? {} : { free: true }), startedAt: now, finishedAt: null,
  };
  return { ok: true, value: { ...save, routeRuns: { ...save.routeRuns, [r.routeId]: run } } };
}

const put = (save: Save, run: RouteRun): Result => ({ ok: true, value: { ...save, routeRuns: { ...save.routeRuns, [run.routeId]: run } } });
const unique = (xs: string[]) => [...new Set(xs)];

/** Fase binnen een opdrachtknoop. */
export function nodePhase(run: RouteRun, node: RouteNode): "eerste" | "herstel" | "klaar" | "demonstratie" {
  if (node.kind !== "opdracht") return "eerste";
  const first = run.firstChoices[node.objectiveId];
  if (!first || !run.log.some((l) => l.nodeId === node.id)) return "eerste";
  if (first.independent || run.assistedObjectives.includes(node.objectiveId) || run.recoveredObjectives.includes(node.objectiveId)) return "klaar";
  return (run.remediationAttempts[node.id] ?? 0) >= MAX_REMEDIATION ? "demonstratie" : "herstel";
}

const RENEWED = "Deze route is vernieuwd. Begin hem opnieuw; je medaille blijft staan.";
/** Welke inzending de speler voor zich heeft: de halte en het aantal eerdere antwoorden daar. */
export interface AnswerSpot { nodeId: string; answers: number }
export const answerSpot = (run: RouteRun): AnswerSpot => ({ nodeId: run.nodeId, answers: run.log.filter((l) => l.nodeId === run.nodeId).length });

/**
 * Antwoord op een opdracht: eerste keuze of herstelkeuze. Alleen de eerste zelfstandige keuze telt voor de score.
 * Met `spot` verandert een dubbele inzending (tweede tabblad) niets.
 */
export function answerNode(save: Save, r: RouteDefinition, response: TaskResponse, assisted: boolean, spot?: AnswerSpot): Result {
  const run = save.routeRuns[r.routeId];
  if (!run || run.finishedAt) return fail("Deze route is niet gestart.");
  if (!isCurrentRun(r, run)) return fail(RENEWED);
  const now = answerSpot(run);
  if (spot && (spot.nodeId !== now.nodeId || spot.answers !== now.answers)) return { ok: true, value: save };
  const node = routeFor(r, run.variantId).nodes[run.nodeId];
  if (node.kind !== "opdracht") return fail("Hier valt niets te beoordelen.");
  const phase = nodePhase(run, node);
  if (phase === "klaar" || phase === "demonstratie") return { ok: true, value: save };
  if (phase === "eerste") {
    const merged = { ...response };
    for (const step of run.partial?.lockedSteps ?? []) merged[step] = run.partial!.response[step];
    const { verdict } = evaluate(node.task, merged, { assisted: assisted || Boolean(run.partial?.assisted) });
    if (verdict === "onbeoordeelbaar") return fail("Deze stap is nu niet te beoordelen. Je route blijft bewaard.");
    const right = verdict !== "fout";
    return put(save, {
      ...run, partial: null,
      firstChoices: { ...run.firstChoices, [node.objectiveId]: { response: merged, independent: verdict === "zelfstandig" } },
      assistedObjectives: verdict === "met-hulp" ? unique([...run.assistedObjectives, node.objectiveId]) : run.assistedObjectives,
      revealedFacts: right ? unique([...run.revealedFacts, ...(node.reveals ?? [])]) : run.revealedFacts,
      log: [...run.log, { nodeId: node.id, choice: "eerste keuze", correct: right }],
    });
  }
  const { verdict } = evaluate(node.remediation.task, response);
  const right = verdict === "zelfstandig";
  const tries = (run.remediationAttempts[node.id] ?? 0) + (right ? 0 : 1);
  const opened = right || tries >= MAX_REMEDIATION;
  return put(save, {
    ...run, partial: null,
    remediationAttempts: { ...run.remediationAttempts, [node.id]: tries },
    recoveredObjectives: right ? unique([...run.recoveredObjectives, node.objectiveId]) : run.recoveredObjectives,
    revealedFacts: opened ? unique([...run.revealedFacts, ...(node.reveals ?? [])]) : run.revealedFacts,
    log: [...run.log, { nodeId: node.id, choice: "herstel", correct: right }],
  });
}

export function saveRoutePartial(save: Save, r: RouteDefinition, partial: NonNullable<RouteRun["partial"]>): Result {
  const run = save.routeRuns[r.routeId];
  if (!run || run.finishedAt || !isCurrentRun(r, run)) return { ok: true, value: save };
  const response = { ...partial.response };
  for (const step of run.partial?.lockedSteps ?? []) response[step] = run.partial!.response[step];
  return put(save, { ...run, partial: { response, lockedSteps: unique([...(run.partial?.lockedSteps ?? []), ...partial.lockedSteps]), assisted: Boolean(partial.assisted || run.partial?.assisted) } });
}

/** Naar de volgende halte. Bij een gesprek hoort een keuze; bij het einde volgt de medaille. */
export function advance(save: Save, r: RouteDefinition, now: string, choiceId?: string): Result {
  const run = save.routeRuns[r.routeId];
  if (!run || run.finishedAt) return fail("Deze route is niet gestart.");
  if (!isCurrentRun(r, run)) return fail(RENEWED);
  const node = routeFor(r, run.variantId).nodes[run.nodeId];
  if (node.kind === "einde") return finish(save, r, run, now);
  if (node.kind === "gesprek") {
    const choice = node.choices.find((c) => c.id === choiceId);
    if (!choice) return fail("Kies eerst een vervolg.");
    return put(save, { ...run, partial: null, nodeId: choice.next, visited: [...run.visited, choice.next], revealedFacts: unique([...run.revealedFacts, ...(choice.reveals ?? [])]), log: [...run.log, { nodeId: node.id, choice: choice.id, correct: true }] });
  }
  const phase = nodePhase(run, node);
  if (phase === "eerste" || phase === "herstel") return fail("Rond deze halte eerst af.");
  return put(save, { ...run, partial: null, nodeId: node.next, visited: [...run.visited, node.next] });
}

export interface RouteScore { score: number; total: number; medal: Medal; missedCritical: boolean }
export function scoreRoute(r: RouteDefinition, run: RouteRun): RouteScore {
  const { nodes } = routeFor(r, run.variantId);
  const total = r.objectives.length;
  const score = r.objectives.filter((o) => run.firstChoices[o.id]?.independent).length;
  const missedCritical = run.visited.some((id) => {
    const n = nodes[id];
    // Alleen de kritieke controle zelf telt: een misser ernaast of een aanwijzing kost een punt, geen zilver.
    return n?.kind === "opdracht" && n.critical && evaluate(n.task, run.firstChoices[n.objectiveId]?.response ?? {}).checks.some((c) => c.critical && !c.passed);
  });
  const medal: Medal = score === total ? "goud" : score * 100 >= total * 80 && !missedCritical ? "zilver" : "brons";
  return { score, total, medal, missedCritical };
}

const MEDALS: Medal[] = ["brons", "zilver", "goud"];
function finish(save: Save, r: RouteDefinition, run: RouteRun, now: string): Result {
  const { score, total, medal } = scoreRoute(r, run);
  const old = save.routes[r.routeId];
  if (run.free && old) return put(save, { ...run, finishedAt: now });
  const better = !old || MEDALS.indexOf(medal) > MEDALS.indexOf(old.medal);
  const best = better ? medal : old.medal;
  return { ok: true, value: {
    ...save,
    routeRuns: { ...save.routeRuns, [r.routeId]: { ...run, finishedAt: now } },
    // Eén record per route: hetzelfde haltebord kan nooit twee keer in de stad komen.
    routes: { ...save.routes, [r.routeId]: { routeId: r.routeId, medal: best, bestScore: Math.max(score, old?.bestScore ?? 0), total, boardStyle: best === "brons" ? "standaard" : best, playedVariants: unique([...(old?.playedVariants ?? []), run.variantId]), completedAt: old?.completedAt ?? now } },
  } };
}

/** Alle paden vanaf de start. */
function paths(r: RouteDefinition): { path: string[]; problem?: string }[] {
  const out: { path: string[]; problem?: string }[] = [];
  const walk = (id: string, path: string[]) => {
    const node = r.nodes[id];
    if (!node) return void out.push({ path, problem: `knoop ${id} bestaat niet` });
    if (path.includes(id)) return void out.push({ path, problem: `lus bij ${id}` });
    const here = [...path, id];
    if (node.kind === "einde") return void out.push({ path: here });
    if (node.kind === "opdracht") return walk(node.next, here);
    if (!node.choices.length) return void out.push({ path: here, problem: `${id} heeft geen vervolg` });
    for (const c of node.choices) walk(c.next, here);
  };
  walk(r.startNode, []);
  return out;
}

/** Controle vóór publicatie van elke variant: elk pad eindigt, toetst alle vaste doelen precies één keer en verraadt niets. */
export function validateRoute(r: RouteDefinition, media?: ReadonlyMap<string, Media>): string[] {
  const errors = r.variants.length ? [] : ["geen variant"];
  for (const v of r.variants) {
    errors.push(...checkNodes(routeFor(r, v.variantId), media));
    for (const [id, own] of Object.entries(v.nodes ?? {})) {
      const base = r.nodes[id];
      const same = base && own.kind === base.kind && own.buildingId === base.buildingId
        && (own.kind !== "opdracht" || base.kind !== "opdracht" || (own.objectiveId === base.objectiveId && Boolean(own.critical) === Boolean(base.critical)));
      if (!same) errors.push(`variant ${v.variantId}: ${id} heeft een ander gebouw, doel of soort dan de route`);
    }
  }
  return [...new Set(errors)];
}

function checkNodes(r: RouteDefinition, media?: ReadonlyMap<string, Media>): string[] {
  const errors: string[] = [];
  const all = paths(r);
  const reached = new Set(all.flatMap((p) => p.path));
  for (const id of Object.keys(r.nodes)) {
    if (r.nodes[id].id !== id) errors.push(`${id}: id klopt niet met de sleutel`);
    if (!reached.has(id)) errors.push(`${id}: onbereikbaar`);
    const b = r.nodes[id].buildingId;
    const n = r.nodes[id];
    if (n.kind === "opdracht" && Boolean(n.critical) !== n.task.steps.some((s) => s.critical)) errors.push(`${id}: kritieke halte zonder kritieke controle, of andersom`);
    if (b !== "plein" && !r.requiredBuildings.includes(b)) errors.push(`${id}: ${b} staat niet bij de vereiste gebouwen`);
  }
  for (const b of r.requiredBuildings) if (!hasBuilding(b)) errors.push(`onbekend gebouw ${b}`);
  const keys = JSON.stringify(Object.keys(r.variants[0]?.facts ?? {}).sort());
  for (const v of r.variants) {
    if (JSON.stringify(Object.keys(v.facts).sort()) !== keys) errors.push(`variant ${v.variantId} heeft andere feiten`);
    if (!r.endSummary[v.variantId]) errors.push(`variant ${v.variantId} heeft geen eindbespreking`);
  }
  const facts = new Set(Object.keys(r.variants[0]?.facts ?? {}));
  for (const p of all) {
    if (p.problem) { errors.push(p.problem); continue; }
    const seen: string[] = [];
    const known = new Set<string>();
    for (const [i, id] of p.path.entries()) {
      const n = r.nodes[id];
      const now = [n.scene, ...(n.kind === "opdracht" ? [n.task.stem, n.task.context ?? "", ...n.task.steps.map((s) => s.prompt), n.replyWrong ?? "", n.task.hint ?? ""] : n.kind === "gesprek" ? n.choices.map((c) => c.label) : [])].join(" ");
      for (const [, key] of now.matchAll(/\{\{([\w-]+)\}\}/g)) {
        if (!facts.has(key)) errors.push(`${id}: onbekend feit ${key}`);
        else if (!known.has(key)) errors.push(`${id}: verraadt ${key} voordat het onthuld is`);
      }
      if (n.kind === "opdracht") { seen.push(n.objectiveId); for (const f of n.reveals ?? []) known.add(f); }
      if (n.kind === "gesprek") for (const f of n.choices.find((c) => c.next === p.path[i + 1])?.reveals ?? []) known.add(f);
    }
    const expected = r.objectives.map((o) => o.id);
    if (seen.length !== expected.length || expected.some((o) => seen.filter((x) => x === o).length !== 1)) errors.push(`pad ${p.path.join(" → ")} toetst niet precies alle vaste doelen`);
  }
  for (const n of Object.values(r.nodes)) if (n.kind === "opdracht") for (const t of [n.task, n.remediation.task]) if (t.motions) {
    const shown = t.motions.map((m) => m.optionId).sort().join();
    if (t.steps.filter((s) => s.kind === "choice" && s.options.map((o) => o.id).sort().join() === shown).length !== 1) errors.push(`${n.id}: bewegingen horen niet bij de opties van één keuzestap`);
  }
  if (media) for (const n of Object.values(r.nodes)) if (n.kind === "opdracht") for (const t of [n.task, n.remediation.task]) {
    for (const id of [t.mediaId, ...t.steps.map((s) => (s.kind === "hotspot" ? s.mediaId : undefined))]) if (id && !media.has(id)) errors.push(`${n.id}: beeld ${id} ontbreekt`);
  }
  return errors;
}
