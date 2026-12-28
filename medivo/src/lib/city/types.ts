/**
 * MijnMedivo City: het gedeelde contract tussen spelregels, inhoud en scherm.
 * Alles in src/lib/city is puur (geen DOM, geen React); schermen passen nooit zelf een saldo aan.
 */

export type Side = "L" | "R" | null;
export type ReviewStatus = "draft" | "reviewed" | "published";
export type Language = "nl" | "la" | "beide";
/** published = publieke spelers (alleen gepubliceerde inhoud); preview = "Testinhoud", met een eigen save. */
export type ContentMode = "published" | "preview";

export type ModeId =
  | "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09"
  | "10" | "11" | "12" | "13" | "14" | "15" | "16" | "17" | "18";

export interface District {
  id: string;
  title: string;
}

export interface BuildingDefinition {
  id: string;
  districtId: string;
  title: string;
  parentId: string | null;
  rank: number;
  /** Zes oefengebieden, in de volgorde van bijlage A. id = `${buildingId}.${1..6}`. */
  regions: { id: string; title: string }[];
  /** Eerste en tweede verplichte spelvorm (bijlage B). */
  modes: [ModeId, ModeId];
  /** Ontwerpomvang van de volledige editie en de grens voor de kennisroute (bijlage B). */
  coreTargets: number;
  threshold: number;
  exampleTask: string;
}

export interface LearningTarget {
  id: string;
  buildingId: string;
  /** Precies één primair gebied: `${buildingId}.${1..6}`. */
  regionId: string;
  /** Subonderdeel binnen het gebied, voor filters (bijv. "voet.wortel"). */
  part: string;
  partTitle: string;
  tags: string[];
  side: Side;
  nameNl: string;
  nameLa: string;
  /** Goedgerekende schrijfwijzen zonder zijde. */
  aliases: string[];
  core: boolean;
  sourceIds: string[];
  reviewStatus: ReviewStatus;
}

export interface Source {
  id: string;
  title: string;
  url?: string;
  edition?: string;
  license?: string;
}

/** Vlak op een beeld; coördinaten genormaliseerd 0..1 zodat zoomen niets verschuift. */
export interface MediaRegion {
  /** targetId of een vrij structuur-id. Komt nooit als label in de DOM. */
  id: string;
  /** Eén of meer buitencontouren: [[x,y],...]. */
  polygons: [number, number][][];
  /** Zichtbaar oppervlak als fractie van het beeld. */
  area: number;
}

export interface Media {
  id: string;
  /** Pad onder /public. De bestandsnaam verraadt geen antwoord. */
  src: string;
  width: number;
  height: number;
  title: string;
  view: string;
  /** Uitleg over de zijde, bijv. "Vooraanzicht: rechts van de persoon staat links in beeld". */
  orientation: string;
  altText: string;
  source: string;
  license: string;
  attribution: string;
  reviewedAt: string | null;
  regions: MediaRegion[];
}

// ---------------------------------------------------------------------------
// Opdrachten: één beoordelingscontract voor alle spelvormen
// ---------------------------------------------------------------------------

export interface Option {
  id: string;
  label: string;
  /** Toelichting die pas na kiezen/afronden zichtbaar wordt. */
  detail?: string;
}

interface StepBase {
  id: string;
  /** Instructie voor deze handeling. */
  prompt: string;
  /** Kritieke controle: gemist betekent geen zilver/goud in een route. */
  critical?: boolean;
  /** Feedback bij een fout, per foutsleutel (optie-id, structuur-id) of "*" als algemene uitleg. */
  errors?: Record<string, string>;
  /** Informatie die pas zichtbaar wordt nadat deze stap is vastgelegd. */
  reveal?: string;
}

