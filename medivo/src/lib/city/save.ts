import { z } from "zod";
import { districts, hasBuilding, START_BUILDING } from "./catalog";
import { layoutOf } from "./map";
import { REVIEW_DAYS } from "./review";
import type { ContentMode, ModeId, OwnedBuilding, Result, RewardState, Save } from "./types";

/** Langste klok van een Oefenmix. */
export const MAX_CLOCK_MINUTES = 180;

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
const building = z.string().refine(hasBuilding, "onbekend gebouw");
const date = z.string().refine((d) => !Number.isNaN(Date.parse(d)), "geen datum");
const count = z.number().int().nonnegative();
const texts = z.array(z.string());
const phase = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
const level = z.union([phase, z.literal(6)]);

const response = z.record(z.string(), z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("choice"), optionId: z.string() }),
  z.object({ kind: z.literal("multi"), optionIds: texts }),
  z.object({ kind: z.literal("hotspot"), regionId: z.string() }),
  z.object({ kind: z.literal("text"), text: z.string() }),
  z.object({ kind: z.literal("number"), raw: z.string(), unit: z.string() }),
  z.object({ kind: z.literal("order"), order: texts }),
  z.object({ kind: z.literal("classify"), bins: z.record(z.string(), z.string()) }),
  z.object({ kind: z.literal("graph"), edges: z.array(z.tuple([z.string(), z.string()])) }),
  z.object({ kind: z.literal("predict"), values: z.record(z.string(), z.enum(["up", "down", "same"])) }),
  z.object({ kind: z.literal("curve"), from: z.number(), to: z.number() }),
]));
const side = z.enum(["L", "R"]).nullable();
const session = z.object({
  id: z.string(), type: z.enum(["oefenen", "fouten", "herhalen", "mix", "proeve", "praktijk"]),
  feedback: z.literal("achteraf").optional(), clock: z.object({ minutes: z.number().int().min(1).max(MAX_CLOCK_MINUTES), leftMs: count }).refine((c) => c.leftMs <= c.minutes * 60_000, "klok klopt niet").optional(),
  buildingIds: z.array(building).min(1), edition: z.record(z.string(), z.string()),
  filter: z.object({ buildingIds: z.array(building), scopes: texts, side, onlyNew: z.boolean().optional(), modeId: z.custom<ModeId>((m) => typeof m === "string" && /^(0[1-9]|1[0-8])$/.test(m)).optional(), targetIds: texts.optional() }),
  seed: z.number(),
  slots: z.array(z.object({ slotId: z.string(), buildingId: building, questionId: z.string(), questionVersion: z.number(), targetId: z.string(), optionOrder: z.record(z.string(), texts), isCorrection: z.boolean(), corrects: z.string().optional() })),
  attempts: z.record(z.string(), z.object({ slotId: z.string(), response, verdict: z.enum(["zelfstandig", "met-hulp", "fout", "onbeoordeelbaar"]), assisted: z.boolean(), skipped: z.boolean(), at: date })),
  partial: z.object({ slotId: z.string(), response, lockedSteps: texts, assisted: z.boolean() }).nullable(),
  cursor: count, status: z.enum(["actief", "gepauzeerd", "ingeleverd", "geannuleerd"]), startedAt: date, savedAt: date,
  result: z.object({
    correct: count, total: count, unanswered: count.optional(), recovered: count, stillWrong: count, assisted: count, coins: count, perfectExam: z.boolean(),
    payouts: z.array(z.object({ buildingId: building, newTargets: texts, repeatTargets: texts, knowledgeCoins: count, repeatCoins: count, topUp: count, routeAchieved: z.boolean(), levelBefore: level, levelAfter: level })),
  }).nullable(),
}).refine((s) => s.status !== "ingeleverd" || s.result, "uitslag ontbreekt")
  .refine((s) => (s.feedback ? s.type === "mix" && !s.partial?.assisted && s.slots.every((x) => !x.isCorrection) : !s.clock), "oefenmix klopt niet");
const keyed = <T,>(map: Record<string, T>, id: (x: T) => string) => Object.entries(map).every(([key, x]) => id(x) === key);
const medal = z.enum(["brons", "zilver", "goud"]);

