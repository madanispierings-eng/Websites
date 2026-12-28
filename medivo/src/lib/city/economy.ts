import { childBuildings, getBuilding, START_BUILDING } from "./catalog";

/** Alle bedragen op één plek. Verhoog BALANCE_VERSION bij elke wijziging. */
export const BALANCE_VERSION = 1;
export const PRICE_BY_RANK = [0, 1000, 2000, 3000, 5000, 8000, 12000] as const;
export const FACTOR_BY_RANK = [1, 2, 3, 5, 8, 12, 12] as const;
/** Prijs per stap naar bouwfase 2..5, maal de factor van het gebouw. */
export const PHASE_PRICE = { 2: 200, 3: 500, 4: 1000, 5: 1800 } as const;
/** Minimaal aantal unieke begrippen in een vrije ronde voordat herhalingen betalen. */
export const MIN_ROUND_FOR_REPEATS = 5;
export const FIRST_PURCHASE_FLOOR = 1000;
export const DECORATION_PRICE = { boom: 50, bloemen: 50, bank: 60, lantaarn: 80, plein: 120, brug: 150, fontein: 250 } as const;

export const priceOf = (id: string) => PRICE_BY_RANK[getBuilding(id).rank];
export const factorOf = (id: string) => FACTOR_BY_RANK[getBuilding(id).rank];
export const phasePrice = (id: string, phase: 2 | 3 | 4 | 5) => PHASE_PRICE[phase] * factorOf(id);

/**
 * T uit hoofdstuk 5.5: het hoogste van 1.000 × f en de prijs van het goedkoopste directe vervolggebouw.
 * We rekenen met alle vervolggebouwen uit de catalogus, ook als hun inhoud nog niet af is; zo verandert het
 * recht niet wanneer een vervolggebouw later speelbaar wordt.
 */
export function rewardTarget(id: string): number {
  const base = 1000 * factorOf(id);
  const kids = childBuildings(id).map((c) => PRICE_BY_RANK[c.rank]);
  return kids.length ? Math.max(base, Math.min(...kids)) : base;
}

/** Cumulatief recht op kennisinkomsten bij k unieke gekende begrippen. */
export function knowledgeEntitlement(id: string, k: number, spread: boolean): number {
  const { coreTargets: n, threshold: g } = getBuilding(id);
  if (id === START_BUILDING) {
    if (k >= n) return 1200;
    if (k >= g && spread) return 1000 + 4 * (k - g);
    return 4 * k;
  }
  const t = rewardTarget(id);
  if (k >= n) return Math.floor((12 * t) / 10);
  if (k >= g && spread) return t + Math.floor((t * (k - g)) / (10 * (n - g)));
  return Math.floor((8 * t * k) / (10 * n));
}