export interface ChoiceStep extends StepBase { kind: "choice"; options: Option[]; accepted: string[] }
/** Multiselect: alleen een volledig correcte set telt. `accepted` bevat alle gelijkwaardige sets. */
export interface MultiStep extends StepBase { kind: "multi"; options: Option[]; accepted: string[][]; min?: number; max?: number }
/** Aanwijzen op beeld. `highlight` markeert vlakken vooraf; `accepted` zijn regio-ids. */
export interface HotspotStep extends StepBase { kind: "hotspot"; mediaId: string; accepted: string[]; highlight?: string[] }
export interface TextStep extends StepBase { kind: "text"; accepted: string[]; placeholder?: string }
export interface NumberStep extends StepBase {
  kind: "number"; value: number; tolerance: number; unit: string;
  /** Andere toegestane eenheden: ingevoerde waarde × factor = waarde in `unit`. */
  altUnits?: { unit: string; factor: number }[];
  rounding: string;
}
/** Volgorde met een partiële orde: alleen de genoemde paren zijn verplicht. */
export interface OrderStep extends StepBase { kind: "order"; items: Option[]; before: [string, string][]; required: string[] }
export interface ClassifyStep extends StepBase { kind: "classify"; items: Option[]; bins: Option[]; accepted: Record<string, string[]> }
/** Verbindingen leggen. Elke set in `accepted` is een volledige geldige oplossing. */
export interface GraphStep extends StepBase { kind: "graph"; nodes: (Option & { column?: number })[]; accepted: [string, string][][]; directed: boolean }
/** Voorspellen vóór de onthulling. */
export interface PredictStep extends StepBase { kind: "predict"; variables: Option[]; accepted: Record<string, ("up" | "down" | "same")[]> }
/** Punt of periode op een curve, in fysieke eenheden. */
export interface CurveStep extends StepBase { kind: "curve"; figureId: string; mode: "point" | "range"; target: [number, number]; tolerance: number }

export type TaskStep =
  | ChoiceStep | MultiStep | HotspotStep | TextStep | NumberStep | OrderStep | ClassifyStep | GraphStep | PredictStep | CurveStep;
export type StepKind = TaskStep["kind"];

/** Grafiek met fysieke eenheden op de assen; series zijn vooraf doorgerekende punten. */
export interface Figure {
  id: string;
  title: string;
  x: { label: string; unit: string; min: number; max: number; ticks: number[] };
  y: { label: string; unit: string; min: number; max: number; ticks: number[] };
  series: { id: string; label: string; points: [number, number][]; /** Pas zichtbaar na vastleggen van deze stap. */ after?: string; dashed?: boolean }[];
}

export interface DataTable {
  title: string;
  columns: string[];
  rows: { id: string; cells: string[] }[];
  note?: string;
}

export interface Question {
  id: string;
  version: number;
  buildingId: string;
  /** Primair doel: alleen dit begrip kan een kennisvinkje krijgen. */
  targetId: string;
  modeId: ModeId;
  stem: string;
  /** Beeld bij de opgave; `highlight` = gemarkeerde vlakken. */
  mediaId?: string;
  highlight?: string[];
  figures?: Figure[];
  table?: DataTable;
  /** Achtergrond (dossier, casus, constante grootheden). */
  context?: string;
  steps: TaskStep[];
  hint?: string;
  explanation: string;
  difficulty: 1 | 2 | 3;
  /** Mag deze variant in de grote proeve? Alleen als hij het doel eenduidig onderscheidt. */
  examReady: boolean;
  /** Alleen tekst: gelijkwaardige opgave voor wie het beeld niet kan gebruiken. */
  textOnly: boolean;
  /** Eerlijke beperking, bijv. "Nog geen gecontroleerd beeld beschikbaar". */
  limitation?: string;
  sourceIds: string[];
  reviewStatus: ReviewStatus;
}

export type StepResponse =
  | { kind: "choice"; optionId: string }
  | { kind: "multi"; optionIds: string[] }
  | { kind: "hotspot"; regionId: string }
  | { kind: "text"; text: string }
  | { kind: "number"; raw: string; unit: string }
  | { kind: "order"; order: string[] }
  | { kind: "classify"; bins: Record<string, string> }
  | { kind: "graph"; edges: [string, string][] }
  | { kind: "predict"; values: Record<string, "up" | "down" | "same"> }
  | { kind: "curve"; from: number; to: number };