/** Elk veld dat het spel gebruikt. Een beschadigde save wordt geweigerd voordat hij de oude stad vervangt. */
const saveSchema: z.ZodType<Save> = z.object({
  schema: z.literal(1), mode: z.enum(["published", "preview"]), revision: count, playerId: z.string().min(1).max(80),
  cityName: z.string().max(60), createdAt: date, updatedAt: date, balance: count,
  buildings: z.record(building, z.object({
    buildingId: building, districtId: district, tile, rotation: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    knowledgeLevel: level, levelReachedAt: z.partialRecord(z.enum(["1", "2", "3", "4", "5", "6"]), date),
    purchasedPhase: phase, activePhase: phase, activeStyle: z.enum(["klassiek", "modern", "tuin"]), boughtAt: date,
  }).refine((b) => b.activePhase <= b.purchasedPhase, "bouwfase niet gekocht")),
  districts: z.array(district).min(1),
  decorations: z.array(z.object({ id: z.string(), kind: z.enum(["boom", "bank", "lantaarn", "fontein", "plein", "brug", "bloemen"]), districtId: district, tile })),
  paths: texts, freeTreeAvailable: z.boolean(),
  progress: z.record(z.string(), z.object({
    targetId: z.string(), buildingId: building, firstIndependentSuccessAt: date.nullable(), attempts: count, independentCorrect: count, wrongCount: count, assisted: count.optional(),
    lastCorrect: z.boolean().nullable(), lastAt: date.nullable(), open: z.boolean(), reviewStep: count.max(REVIEW_DAYS.length - 1), nextReviewAt: date.nullable(), lastQuestionId: z.string().nullable(),
  })),
  rewards: z.record(building, z.object({
    buildingId: building, paidKnowledgeEntitlement: count, routeAchievedAt: date.nullable(), routeVia: z.enum(["verspreid", "proeve"]).nullable(), perfectExamAt: date.nullable(),
    bestExam: z.object({ correct: count, total: count, at: date }).nullable(), spacedReviewPassedAt: date.nullable(),
  })),
  firstPurchaseTopUpUsed: z.boolean(), goalBuildingId: building.nullable(), sessions: z.record(z.string(), session), activeSessionId: z.string().nullable(),
  ledger: z.array(z.object({ id: count, eventKey: z.string(), delta: z.number().int(), balance: count, reason: z.string(), sessionId: z.string().nullable(), buildingId: building.nullable(), createdAt: date })),
  routes: z.record(z.string(), z.object({ routeId: z.string(), medal, bestScore: count, total: count, boardStyle: z.enum(["standaard", "zilver", "goud"]), playedVariants: texts.optional(), completedAt: date })),
  routeRuns: z.record(z.string(), z.object({
    routeId: z.string(), version: z.number(), variantId: z.string(), guided: z.boolean(), nodeId: z.string(), visited: texts, revealedFacts: texts,
    firstChoices: z.record(z.string(), z.object({ response, independent: z.boolean() })), assistedObjectives: texts, recoveredObjectives: texts, remediationAttempts: z.record(z.string(), count),
    log: z.array(z.object({ nodeId: z.string(), choice: z.string(), correct: z.boolean() })), partial: z.object({ response, lockedSteps: texts, assisted: z.boolean().optional() }).nullable(),
    free: z.boolean().optional(), startedAt: date, finishedAt: date.nullable(),
  })),
  settings: z.object({
    language: z.enum(["nl", "la", "beide"]), reducedMotion: z.boolean(), quiet: z.boolean(), music: z.boolean(), textOnly: z.boolean(), lastDistrict: district,
    lastFilter: z.record(z.string(), texts), introSeen: z.boolean(),
  }),
}).refine((s) => s.activeSessionId === null || ["actief", "gepauzeerd"].includes(s.sessions[s.activeSessionId]?.status), "actieve ronde ontbreekt")
  .refine((s) => keyed(s.buildings, (x) => x.buildingId) && keyed(s.rewards, (x) => x.buildingId) && keyed(s.progress, (x) => x.targetId) && keyed(s.sessions, (x) => x.id)
    && keyed(s.routes, (x) => x.routeId) && keyed(s.routeRuns, (x) => x.routeId), "sleutel klopt niet");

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
  const save = parsed.data;
  if (save.mode !== mode) return { ok: false, error: "Deze stad hoort bij een andere omgeving (testinhoud of publiek)." };
  if (!save.buildings[START_BUILDING]) return { ok: false, error: "Het Skeletmuseum ontbreekt in dit bestand." };
  if (save.ledger.reduce((n, e) => n + e.delta, 0) !== save.balance) return { ok: false, error: "Het saldo klopt niet met de boekingen." };
  return { ok: true, value: save };
}
