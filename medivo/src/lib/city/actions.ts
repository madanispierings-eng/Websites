import { getBuilding, missingChain } from "./catalog";
import { isPlayable, type ContentIndex } from "./content";
import { DECORATION_PRICE, phasePrice, priceOf } from "./economy";
import { decorationProblem, placementProblem, tileAt, type Tile } from "./map";
import { emptyReward, newBuilding } from "./save";
import { book, type Ctx } from "./sessions";
import type { DecorationKind, OwnedBuilding, Result, Save } from "./types";

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

export interface BuyStatus {
  state: "gebouwd" | "koopbaar" | "sparen" | "route" | "inhoud";
  price: number;
  missingCoins: number;
  /** Kortste ontbrekende route, inclusief dit gebouw. */
  chain: string[];
  chainPrice: number;
}

export function buyStatus(save: Save, c: ContentIndex, buildingId: string): BuyStatus {
  const price = priceOf(buildingId);
  const chain = missingChain(buildingId, save.buildings);
  const base = { price, missingCoins: Math.max(0, price - save.balance), chain, chainPrice: chain.reduce((n, id) => n + priceOf(id), 0) };
  if (save.buildings[buildingId]) return { ...base, state: "gebouwd" };
  if (!isPlayable(c, buildingId)) return { ...base, state: "inhoud" };
  if (chain.length > 1) return { ...base, state: "route" };
  return { ...base, state: base.missingCoins ? "sparen" : "koopbaar" };
}

/** Kopen en plaatsen in één stap. Bij elke fout blijft de save ongewijzigd. */
export function buyBuilding(save: Save, ctx: Ctx, input: { buildingId: string; districtId: string; tile: Tile; rotation?: OwnedBuilding["rotation"] }): Result {
  const { buildingId, districtId, tile } = input;
  const def = getBuilding(buildingId);
  if (save.buildings[buildingId]) return fail(`${def.title} staat al in je stad.`);
  if (!isPlayable(ctx.content, buildingId)) return fail(`De inhoud van ${def.title} is nog niet klaar.`);
  if (def.parentId && !save.buildings[def.parentId]) return fail(`Bouw eerst ${getBuilding(def.parentId).title}.`);
  const problem = placementProblem(save, districtId, tile);
  if (problem) return fail(problem);
  const price = priceOf(buildingId);
  if (save.balance < price) return fail(`Je hebt nog ${price - save.balance} munten nodig.`);
  const first = Object.keys(save.buildings).length === 1;
  const paid = book(save, { eventKey: `koop:${buildingId}`, delta: -price, reason: `${def.title} gebouwd`, sessionId: null, buildingId, createdAt: ctx.now });
  return { ok: true, value: {
    ...paid,
    buildings: { ...paid.buildings, [buildingId]: { ...newBuilding(buildingId, districtId, { col: tile.col, row: tile.row }, ctx.now), rotation: input.rotation ?? 0 } },
    rewards: { ...paid.rewards, [buildingId]: paid.rewards[buildingId] ?? emptyReward(buildingId) },
    districts: paid.districts.includes(districtId) ? paid.districts : [...paid.districts, districtId],
    freeTreeAvailable: paid.freeTreeAvailable || first,
    goalBuildingId: paid.goalBuildingId === buildingId ? null : paid.goalBuildingId,
  } };
}

/** Verplaatsen en draaien is gratis en raakt kennis, geschiedenis en uiterlijk niet. */
export function moveBuilding(save: Save, input: { buildingId: string; districtId: string; tile: Tile; rotation?: OwnedBuilding["rotation"] }): Result {
  const owned = save.buildings[input.buildingId];
  if (!owned) return fail("Dit gebouw staat niet in je stad.");
  const problem = placementProblem(save, input.districtId, input.tile, input.buildingId);
  if (problem) return fail(problem);
  return { ok: true, value: {
    ...save,
    buildings: { ...save.buildings, [input.buildingId]: { ...owned, districtId: input.districtId, tile: { col: input.tile.col, row: input.tile.row }, rotation: input.rotation ?? owned.rotation } },
    districts: save.districts.includes(input.districtId) ? save.districts : [...save.districts, input.districtId],
  } };
}

export interface UpgradeStatus { nextPhase: 2 | 3 | 4 | 5 | null; price: number; needsLevel: number; levelOk: boolean; missingCoins: number; goalShortfall: number }
export function upgradeStatus(save: Save, buildingId: string): UpgradeStatus {
  const owned = save.buildings[buildingId];
  if (!owned || owned.purchasedPhase >= 5) return { nextPhase: null, price: 0, needsLevel: 0, levelOk: false, missingCoins: 0, goalShortfall: 0 };
  const nextPhase = (owned.purchasedPhase + 1) as 2 | 3 | 4 | 5;
  const price = phasePrice(buildingId, nextPhase);
  const goal = save.goalBuildingId ? priceOf(save.goalBuildingId) : 0;
  return { nextPhase, price, needsLevel: nextPhase, levelOk: owned.knowledgeLevel >= nextPhase, missingCoins: Math.max(0, price - save.balance), goalShortfall: Math.max(0, goal - (save.balance - price)) };
}

