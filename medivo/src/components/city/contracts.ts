import type { ContentIndex } from "@/lib/city/content";
import type { Tile } from "@/lib/city/map";
import type { DecorationKind, Evaluation, Media, OwnedBuilding, Question, Save, TaskResponse } from "@/lib/city/types";

/** Contracten tussen stadsbeeld, opdrachten en panelen. Onderdelen kennen elkaar alleen via deze props. */

export type TaskView = Pick<Question, "stem" | "steps" | "mediaId" | "highlight" | "figures" | "table" | "context" | "hint" | "explanation"> & { modeId?: Question["modeId"]; limitation?: string };

export interface TaskRunnerProps {
  /** Wisselt per opdracht; de runner begint dan opnieuw. */
  taskKey: string;
  task: TaskView;
  optionOrder?: Record<string, string[]>;
  media: ReadonlyMap<string, Media>;
  initial?: { response: TaskResponse; lockedSteps: string[]; assisted: boolean } | null;
  /** Aangeroepen bij elke betekenisvolle tussenstand, zodat herladen niets kost. */
  onPartial?: (partial: { response: TaskResponse; lockedSteps: string[]; assisted: boolean }) => void;
  onSubmit: (response: TaskResponse, assisted: boolean) => void;
  onSkip?: () => void;
  /** Beeld laadt niet of handeling onmogelijk: vraag een gelijkwaardige variant. */
  onUnusable?: () => void;
  allowHint: boolean;
  /** Na beoordeling: toon de juiste plek, de gekozen plek en de uitleg. In een proeve blijft dit null. */
  evaluation: Evaluation | null;
  submitted?: TaskResponse | null;
  submitLabel?: string;
  reducedMotion: boolean;
}

export type SceneMode =
  | { kind: "bekijk" }
  | { kind: "plaats"; buildingId: string; spot: { districtId: string; tile: Tile } | null; rotation: OwnedBuilding["rotation"]; moving: boolean }
  | { kind: "versier"; item: DecorationKind | "pad" };

export interface CitySceneProps {
  save: Save;
  content: ContentIndex | null;
  mode: SceneMode;
  /** buildingId of "academie". */
  selected: string | null;
  /** Licht deze gebouwen op (studieroute, zoekresultaat). */
  highlights: string[];
  /** Lijn tussen de haltes van een patiëntenroute, op de echte plekken. */
  routeLine: string[];
  /** Wachtende patiënt bij de tramhalte. */
  patient: { name: string } | null;
  /** Bouwanimatie; `key` wisselt per gebeurtenis. Circa 1,5 s en over te slaan. */
  celebrate: { buildingId: string; kind: "bouw" | "verbouw"; key: string } | null;
  /** Gratis voorvertoning van een bouwfase. */
  preview: { buildingId: string; phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"] } | null;
  reducedMotion: boolean;
  /** Ruimte die panelen innemen, zodat de camera het vrije deel gebruikt. */
  inset: { right: number; bottom: number };
  onSelect: (id: string | null) => void;
  onPatient: () => void;
  onSpot: (districtId: string, tile: Tile) => void;
  onTile: (districtId: string, tile: Tile) => void;
  /** Gebouw ingedrukt houden start verplaatsen. */
  onHold: (buildingId: string) => void;
}

export interface CitySceneHandle {
  focusBuilding: (id: string, zoom?: number) => void;
  focusSpot: (districtId: string, tile: Tile) => void;
  focusDistrict: (districtId: string) => void;
  zoomBy: (factor: number) => void;
  panBy: (dx: number, dy: number) => void;
  home: () => void;
}

/** Tekent binnen een kavel van 3×3 tegels; oorsprong = project(0,0) van de noordhoek. */
export interface BuildingArtProps {
  buildingId: string;
  phase: OwnedBuilding["activePhase"];
  style: OwnedBuilding["activeStyle"];
  /** Kennisniveau 1..6: naambord, gevellicht, vlag, tweede vlag en reliëf, standbeeld, monument. */
  level: OwnedBuilding["knowledgeLevel"];
  /** Skeletmuseum: gouden vitrine na 206/206 in één proeve. */
  golden?: boolean;
  /** Skeletmuseum: aandeel verlichte vitrine, 0..1. */
  collection?: number;
  mirrored?: boolean;
  animate: boolean;
}
