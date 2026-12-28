import { getBuilding } from "./catalog";
import type { ContentMode, ContentPack, LearningTarget, Media, Question, Source } from "./types";

/** Een gebouw is speelbaar (en dus koopbaar) vanaf tien begrippen met een werkende opdracht. */
export const MIN_PLAYABLE_TARGETS = 10;

export interface ContentIndex {
  mode: ContentMode;
  packs: Map<string, ContentPack>;
  targets: Map<string, LearningTarget>;
  questions: Map<string, Question>;
  questionsByTarget: Map<string, Question[]>;
  media: Map<string, Media>;
  sources: Map<string, Source>;
}

/** Houdt in de publieke stand alleen gepubliceerde begrippen en vragen over; in de testinhoud alles. */
export function buildContentIndex(packs: ContentPack[], mode: ContentMode): ContentIndex {
  const visible = (status: string) => mode === "preview" || status === "published";
  const index: ContentIndex = {
    mode, packs: new Map(), targets: new Map(), questions: new Map(), questionsByTarget: new Map(), media: new Map(), sources: new Map(),
  };
  for (const pack of packs) {
    for (const s of pack.sources) index.sources.set(s.id, s);
    for (const m of pack.media) index.media.set(m.id, m);
    const targets = pack.targets.filter((t) => visible(t.reviewStatus));
    for (const t of targets) index.targets.set(t.id, t);
    const questions = pack.questions.filter((q) => {
      if (!visible(q.reviewStatus) || !index.targets.has(q.targetId)) return false;
      const mediaIds = [q.mediaId, ...q.steps.map((s) => (s.kind === "hotspot" ? s.mediaId : undefined))].filter(Boolean) as string[];
      // Ontbrekend beeld of ontbrekende bron: de vraag doet niet mee.
      return q.sourceIds.length > 0 && mediaIds.every((m) => index.media.has(m) && (mode === "preview" || index.media.get(m)!.reviewedAt));
    });
    for (const q of questions) {
      index.questions.set(q.id, q);
      index.questionsByTarget.set(q.targetId, [...(index.questionsByTarget.get(q.targetId) ?? []), q]);
    }
    index.packs.set(pack.buildingId, { ...pack, targets, questions });
  }
  return index;
}

export const targetsOf = (c: ContentIndex, buildingId: string) => c.packs.get(buildingId)?.targets ?? [];
export const playableTargets = (c: ContentIndex, buildingId: string) => targetsOf(c, buildingId).filter((t) => c.questionsByTarget.has(t.id));
export const isPlayable = (c: ContentIndex, buildingId: string) => playableTargets(c, buildingId).length >= MIN_PLAYABLE_TARGETS;

/** Per gebied het aantal kernbegrippen in deze editie en het minimum van 80%. */
export function regionTotals(c: ContentIndex, buildingId: string) {
  return getBuilding(buildingId).regions.map((region) => {
    const total = targetsOf(c, buildingId).filter((t) => t.core && t.regionId === region.id).length;
    return { ...region, total, minimum: Math.ceil((total * 80) / 100) };
  });
}

/** Stand van de inhoud: de proeve gaat pas open als elk kernbegrip een eenduidige toetsvraag heeft. */
export function examReadiness(c: ContentIndex, buildingId: string) {
  const { coreTargets } = getBuilding(buildingId);
  const core = targetsOf(c, buildingId).filter((t) => t.core);
  const covered = core.filter((t) => c.questionsByTarget.get(t.id)?.some((q) => q.examReady)).length;
  return { covered, total: coreTargets, written: core.length, complete: core.length === coreTargets, ready: core.length === coreTargets && covered === coreTargets };
}

export interface ContentReportRow {
  buildingId: string; title: string; required: number; available: number; examCovered: number;
  reviewed: number; published: number; singleVariant: string[]; emptyRegions: string[]; mediaMissing: string[]; invalid: string[]; modesUsed: string[];
}

