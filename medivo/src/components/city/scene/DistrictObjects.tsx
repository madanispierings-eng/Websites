import { memo, useMemo, type ReactNode } from "react";
import { AcademyArt, BuildingArt, DecorationArt } from "@/components/city/art";
import { pts } from "@/components/city/art/iso";
import { ACADEMY_ID } from "@/lib/city/catalog";
import { DISTRICT_SIZE, layoutOf, PLOT_SIZE, project, type Tile } from "@/lib/city/map";
import type { OwnedBuilding, PlacedDecoration, RouteRecord } from "@/lib/city/types";
import { bridgesOf, deckDepth, hash, seedOf } from "./geometry";
import * as P from "./props";
import { Sprite } from "./sprites";

/** Een voorwerp met zijn diepte (midden van kolom + rij), midden en hoogte. */
interface Item { key: string; d: number; c: number; r: number; h: number; el: ReactNode }
const item = (key: string, c: number, r: number, h: number, el: ReactNode, d = c + r): Item => ({ key, d, c, r, h, el });

export const GARDEN: Tile = { col: 15, row: 12 };
export const LIBRARY: Tile = { col: 18.6, row: 22 };
export const STOP: Tile = { col: 11.2, row: 19.15 };
export const PATIENT: Tile = { col: 13.75, row: 19.95 };
/** Plekken op de kade voor de eerste stadsdetails; daarna komen ze in de volgende wijken. */
const DETAIL_SPOTS = [6.2, 16.4, 9.2, 1.6, 22.4, 12.4, 3.8, 14.6];