export type TaskResponse = Record<string, StepResponse>;

export interface CheckResult { stepId: string; passed: boolean; critical: boolean; feedback: string | null }
export type Verdict = "zelfstandig" | "met-hulp" | "fout" | "onbeoordeelbaar";
export interface Evaluation { verdict: Verdict; checks: CheckResult[]; firstError: CheckResult | null }

export interface ContentPack {
  buildingId: string;
  edition: string;
  targets: LearningTarget[];
  questions: Question[];
  media: Media[];
  sources: Source[];
}

// ---------------------------------------------------------------------------
// Spelstand
// ---------------------------------------------------------------------------

export type RoundType = "oefenen" | "fouten" | "herhalen" | "mix" | "proeve" | "praktijk";

export interface RoundFilter {
  buildingIds: string[];
  /** Leeg = alles. Gebieds-ids, `part:<buildingId>:<part>` of `tag:<tag>`. */
  scopes: string[];
  side: Side;
  /** Alleen nog niet gekende begrippen. */
  onlyNew?: boolean;
  modeId?: ModeId;
  targetIds?: string[];
}

export interface Slot {
  slotId: string;
  buildingId: string;
  questionId: string;
  questionVersion: number;
  targetId: string;
  /** Vastgelegde volgorde van opties per stap, zodat verversen niets verandert. */
  optionOrder: Record<string, string[]>;
  isCorrection: boolean;
  /** Bij een correctie: de slot die hersteld wordt. */
  corrects?: string;
}

export interface Attempt {
  slotId: string;
  response: TaskResponse;
  verdict: Verdict;
  assisted: boolean;
  skipped: boolean;
  at: string;
}

export interface Session {
  id: string;
  type: RoundType;
  /** Oefenmix: geen oordeel, hulp of herkansing tot de hele ronde is ingeleverd. */
  feedback?: "achteraf";
  /** Optionele klok van een Oefenmix. Hij loopt alleen terwijl er een vraag op het scherm staat. */
  clock?: { minutes: number; leftMs: number };
  buildingIds: string[];
  edition: Record<string, string>;
  filter: RoundFilter;
  seed: number;
  slots: Slot[];
  /** Per slot; bij een proeve mag een antwoord tot inlevering niet terugkijken. */
  attempts: Record<string, Attempt>;
  /** Tussenstand van de huidige opdracht, zodat herladen midden in een handeling niets kost. */
  partial: { slotId: string; response: TaskResponse; lockedSteps: string[]; assisted: boolean } | null;
  cursor: number;
  status: "actief" | "gepauzeerd" | "ingeleverd" | "geannuleerd";
  startedAt: string;
  savedAt: string;
  result: SessionResult | null;
}

export interface BuildingPayout {
  buildingId: string;
  newTargets: string[];
  repeatTargets: string[];
  knowledgeCoins: number;
  repeatCoins: number;
  topUp: number;
  routeAchieved: boolean;
  levelBefore: number;
  levelAfter: number;
}

export interface SessionResult {
  /** Eerste poging, zelfstandig. */
  correct: number;
  total: number;
  /** Alleen bij een Oefenmix: niet beantwoord, wel meegeteld in `total`. */
  unanswered?: number;
  recovered: number;
  stillWrong: number;
  assisted: number;
  coins: number;
  payouts: BuildingPayout[];
  perfectExam: boolean;
}

export interface OwnedBuilding {
  buildingId: string;
  districtId: string;
  /** Noordhoek van de 3×3-kavel, in tegels binnen de wijk. */
  tile: { col: number; row: number };
  rotation: 0 | 1 | 2 | 3;
  knowledgeLevel: 1 | 2 | 3 | 4 | 5 | 6;
  levelReachedAt: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, string>>;
  purchasedPhase: 1 | 2 | 3 | 4 | 5;
  activePhase: 1 | 2 | 3 | 4 | 5;
  activeStyle: "klassiek" | "modern" | "tuin";
  boughtAt: string;
}