/** Inhoudsrapport over alle pakketten, ongeacht publicatiestatus. */
export function contentReport(packs: ContentPack[]): ContentReportRow[] {
  return packs.map((pack) => {
    const def = getBuilding(pack.buildingId);
    const index = buildContentIndex([pack], "preview");
    const media = new Set(pack.media.map((m) => m.id));
    const mediaMissing = pack.questions
      .filter((q) => [q.mediaId, ...q.steps.map((s) => (s.kind === "hotspot" ? s.mediaId : undefined))].some((m) => m && !media.has(m))).map((q) => q.id);
    return {
      buildingId: pack.buildingId, title: def.title, required: def.coreTargets,
      available: playableTargets(index, pack.buildingId).length,
      examCovered: examReadiness(index, pack.buildingId).covered,
      reviewed: pack.questions.filter((q) => q.reviewStatus !== "draft").length,
      published: pack.questions.filter((q) => q.reviewStatus === "published").length,
      singleVariant: pack.targets.filter((t) => (index.questionsByTarget.get(t.id)?.length ?? 0) < 2).map((t) => t.id),
      emptyRegions: def.regions.filter((r) => !pack.targets.some((t) => t.regionId === r.id)).map((r) => r.title),
      mediaMissing, invalid: validatePack(pack), modesUsed: [...new Set(pack.questions.map((q) => q.modeId))].sort(),
    };
  });
}

/** Technische controle van een inhoudspakket; leeg = in orde. Zegt niets over medische juistheid. */
export function validatePack(pack: ContentPack): string[] {
  const errors: string[] = [];
  const def = getBuilding(pack.buildingId);
  const regions = new Set(def.regions.map((r) => r.id));
  const targets = new Set<string>();
  const sources = new Set(pack.sources.map((s) => s.id));
  const media = new Map(pack.media.map((m) => [m.id, m]));
  for (const t of pack.targets) {
    if (targets.has(t.id)) errors.push(`dubbel begrip ${t.id}`);
    targets.add(t.id);
    if (!regions.has(t.regionId)) errors.push(`${t.id}: onbekend gebied ${t.regionId}`);
    if (t.buildingId !== pack.buildingId) errors.push(`${t.id}: verkeerd gebouw`);
  }
  const ids = new Set<string>();
  for (const q of pack.questions) {
    const err = (m: string) => errors.push(`${q.id}: ${m}`);
    if (ids.has(q.id)) err("dubbel id");
    ids.add(q.id);
    if (!targets.has(q.targetId)) err(`onbekend begrip ${q.targetId}`);
    if (!q.sourceIds.length) err("geen bron");
    for (const s of q.sourceIds) if (!sources.has(s)) err(`onbekende bron ${s}`);
    if (!q.explanation.trim()) err("geen uitleg");
    if (!q.steps.length) err("geen handeling");
    if (q.highlight?.length && !q.mediaId) err("markering zonder beeld");
    if (q.mediaId && !media.has(q.mediaId)) err(`beeld ${q.mediaId} ontbreekt`);
    for (const h of q.highlight ?? []) if (q.mediaId && !media.get(q.mediaId)?.regions.some((r) => r.id === h)) err(`markering ${h} staat niet op ${q.mediaId}`);
    const stepIds = new Set<string>();
    for (const s of q.steps) {
      if (stepIds.has(s.id)) err(`dubbele stap ${s.id}`);
      stepIds.add(s.id);
      const known = (list: { id: string }[], values: string[]) => values.every((v) => list.some((o) => o.id === v));
      if (s.kind === "choice" && (!s.accepted.length || !known(s.options, s.accepted) || s.options.length < 2)) err(`${s.id}: sleutel ongeldig`);
      if (s.kind === "multi" && (!s.accepted.length || !s.accepted.every((a) => a.length && known(s.options, a)))) err(`${s.id}: sleutel ongeldig`);
      if (s.kind === "text" && !s.accepted.length) err(`${s.id}: geen goede antwoorden`);
      if (s.kind === "hotspot") {
        const m = media.get(s.mediaId);
        if (!m) err(`${s.id}: beeld ${s.mediaId} ontbreekt`);
        else if (!s.accepted.length || !known(m.regions, s.accepted)) err(`${s.id}: vlak ontbreekt op beeld`);
      }
      if (s.kind === "order" && (!known(s.items, s.required) || !s.before.every(([a, b]) => s.required.includes(a) && s.required.includes(b)))) err(`${s.id}: volgorde ongeldig`);
      if (s.kind === "classify" && !s.items.every((i) => s.accepted[i.id]?.length && known(s.bins, s.accepted[i.id]))) err(`${s.id}: indeling ongeldig`);
      if (s.kind === "graph" && (!s.accepted.length || !s.accepted.every((a) => a.length && a.every((e) => known(s.nodes, e))))) err(`${s.id}: verbinding ongeldig`);
      if (s.kind === "predict" && !s.variables.every((v) => s.accepted[v.id]?.length)) err(`${s.id}: voorspelling ongeldig`);
      if (s.kind === "curve" && !q.figures?.some((f) => f.id === s.figureId)) err(`${s.id}: grafiek ontbreekt`);
    }
  }
  return errors;
}