export function upgradeBuilding(save: Save, ctx: Ctx, buildingId: string, expectedPhase: number): Result {
  const owned = save.buildings[buildingId];
  if (!owned) return fail("Dit gebouw staat niet in je stad.");
  // Dubbele tik: de gevraagde fase is al gekocht.
  if (owned.purchasedPhase >= expectedPhase) return { ok: true, value: save };
  const st = upgradeStatus(save, buildingId);
  if (!st.nextPhase || st.nextPhase !== expectedPhase) return fail("Deze verbouwing is nu niet mogelijk.");
  if (!st.levelOk) return fail(`Hiervoor heb je kennisniveau ${st.needsLevel} nodig.`);
  if (st.missingCoins) return fail(`Je hebt nog ${st.missingCoins} munten nodig.`);
  const paid = book(save, { eventKey: `verbouw:${buildingId}:${st.nextPhase}`, delta: -st.price, reason: `${getBuilding(buildingId).title}: bouwfase ${st.nextPhase}`, sessionId: null, buildingId, createdAt: ctx.now });
  return { ok: true, value: { ...paid, buildings: { ...paid.buildings, [buildingId]: { ...owned, purchasedPhase: st.nextPhase, activePhase: st.nextPhase } } } };
}

/** Eerder gekochte fases en stijlen gratis afwisselen; de drie stijlen horen bij fase 5. */
export function setAppearance(save: Save, buildingId: string, look: { phase?: OwnedBuilding["activePhase"]; style?: OwnedBuilding["activeStyle"] }): Result {
  const owned = save.buildings[buildingId];
  if (!owned) return fail("Dit gebouw staat niet in je stad.");
  if (look.phase && look.phase > owned.purchasedPhase) return fail("Deze bouwfase heb je nog niet gekocht.");
  if (look.style && look.style !== "klassiek" && owned.purchasedPhase < 5) return fail("Stijlen kies je vanaf bouwfase 5.");
  return { ok: true, value: { ...save, buildings: { ...save.buildings, [buildingId]: { ...owned, activePhase: look.phase ?? owned.activePhase, activeStyle: look.style ?? owned.activeStyle } } } };
}

export function placeDecoration(save: Save, ctx: Ctx, input: { kind: DecorationKind; districtId: string; tile: Tile }): Result {
  const problem = decorationProblem(save, input.districtId, input.tile);
  if (problem) return fail(problem);
  if (!save.districts.includes(input.districtId)) return fail("Deze wijk is nog niet geopend.");
  const free = input.kind === "boom" && save.freeTreeAvailable;
  const price = free ? 0 : DECORATION_PRICE[input.kind];
  if (save.balance < price) return fail(`Je hebt nog ${price - save.balance} munten nodig.`);
  const id = ctx.id();
  const paid = book(save, { eventKey: `versiering:${id}`, delta: -price, reason: "Versiering geplaatst", sessionId: null, buildingId: null, createdAt: ctx.now });
  return { ok: true, value: { ...paid, freeTreeAvailable: free ? false : paid.freeTreeAvailable, decorations: [...paid.decorations, { id, kind: input.kind, districtId: input.districtId, tile: { col: input.tile.col, row: input.tile.row } }] } };
}

export function moveDecoration(save: Save, id: string, districtId: string, tile: Tile): Result {
  const d = save.decorations.find((x) => x.id === id);
  if (!d) return fail("Deze versiering bestaat niet meer.");
  const problem = decorationProblem({ ...save, decorations: save.decorations.filter((x) => x.id !== id) }, districtId, tile);
  if (problem) return fail(problem);
  return { ok: true, value: { ...save, decorations: save.decorations.map((x) => (x.id === id ? { ...x, districtId, tile: { col: tile.col, row: tile.row } } : x)) } };
}

/** Eigen paden zijn gratis; nog een keer tikken haalt een pad weg. */
export function togglePath(save: Save, districtId: string, tile: Tile): Result {
  const key = `${districtId}:${tile.col}:${tile.row}`;
  if (save.paths.includes(key)) return { ok: true, value: { ...save, paths: save.paths.filter((p) => p !== key) } };
  const problem = decorationProblem(save, districtId, tile);
  if (problem) return fail(problem);
  if (tileAt(districtId, tile) === null) return fail("Buiten de kaart.");
  return { ok: true, value: { ...save, paths: [...save.paths, key] } };
}

export function setGoal(save: Save, buildingId: string | null): Result {
  if (buildingId && save.buildings[buildingId]) return fail("Dit gebouw heb je al.");
  return { ok: true, value: { ...save, goalBuildingId: buildingId } };
}
