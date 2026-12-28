import { z } from "zod";
import { districts, hasBuilding, START_BUILDING } from "./catalog";
import { layoutOf } from "./map";
import type { ContentMode, OwnedBuilding, Result, RewardState, Save } from "./types";

export const emptyReward = (buildingId: string): RewardState => ({
  buildingId, paidKnowledgeEntitlement: 0, routeAchievedAt: null, routeVia: null, perfectExamAt: null, bestExam: null, spacedReviewPassedAt: null,
});

export const newBuilding = (buildingId: string, districtId: string, tile: OwnedBuilding["tile"], now: string): OwnedBuilding => ({
  buildingId, districtId, tile, rotation: 0, knowledgeLevel: 1, levelReachedAt: { 1: now },
  purchasedPhase: 1, activePhase: 1, activeStyle: "klassiek", boughtAt: now,
});

export function newSave(mode: ContentMode, playerId: string, now: string): Save {
  return {
    schema: 1, mode, revision: 0, playerId, cityName: "Mijn universiteitsstad", createdAt: now, updatedAt: now, balance: 0,
    buildings: { [START_BUILDING]: newBuilding(START_BUILDING, "anatomie", layoutOf("anatomie").museum!, now) },
    districts: ["anatomie"], decorations: [], paths: [], freeTreeAvailable: false, progress: {}, rewards: { [START_BUILDING]: emptyReward(START_BUILDING) },
    firstPurchaseTopUpUsed: false, goalBuildingId: null, sessions: {}, activeSessionId: null, ledger: [], routes: {}, routeRuns: {},
    settings: { language: "beide", reducedMotion: false, quiet: false, music: false, textOnly: false, lastDistrict: "anatomie", lastFilter: {}, introSeen: false },
  };
}

const tile = z.object({ col: z.number().int().min(0).max(23), row: z.number().int().min(0).max(23) });
const district = z.string().refine((d) => districts.some((x) => x.id === d), "onbekende wijk");
const saveSchema = z.object({
  schema: z.literal(1), mode: z.enum(["published", "preview"]), revision: z.number().int().nonnegative(), playerId: z.string().min(1).max(80),
  cityName: z.string().max(60), createdAt: z.string(), updatedAt: z.string(), balance: z.number().int().nonnegative(),
  buildings: z.record(z.string().refine(hasBuilding, "onbekend gebouw"), z.looseObject({
    buildingId: z.string(), districtId: district, tile, rotation: z.number().int().min(0).max(3),
    knowledgeLevel: z.number().int().min(1).max(6), purchasedPhase: z.number().int().min(1).max(5), activePhase: z.number().int().min(1).max(5),
  })),
  districts: z.array(district).min(1), decorations: z.array(z.looseObject({ id: z.string(), kind: z.string(), districtId: district, tile })), paths: z.array(z.string()),
  freeTreeAvailable: z.boolean(), progress: z.record(z.string(), z.looseObject({ targetId: z.string(), buildingId: z.string() })),
  rewards: z.record(z.string(), z.looseObject({ paidKnowledgeEntitlement: z.number().int().nonnegative() })), firstPurchaseTopUpUsed: z.boolean(),
  goalBuildingId: z.string().nullable(), sessions: z.record(z.string(), z.looseObject({ id: z.string(), slots: z.array(z.looseObject({ slotId: z.string() })) })),
  activeSessionId: z.string().nullable(), ledger: z.array(z.looseObject({ eventKey: z.string(), delta: z.number().int(), balance: z.number().int() })),
  routes: z.record(z.string(), z.looseObject({ routeId: z.string(), medal: z.enum(["brons", "zilver", "goud"]) })),
  routeRuns: z.record(z.string(), z.looseObject({ routeId: z.string(), nodeId: z.string() })),
  settings: z.looseObject({ language: z.enum(["nl", "la", "beide"]), lastDistrict: district }),
});

const FORMAT = "mijnmedivo-city";
export const exportSave = (save: Save) => JSON.stringify({ format: FORMAT, version: save.schema, save }, null, 1);

/** Leest een export terug. Een save uit de testinhoud past nooit op een publieke stad. */
export function importSave(text: string, mode: ContentMode): Result {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: "Dit is geen geldig exportbestand." }; }
  const envelope = z.object({ format: z.literal(FORMAT), version: z.number(), save: z.unknown() }).safeParse(raw);
  if (!envelope.success) return { ok: false, error: "Dit bestand komt niet uit MijnMedivo City." };
  if (envelope.data.version !== 1) return { ok: false, error: `Versie ${envelope.data.version} wordt niet ondersteund.` };
  const parsed = saveSchema.safeParse(envelope.data.save);
  if (!parsed.success) return { ok: false, error: "De stadsgegevens in dit bestand zijn beschadigd." };
  const save = envelope.data.save as Save;
  if (save.mode !== mode) return { ok: false, error: "Deze stad hoort bij een andere omgeving (testinhoud of publiek)." };
  if (!save.buildings[START_BUILDING]) return { ok: false, error: "Het Skeletmuseum ontbreekt in dit bestand." };
  if (save.ledger.reduce((n, e) => n + e.delta, 0) !== save.balance) return { ok: false, error: "Het saldo klopt niet met de boekingen." };
  return { ok: true, value: save };
}