export interface TargetProgress {
  targetId: string;
  buildingId: string;
  firstIndependentSuccessAt: string | null;
  attempts: number;
  independentCorrect: number;
  wrongCount: number;
  /** Pogingen waarbij een aanwijzing is gebruikt; ontbreekt in oudere saves. */
  assisted?: number;
  lastCorrect: boolean | null;
  lastAt: string | null;
  /** Staat in de foutenlijst tot een onafhankelijke goede variant. */
  open: boolean;
  reviewStep: number;
  nextReviewAt: string | null;
  lastQuestionId: string | null;
}

export interface RewardState {
  buildingId: string;
  paidKnowledgeEntitlement: number;
  routeAchievedAt: string | null;
  routeVia: "verspreid" | "proeve" | null;
  perfectExamAt: string | null;
  bestExam: { correct: number; total: number; at: string } | null;
  spacedReviewPassedAt: string | null;
}

export interface LedgerEntry {
  id: number;
  eventKey: string;
  delta: number;
  balance: number;
  reason: string;
  sessionId: string | null;
  buildingId: string | null;
  createdAt: string;
}

export type DecorationKind = "boom" | "bank" | "lantaarn" | "fontein" | "plein" | "brug" | "bloemen";
export interface PlacedDecoration { id: string; kind: DecorationKind; districtId: string; tile: { col: number; row: number } }

export type Medal = "brons" | "zilver" | "goud";

export interface RouteRun {
  routeId: string;
  version: number;
  variantId: string;
  guided: boolean;
  nodeId: string;
  /** Pad van bezochte knopen. */
  visited: string[];
  revealedFacts: string[];
  /** Eerste keuze per vast doel. */
  firstChoices: Record<string, { response: TaskResponse; independent: boolean }>;
  assistedObjectives: string[];
  recoveredObjectives: string[];
  remediationAttempts: Record<string, number>;
  /** Knoop die na herstel verder gaat. */
  log: { nodeId: string; choice: string; correct: boolean }[];
  partial: { response: TaskResponse; lockedSteps: string[]; assisted?: boolean } | null;
  /** Deze variant is al eens uitgespeeld: vrij oefenen, de medaille verandert niet. */
  free?: boolean;
  startedAt: string;
  finishedAt: string | null;
}

export interface RouteRecord {
  routeId: string;
  medal: Medal;
  bestScore: number;
  total: number;
  boardStyle: "standaard" | "zilver" | "goud";
  /** Uitgespeelde varianten; alleen een nieuwe variant kan de medaille verbeteren. */
  playedVariants?: string[];
  completedAt: string;
}

export interface Save {
  schema: 1;
  mode: ContentMode;
  revision: number;
  playerId: string;
  cityName: string;
  createdAt: string;
  updatedAt: string;
  balance: number;
  buildings: Record<string, OwnedBuilding>;
  /** Geopende wijken, in volgorde. */
  districts: string[];
  decorations: PlacedDecoration[];
  /** Zelf aangelegde paden: `${districtId}:${col}:${row}`. */
  paths: string[];
  freeTreeAvailable: boolean;
  progress: Record<string, TargetProgress>;
  rewards: Record<string, RewardState>;
  firstPurchaseTopUpUsed: boolean;
  goalBuildingId: string | null;
  sessions: Record<string, Session>;
  activeSessionId: string | null;
  ledger: LedgerEntry[];
  routes: Record<string, RouteRecord>;
  routeRuns: Record<string, RouteRun>;
  settings: {
    language: Language;
    reducedMotion: boolean;
    quiet: boolean;
    music: boolean;
    textOnly: boolean;
    lastDistrict: string;
    lastFilter: Record<string, string[]>;
    introSeen: boolean;
  };
}

export type Result<T = Save> = { ok: true; value: T } | { ok: false; error: string };