const staticCache = new Map<string, Item[]>();
/** Vaste voorwerpen van een wijk; hangt alleen van de plattegrond af. */
function staticItems(districtId: string): Item[] {
  const known = staticCache.get(districtId);
  if (known) return known;
  const { grid, museum } = layoutOf(districtId), seed = seedOf(districtId);
  const k = (c: number, r: number) => grid[r]?.[c] ?? "";
  const out: Item[] = [];
  const add = (...a: Parameters<typeof item>) => out.push(item(...a));
  for (let r = 0; r < DISTRICT_SIZE; r++) for (let c = 0; c < DISTRICT_SIZE; c++) {
    const t = k(c, r), key = `${t}${c}.${r}`;
    if (t === "h" || t === "t") {
      const waterfront = k(c, r + 1) === "w" ? "l" : k(c + 1, r) === "w" ? "r" : null;
      const facing = waterfront ?? (k(c, r + 1) === "r" ? "l" : k(c + 1, r) === "r" ? "r" : "l");
      if (t === "h" || (waterfront && hash(seed, c, r, 9) < 0.78)) add(key, c + 0.5, r + 0.5, 62, <P.HousePair c={c} r={r} facing={facing} seed={seed} />);
      else add(key, c + 0.5, r + 0.5, 48, <P.Green c={c} r={r} seed={seed} />);
    }
    if (t === "r" && r !== 20 && (c * 3 + r * 5) % 8 === 0) {
      if (k(c - 1, r) === "r" && k(c + 1, r) === "r") add(`l${key}`, c + 0.5, r + 0.09, 42, <P.Lantern c={c + 0.5} r={r + 0.09} />);
      else if (k(c, r - 1) === "r" && k(c, r + 1) === "r") add(`l${key}`, c + 0.09, r + 0.5, 42, <P.Lantern c={c + 0.09} r={r + 0.5} />);
    }
    if (t === "q") {
      if (c % 3 === 1) add(`b${key}`, c + 0.5, r + 0.82, 8, <P.Bollard c={c + 0.5} r={r + 0.82} />);
      if (c % 6 === 0) add(`l${key}`, c + 0.5, r + 0.25, 42, <P.Lantern c={c + 0.5} r={r + 0.25} />);
    }
  }
  for (const b of bridgesOf(districtId)) {
    const c = b.along === "c" ? b.c + b.len / 2 : b.c + 0.5, r = b.along === "c" ? b.r + 0.5 : b.r + b.len / 2;
    add(`dek${b.c}.${b.r}`, c, r, 0, <P.BridgeDeck b={b} />, deckDepth(b));
    add(`boog${b.c}.${b.r}`, c, r, 12, <P.BridgeFront b={b} />, b.c + b.r + b.len + 0.4);
  }
  if (museum) {
    for (const [c, r] of [[10.45, 11.5], [13.6, 11.35], [17.5, 11.45], [17.55, 15.4], [10.45, 19.45]]) add(`plataan${c}.${r}`, c, r, 48, <Sprite name={c > 17 ? "iep" : "plataan"} c={c} r={r} />);
    for (const [c, r] of [[10.2, 16.3], [14.1, 14.2], [14, 12.2]]) add(`bank${c}.${r}`, c + 0.4, r + 0.1, 12, <P.Bench c={c} r={r} />);
    for (const [c, r] of [[10.4, 15.4], [14.6, 15.5], [14.7, 16.9], [10.4, 12.7]]) add(`licht${c}.${r}`, c, r, 42, <P.Lantern c={c} r={r} />);
    add("zeil1", 3.6, 22.75, 54, <P.SailBoat c={3.6} r={22.75} hue="#ad3a2c" />);
    add("zeil2", 8.9, 22.8, 54, <P.SailBoat c={8.9} r={22.8} hue="#0f6b5c" />);
    add("roei", 13.4, 22.6, 8, <P.RowBoat c={13.4} r={22.6} />);
    add("eend", 5.4, 10.3, 8, <P.Ducks c={5.4} r={10.3} />);
    add("eend2", 16.6, 23.6, 8, <P.Ducks c={16.6} r={23.6} />);
  } else {
    // In deze wijken loopt de gracht langs één zijde; bootjes liggen aan de wal.
    const down = bridgesOf(districtId)[0].along === "c";
    const w = (s: number, lane: number): [number, number] => (down ? [lane, s] : [s, lane]);
    const a = w(6.6, 21.4), b = w(12, 19.7), c = w(17.2, 21.3), e = w(2.6, 19.8);
    add("roei", a[0], a[1], 8, <P.RowBoat c={a[0]} r={a[1]} />);
    add("eend", b[0], b[1], 8, <P.Ducks c={b[0]} r={b[1]} />);
    add("roei2", c[0], c[1], 8, <P.RowBoat c={c[0]} r={c[1]} />);
    add("eend2", e[0], e[1], 8, <P.Ducks c={e[0]} r={e[1]} />);
    const s = w(9, 23);
    if (down) add("zeil", s[1], s[0], 54, <P.SailBoat c={s[1]} r={s[0] - 0.1} hue="#e0a526" />);
  }
  staticCache.set(districtId, out);
  return out;
}

