import raw from "./data/catalog.json";
import type { BuildingDefinition, District } from "./types";

export const CATALOG_EDITION = raw.edition;
export const districts: District[] = raw.districts;
export const buildings = raw.buildings as unknown as BuildingDefinition[];

const byId = new Map(buildings.map((b) => [b.id, b]));
const childrenOf = new Map<string, BuildingDefinition[]>();
for (const b of buildings) if (b.parentId) childrenOf.set(b.parentId, [...(childrenOf.get(b.parentId) ?? []), b]);

export const START_BUILDING = "skelet";
/** De gratis Academie staat vast op het plein en hoort niet bij de catalogus. */
export const ACADEMY_ID = "academie";

export function getBuilding(id: string): BuildingDefinition {
  const b = byId.get(id);
  if (!b) throw new Error(`Onbekend gebouw: ${id}`);
  return b;
}
export const hasBuilding = (id: string) => byId.has(id);
export const childBuildings = (id: string) => childrenOf.get(id) ?? [];
export const districtTitle = (id: string) => districts.find((d) => d.id === id)?.title ?? id;

/** Van de start tot en met het gebouw zelf. */
export function ancestry(id: string): string[] {
  const path: string[] = [];
  const seen = new Set<string>();
  for (let cur: string | null = id; cur; cur = getBuilding(cur).parentId) {
    if (seen.has(cur)) throw new Error(`Cyclus in de catalogus bij ${cur}`);
    seen.add(cur);
    path.unshift(cur);
  }
  return path;
}

/** Gebouwen die nog gekocht moeten worden voordat `id` koopbaar is, plus `id` zelf. */
export const missingChain = (id: string, owned: Record<string, unknown>) => ancestry(id).filter((b) => !owned[b]);

/** Controleert de hele catalogus; leeg = in orde. */
export function validateCatalog(list: BuildingDefinition[] = buildings): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const map = new Map(list.map((b) => [b.id, b]));
  const districtIds = new Set(districts.map((d) => d.id));
  for (const b of list) {
    if (ids.has(b.id)) errors.push(`dubbel id ${b.id}`);
    ids.add(b.id);
    if (!districtIds.has(b.districtId)) errors.push(`${b.id}: onbekende wijk ${b.districtId}`);
    if (b.regions.length !== 6 || b.regions.some((r) => !r.title)) errors.push(`${b.id}: geen zes gebieden`);
    if (b.modes[0] === b.modes[1]) errors.push(`${b.id}: twee dezelfde spelvormen`);
    if (b.modes.some((m) => !/^(0[1-9]|1[0-8])$/.test(m))) errors.push(`${b.id}: ongeldige spelvorm`);
    const percent = b.districtId === "anatomie" ? 95 : 90;
    if (b.threshold !== Math.ceil((b.coreTargets * percent) / 100)) errors.push(`${b.id}: grens ${b.threshold} klopt niet`);
    if (!b.exampleTask) errors.push(`${b.id}: geen geïntegreerde opdracht`);
    if (b.parentId) {
      const parent = map.get(b.parentId);
      if (!parent) errors.push(`${b.id}: ouder ${b.parentId} bestaat niet`);
      else if (parent.rank >= b.rank) errors.push(`${b.id}: rang is niet hoger dan die van de ouder`);
    }
    const seen = new Set<string>();
    for (let cur: BuildingDefinition | undefined = b; cur; cur = cur.parentId ? map.get(cur.parentId) : undefined) {
      if (seen.has(cur.id)) { errors.push(`${b.id}: cyclus`); break; }
      seen.add(cur.id);
      if (!cur.parentId && cur.id !== START_BUILDING) errors.push(`${b.id}: onbereikbaar vanaf de start`);
    }
  }
  const free = list.filter((b) => b.rank === 0);
  if (free.length !== 1 || free[0].id !== START_BUILDING) errors.push("er hoort precies één gratis startmuseum te zijn");
  return errors;
}
