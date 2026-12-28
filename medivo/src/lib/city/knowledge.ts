import { getBuilding } from "./catalog";
import { regionTotals, targetsOf, examReadiness, type ContentIndex } from "./content";
import type { OwnedBuilding, RewardState, Save } from "./types";

export const LEVEL_NAMES = ["", "Geopend", "Verkend", "Basis behaald", "Verdiept", "Toegepast", "Duurzaam beheerst"] as const;
export const SPACED_DAYS = 7;

/** Unieke gekende kernbegrippen van dit gebouw in de huidige editie. */
export function knownTargets(save: Save, c: ContentIndex, buildingId: string): Set<string> {
  return new Set(targetsOf(c, buildingId).filter((t) => t.core && save.progress[t.id]?.firstIndependentSuccessAt).map((t) => t.id));
}

export interface Coverage {
  known: number; total: number; threshold: number;
  regions: { id: string; title: string; known: number; total: number; minimum: number; ok: boolean }[];
  /** Alle regionale minima gehaald; kan alleen bij een volledige kernset. */
  spread: boolean;
  routeReady: boolean;
}

export function coverageOf(c: ContentIndex, buildingId: string, known: ReadonlySet<string>): Coverage {
  const { coreTargets, threshold } = getBuilding(buildingId);
  const regionOf = new Map(targetsOf(c, buildingId).map((t) => [t.id, t.regionId]));
  const regions = regionTotals(c, buildingId).map((r) => {
    const n = [...known].filter((id) => regionOf.get(id) === r.id).length;
    return { id: r.id, title: r.title, known: n, total: r.total, minimum: r.minimum, ok: r.total > 0 && n >= r.minimum };
  });
  // Een gedeeltelijke inventaris telt nooit als volledig vak.
  const spread = examReadiness(c, buildingId).complete && regions.every((r) => r.ok);
  return { known: known.size, total: coreTargets, threshold, regions, spread, routeReady: spread && known.size >= threshold };
}

/** Hoogste opeenvolgend haalbare kennisniveau; daalt nooit. */
export function reachableLevel(cov: Coverage, reward: RewardState, current: OwnedBuilding["knowledgeLevel"]): OwnedBuilding["knowledgeLevel"] {
  const pct = (k: number, n: number, p: number) => n > 0 && k * 100 >= n * p;
  let level = 1;
  if (pct(cov.known, cov.total, 10)) level = 2;
  if (level === 2 && pct(cov.known, cov.total, 50)) level = 3;
  if (level === 3 && pct(cov.known, cov.total, 80) && cov.regions.every((r) => pct(r.known, r.total, 60))) level = 4;
  if (level === 4 && reward.routeAchievedAt) level = 5;
  if (level === 5 && cov.known >= cov.total && reward.spacedReviewPassedAt) level = 6;
  return Math.max(level, current) as OwnedBuilding["knowledgeLevel"];
}

/** Wat ontbreekt nog voor de kennisroute, in gewone taal. */
export function missingForRoute(cov: Coverage): string[] {
  const out: string[] = [];
  if (cov.known < cov.threshold) out.push(`Nog ${cov.threshold - cov.known} begrippen tot ${cov.threshold}.`);
  for (const r of cov.regions) {
    if (r.total === 0) out.push(`${r.title}: inhoud volgt nog.`);
    else if (!r.ok) out.push(`${r.title}: nog ${r.minimum - r.known} (${r.known}/${r.minimum}).`);
  }
  return out;
}