export interface Ghost { buildingId: string; tile: Tile; rotation: OwnedBuilding["rotation"]; valid: boolean; phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"]; level: OwnedBuilding["knowledgeLevel"] }

export interface DistrictObjectsProps {
  districtId: string;
  buildings: OwnedBuilding[];
  decorations: PlacedDecoration[];
  /** Aantal gebouwen in de hele stad, voor de mijlpalen. */
  total: number;
  openDistricts: string[];
  routes: Record<string, RouteRecord>;
  patient: boolean;
  /** Voorwerpen vóór deze plek worden doorschijnend. */
  focus: Tile | null;
  ghost: Ghost | null;
  movingId: string | null;
  rising: { buildingId: string; kind: "bouw" | "verbouw" } | null;
  preview: { buildingId: string; phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"] } | null;
  golden: boolean;
  collection: number;
  animate: boolean;
  /** Gebouwen met bewegende onderdelen; een handvol tegelijk houdt de kaart vlot. */
  lively: string;
}

const base = (o: number) => pts([-o, -o, 0], [3 + o, -o, 0], [3 + o, 3 + o, 0], [-o, 3 + o, 0]);
const place = (t: Tile) => { const p = project(t.col, t.row); return `translate(${p.x} ${p.y})`; };

/** Steigers en stof tijdens de korte bouwanimatie. */
function Scaffold() {
  const posts = [[0.1, 2.9], [1.1, 2.9], [2, 2.9], [2.9, 2.9], [2.9, 2], [2.9, 1.1], [2.9, 0.1]];
  return (
    <g className="sb-steiger" fill="none" stroke="#b58d68" strokeWidth="2.4">
      {posts.map(([c, r]) => <polyline key={`${c}${r}`} points={pts([c, r, 0], [c, r, 92])} />)}
      {[26, 54, 82].map((z) => <polyline key={z} points={pts([0.1, 2.9, z], [2.9, 2.9, z], [2.9, 0.1, z])} strokeWidth="3.4" stroke="#d2ab83" />)}
    </g>
  );
}
function Dust() {
  return <g fill="#efe6d2">{[[0.2, 3], [1.1, 3.1], [2.1, 3.1], [3, 3], [3.1, 2], [3.1, 0.9], [3, 0.1]].map(([c, r], i) => { const p = project(c, r); return <circle key={i} className="sb-stof" cx={p.x} cy={p.y} r="11" style={{ animationDelay: `${(i % 4) * 90}ms` }} />; })}</g>;
}

const Building = memo(function Building({ b, phase, style, golden, collection, animate, rising }: { b: OwnedBuilding; phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"]; golden: boolean; collection: number; animate: boolean; rising: "bouw" | "verbouw" | null }) {
  const art = <BuildingArt buildingId={b.buildingId} phase={phase} style={style} level={b.knowledgeLevel} golden={golden} collection={collection} mirrored={b.rotation % 2 === 1} animate={animate} />;
  return (
    <g transform={place(b.tile)} data-gebouw={b.buildingId} className="sb-tikbaar">
      <polygon points={base(0)} fill="#fff" fillOpacity="0" />
      {rising ? <><g clipPath="url(#sb-rijs)"><g className={rising === "bouw" ? "sb-rijst" : "sb-groeit"}>{art}</g></g><Scaffold /><Dust /></> : art}
    </g>
  );
});

function GhostBuilding({ ghost: g }: { ghost: Ghost }) {
  const ink = g.valid ? "#17795e" : "#ad3a2c", mid = project(1.5, 3.12);
  return (
    <g transform={place(g.tile)}>
      <polygon points={base(0)} fill={g.valid ? "#bfe3cd" : "#f1c6be"} opacity=".85" /><polygon points={base(0)} fill={`url(#sb-${g.valid ? "ja" : "nee"})`} opacity=".55" />
      <g opacity=".68"><BuildingArt buildingId={g.buildingId} phase={g.phase} style={g.style} level={g.level} mirrored={g.rotation % 2 === 1} animate={false} /></g>
      {!g.valid && <polygon points={base(0)} fill="url(#sb-nee)" opacity=".5" />}
      <polygon points={base(0.08)} fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" /><polygon points={base(0.08)} fill="none" stroke={ink} strokeWidth="3.6" strokeLinejoin="round" strokeDasharray={g.valid ? undefined : "11 7"} />
      <g transform={`translate(${mid.x + 48} ${mid.y + 24})`}>
        <circle r="13" fill={ink} stroke="#fff" strokeWidth="2.5" /><path d={g.valid ? "M-5.5 0L-1.5 4.2L6-4.2" : "M-4.6-4.6L4.6 4.6M4.6-4.6L-4.6 4.6"} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

const HALF = PLOT_SIZE / 2;

/** Alles wat boven het maaiveld uitsteekt, van achter naar voren getekend. */
export const DistrictObjects = memo(function DistrictObjects(p: DistrictObjectsProps) {
  const { districtId, buildings, decorations, total, openDistricts, routes, patient, focus, ghost, movingId, rising, preview, golden, collection, animate, lively } = p;
  const items = useMemo(() => {
    const { academy } = layoutOf(districtId);
    const list: Item[] = [];
    const taken = new Set<string>(), moving = new Set(lively.split(" "));
    for (const b of buildings) {
      const shown = preview?.buildingId === b.buildingId ? preview : { phase: b.activePhase, style: b.activeStyle }, own = b.buildingId === "skelet";
      list.push(item(`g-${b.buildingId}`, b.tile.col + HALF, b.tile.row + HALF, 118, <Building b={b} phase={shown.phase} style={shown.style} golden={own && golden} collection={own ? collection : 0} animate={animate && moving.has(b.buildingId)} rising={rising?.buildingId === b.buildingId ? rising.kind : null} />));
    }
    for (const d of decorations) list.push(item(`d-${d.id}`, d.tile.col + 0.5, d.tile.row + 0.5, 40, <g transform={place(d.tile)}><DecorationArt kind={d.kind} animate={animate && decorations.length < 12} /></g>));
    if (ghost) list.push(item("schim", ghost.tile.col + HALF, ghost.tile.row + HALF, 0, <GhostBuilding ghost={ghost} />, ghost.tile.col + ghost.tile.row + PLOT_SIZE + 0.05));
    if (academy) {
      list.push(item("academie", academy.col + HALF, academy.row + HALF, 118, <g transform={place(academy)} data-gebouw={ACADEMY_ID} className="sb-tikbaar"><polygon points={base(0)} fill="#fff" fillOpacity="0" /><AcademyArt level={Math.min(5, 1 + Math.floor(total / 6))} animate={animate} /></g>));
      list.push(item("halte", STOP.col + 0.95, STOP.row + 0.35, 30, <P.TramStop c={STOP.col} r={STOP.row} routes={Object.values(routes)} />));
      if (patient) list.push(item("patient", PATIENT.col, PATIENT.row, 24, <g data-patient="" className="sb-tikbaar"><circle cx={project(PATIENT.col, PATIENT.row).x} cy={project(PATIENT.col, PATIENT.row).y - 12} r="22" fill="#fff" fillOpacity="0" /><P.Patient c={PATIENT.col} r={PATIENT.row} /></g>));
      if (total >= 6) list.push(item("tuin", GARDEN.col + HALF, GARDEN.row + HALF, 36, <P.BotanicGarden c={GARDEN.col} r={GARDEN.row} />));
      if (total >= 12) list.push(item("bibliotheek", LIBRARY.col + 1.85, LIBRARY.row + 1.35, 66, <P.Library c={LIBRARY.col} r={LIBRARY.row} />));
    }
    const here = openDistricts.indexOf(districtId), details = Math.floor((total - 1) / 5), others = openDistricts.length - 1;
    for (let i = 0; i < details; i++) {
      if (i < DETAIL_SPOTS.length) {
        if (academy) list.push(item(`detail${i}`, DETAIL_SPOTS[i] + 0.5, 21.45, 40, <P.CityDetail kind={i} c={DETAIL_SPOTS[i]} r={21} />));
      } else if (here > 0 && (i - DETAIL_SPOTS.length) % others === here - 1) {
        const spots = staticItems(districtId).filter((s) => s.key.startsWith("t"));
        const s = spots[Math.floor(hash(seedOf(districtId), i) * spots.length)];
        taken.add(s.key);
        list.push(item(`detail${i}`, s.c, s.r, 40, <P.CityDetail kind={i} c={s.c - 0.5} r={s.r - 0.5} />));
      }
    }
    return [...staticItems(districtId).filter((s) => !taken.has(s.key)), ...list].sort((a, b) => a.d - b.d);
  }, [districtId, buildings, decorations, total, openDistricts, routes, patient, ghost, rising, preview, golden, collection, animate, lively]);

  const front = focus && { d: focus.col + focus.row + PLOT_SIZE, x: focus.col - focus.row };
  const hides = (i: Item) => !!front && i.key !== "schim" && i.d > front.d + 0.1 && Math.abs(i.c - i.r - front.x) < PLOT_SIZE + 0.6 && (i.d - front.d) * 16 - i.h < 12;
  return (
    <svg className="sb-laag" width="1536" height="768" aria-hidden="true">
      <g data-objecten={districtId}>
        {items.map((i) => <g key={i.key} data-d={i.d.toFixed(2)} className={hides(i) || i.key === `g-${movingId}` ? "sb-weg" : undefined}>{i.el}</g>)}
      </g>
    </svg>
  );
});
