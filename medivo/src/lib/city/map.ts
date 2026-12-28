import { districts } from "./catalog";
import type { Save } from "./types";

export const DISTRICT_SIZE = 24;
export const PLOT_SIZE = 3;
/** Schermmaat van één tegel (halve breedte en hoogte) in kaarteenheden. */
export const HALF_W = 32;
export const HALF_H = 16;

export interface Tile { col: number; row: number }

/** Tegel → kaart: x = (kolom − rij) × halve breedte, y = (kolom + rij) × halve hoogte − hoogte. */
export const project = (col: number, row: number, height = 0) => ({ x: (col - row) * HALF_W, y: (col + row) * HALF_H - height });
/** Omgekeerde projectie op maaiveld (na het terugrekenen van de camera). */
export const unproject = (x: number, y: number) => ({ col: (x / HALF_W + y / HALF_H) / 2, row: (y / HALF_H - x / HALF_W) / 2 });

export interface Camera { x: number; y: number; zoom: number }
/** Schermpunt (ten opzichte van het midden van het venster) → kaartpunt. */
export const screenToWorld = (cam: Camera, sx: number, sy: number) => ({ x: sx / cam.zoom + cam.x, y: sy / cam.zoom + cam.y });
export const worldToScreen = (cam: Camera, x: number, y: number) => ({ x: (x - cam.x) * cam.zoom, y: (y - cam.y) * cam.zoom });

/**
 * . gras  t bomen  w water  q kade  r straat  p plein  b brug  P bouwkavel  A Academie  M Skeletmuseum  h huis
 * De startwijk heeft een haven, een singel en een plein; de andere wijken gebruiken twee varianten daarvan.
 */
const HARBOUR = [
  "tttt.tttt..ttr.ttt.t.ttt",
  ".PPP.PPP.PPPtrPPP.PPP.tt",
  ".PPP.PPP.PPP.rPPP.PPP.h.",
  ".PPP.PPP.PPPtrPPP.PPP..t",
  "rrrrrrrrrrrrrrrrrrrrrrrr",
  ".PPP.PPP.PPPtrPPP.PPP.h.",
  ".PPP.PPP.PPP.rPPP.PPP..t",
  "tPPP.PPP.PPPtrPPP.PPP.tt",
  "tt.t.t..t.t..rt..tt.t.tt",
  "wwwwwwwwwwwwwbwwwwwwwwww",
  "wwwwwwwwwwwwwbwwwwwwwwww",
  "t.t..t.t..ttpppptt.t.tt.",
  ".PPP..PPP.pppppppp.PPP..",
  ".PPP..PPP.pAAApppp.PPP..",
  ".PPP..PPP.pAAApppp.PPP..",
  "rrrrrrrrrrpAAApppprrrrrr",
  ".PPP..PPP.pppppMMM.PPP..",
  ".PPP..PPP.pppppMMM.PPP..",
  "tPPP.hPPP.pppppMMM.PPP.t",
  "t.....t...pppppppp..t...",
  "rrrrrrrrrrrrrrrrrrrrrrrr",
  "qqqqqqqqqqqqqqqqqqqqqqqq",
  "wwwwwwwwwwwwwwwwwwwwwwww",
  "wwwwwwwwwwwwwwwwwwwwwwww",
];
const CANAL = [
  "tttttt.tr.ttttt..r.ttttt",
  "tPPP.PPPr.PPP.PPPr.www.t",
  ".PPP.PPPr.PPP.PPPr.www..",
  ".PPP.PPPr.PPP.PPPr.www.t",
  "rrrrrrrrrrrrrrrrrrrbbbrr",
  ".PPP.PPPr.PPP.t.hr.www..",
  ".PPP.PPPr.PPP.PPPr.www.h",
  ".PPP.PPPr.PPP.PPPr.www.t",
  "t..h..t.rt.t..PPPr.www..",
  "rrrrrrrrrrrrrrrrrrrbbbrr",
  ".PPP.PPPr.PPP.PPPr.www..",
  ".PPP.PPPr.PPP.PPPr.www.t",
  ".PPP.PPPr.PPP.PPPr.www..",
  "t...t...r.t..h..tr.www.h",
  "rrrrrrrrrrrrrrrrrrrbbbrr",
  ".PPP.PPPr.PPP.PPPr.www..",
  ".PPP.PPPr.PPP.PPPr.www.t",
  ".PPP.PPPr.PPP.PPPr.www..",
  "tt..t...r..h.t..tr.www..",
  "rrrrrrrrrrrrrrrrrrrbbbrr",
  "t.tt..t.t.tt..t..t.www.t",
  "ttttt.ttttt.ttttt..www.t",
  "wwwwwwwwwwwwwwwwwwwwwwww",
  "wwwwwwwwwwwwwwwwwwwwwwww",
];
const transpose = (m: string[]) => m.map((_, r) => m.map((line) => line[r]).join(""));
const LAYOUTS = [HARBOUR, CANAL, transpose(CANAL)];

/** Vaste plek van elke wijk op de wereldkaart, in wijkeenheden. De startwijk ligt in het midden. */
const DISTRICT_POSITION: Record<string, [number, number]> = {
  anatomie: [1, 1], fundamenten: [2, 1], orgaanfunctie: [1, 0], ziekte: [2, 0], klinisch: [0, 1], intern: [0, 0],
  gedrag: [3, 0], operatie: [0, 2], levensloop: [1, 2], acuut: [2, 2], wetenschap: [3, 1], top: [3, 2],
};
const GAP = 2;

export interface DistrictLayout {
  id: string;
  grid: string[];
  origin: Tile;
  plots: Tile[];
  academy: Tile | null;
  museum: Tile | null;
}

function findBlocks(grid: string[], mark: string): Tile[] {
  const used = new Set<string>();
  const out: Tile[] = [];
  for (let row = 0; row < grid.length; row++) for (let col = 0; col < grid[row].length; col++) {
    if (grid[row][col] !== mark || used.has(`${col}:${row}`)) continue;
    out.push({ col, row });
    for (let r = 0; r < PLOT_SIZE; r++) for (let c = 0; c < PLOT_SIZE; c++) used.add(`${col + c}:${row + r}`);
  }
  return out;
}

const layouts = new Map<string, DistrictLayout>(districts.map((d, i) => {
  const grid = i === 0 ? LAYOUTS[0] : LAYOUTS[1 + (i % 2)];
  const [c, r] = DISTRICT_POSITION[d.id];
  return [d.id, {
    id: d.id, grid, origin: { col: (c - 1) * (DISTRICT_SIZE + GAP), row: (r - 1) * (DISTRICT_SIZE + GAP) },
    plots: findBlocks(grid, "P"), academy: findBlocks(grid, "A")[0] ?? null, museum: findBlocks(grid, "M")[0] ?? null,
  }];
}));

export function layoutOf(districtId: string): DistrictLayout {
  const l = layouts.get(districtId);
  if (!l) throw new Error(`Onbekende wijk: ${districtId}`);
  return l;
}
export const allLayouts = () => [...layouts.values()];
export const tileAt = (districtId: string, t: Tile) => layoutOf(districtId).grid[t.row]?.[t.col] ?? null;

/** Alle plekken waar een gebouw kan staan: de 16 kavels plus (in de startwijk) de museumplek. */
export const buildSpots = (districtId: string) => {
  const l = layoutOf(districtId);
  return l.museum ? [...l.plots, l.museum] : l.plots;
};

export function buildingAt(save: Save, districtId: string, spot: Tile) {
  return Object.values(save.buildings).find((b) => b.districtId === districtId && b.tile.col === spot.col && b.tile.row === spot.row) ?? null;
}

export const freeSpots = (save: Save, districtId: string) => buildSpots(districtId).filter((p) => !buildingAt(save, districtId, p));

/** Uitleg over een plek; null = geldig. */
export function placementProblem(save: Save, districtId: string, spot: Tile, ignoreBuildingId?: string): string | null {
  if (!layouts.has(districtId)) return "Deze wijk bestaat niet.";
  if (!buildSpots(districtId).some((p) => p.col === spot.col && p.row === spot.row)) return "Hier ligt geen bouwkavel.";
  const there = buildingAt(save, districtId, spot);
  if (there && there.buildingId !== ignoreBuildingId) return "Deze kavel is bezet.";
  return null;
}

/** Kavel die een tegel bevat (voor tikken en slepen). */
export function spotContaining(districtId: string, t: Tile): Tile | null {
  return buildSpots(districtId).find((p) => t.col >= p.col && t.col < p.col + PLOT_SIZE && t.row >= p.row && t.row < p.row + PLOT_SIZE) ?? null;
}

/** Automatische plek: eerst de eigen wijk, dan een andere geopende wijk, desnoods een nieuwe uitbreiding. */
export function autoSpot(save: Save, homeDistrict: string): { districtId: string; tile: Tile } {
  const order = [homeDistrict, ...save.districts, ...districts.map((d) => d.id)];
  for (const districtId of order) {
    const [tile] = freeSpots(save, districtId);
    if (tile) return { districtId, tile };
  }
  throw new Error("Geen vrije kavel in de hele stad");
}

/** Versieringen en eigen paden mogen alleen op gras: straten, kavels en bruggen blijven altijd vrij. */
export function decorationProblem(save: Save, districtId: string, t: Tile): string | null {
  if (tileAt(districtId, t) !== ".") return "Dit kan alleen op een vrij stuk gras.";
  if (save.decorations.some((d) => d.districtId === districtId && d.tile.col === t.col && d.tile.row === t.row)) return "Hier staat al iets.";
  if (save.paths.includes(`${districtId}:${t.col}:${t.row}`)) return "Hier ligt al een pad.";
  return null;
}
