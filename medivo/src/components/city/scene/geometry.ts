import { districtTitle } from "@/lib/city/catalog";
import { FIRST_PURCHASE_FLOOR } from "@/lib/city/economy";
import { PLOT_SIZE, decorationProblem, DISTRICT_SIZE, freeSpots, layoutOf, project, tileAt, type Tile } from "@/lib/city/map";
import type { Save } from "@/lib/city/types";

export type Pt = [number, number];
/** Waterpeil onder het maaiveld, in kaarteenheden. */
export const WATER_Z = -12;

/** Vaste toeval per plek: dezelfde stad ziet er altijd hetzelfde uit. */
export function hash(...n: number[]) {
  let h = 2166136261;
  for (const v of n) { h ^= Math.round(v * 97) + 1013; h = Math.imul(h, 16777619); h ^= h >>> 13; }
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const seedOf = (s: string) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);

const xy = (c: number, r: number, z = 0) => { const p = project(c, r, z); return `${+p.x.toFixed(1)} ${+p.y.toFixed(1)}`; };
export const poly = (points: Pt[], z = 0) => `M${points.map(([c, r]) => xy(c, r, z)).join("L")}Z`;

/** Omtrekken van alle tegels die aan `has` voldoen; het gebied ligt steeds rechts van de looprichting. */
export function loops(has: (c: number, r: number) => boolean): Pt[][] {
  const next = new Map<string, Pt[]>();
  const add = (a: Pt, b: Pt) => next.set(a.join(), [...(next.get(a.join()) ?? []), b]);
  for (let r = 0; r < DISTRICT_SIZE; r++) for (let c = 0; c < DISTRICT_SIZE; c++) {
    if (!has(c, r)) continue;
    if (!has(c, r - 1)) add([c, r], [c + 1, r]);
    if (!has(c + 1, r)) add([c + 1, r], [c + 1, r + 1]);
    if (!has(c, r + 1)) add([c + 1, r + 1], [c, r + 1]);
    if (!has(c - 1, r)) add([c, r + 1], [c, r]);
  }
  const out: Pt[][] = [];
  while (next.size) {
    const [key] = next.keys();
    const start = key.split(",").map(Number) as Pt;
    const loop: Pt[] = [];
    let at = start, dir: Pt = [0, 0];
    do {
      const list = next.get(at.join())!;
      // Bij een kruispunt van twee omtrekken rechtsaf: zo blijven losse vlakken los.
      const i = Math.max(0, list.findIndex((p) => p[0] - at[0] === -dir[1] && p[1] - at[1] === dir[0]));
      const [to] = list.splice(i, 1);
      if (!list.length) next.delete(at.join());
      const d: Pt = [to[0] - at[0], to[1] - at[1]];
      if (d[0] !== dir[0] || d[1] !== dir[1]) loop.push(at);
      at = to; dir = d;
    } while (at[0] !== start[0] || at[1] !== start[1]);
    out.push(loop);
  }
  return out;
}

/** Pad langs een omtrek met afgeronde hoeken, eventueel naar binnen gehaald. */
export function outline(list: Pt[][], radius = 0, inset = 0) {
  return list.map((loop) => {
    const n = loop.length;
    const dirs = loop.map((p, i) => { const q = loop[(i + 1) % n]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as Pt; });
    return loop.map((p, i) => {
      const a = dirs[(i + n - 1) % n], b = dirs[i];
      const v: Pt = [p[0] + inset * (-a[1] - b[1]), p[1] + inset * (a[0] + b[0])];
      if (!radius) return `${i ? "L" : "M"}${xy(v[0], v[1])}`;
      return `${i ? "L" : "M"}${xy(v[0] - a[0] * radius, v[1] - a[1] * radius)}Q${xy(v[0], v[1])} ${xy(v[0] + b[0] * radius, v[1] + b[1] * radius)}`;
    }).join("") + "Z";
  }).join("");
}

/** Vloeiende gesloten lijn door de middens van opeenvolgende punten. */
export function smooth(points: Pt[], z = 0) {
  const mid = (i: number): Pt => { const a = points[i % points.length], b = points[(i + 1) % points.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  return `M${xy(...mid(0), z)}${points.map((_, i) => { const p = points[(i + 1) % points.length]; return `Q${xy(p[0], p[1], z)} ${xy(...mid(i + 1), z)}`; }).join("")}Z`;
}

/** Natuurlijke oever buiten het tegelraster, zodat een wijk geen kale rechte rand heeft. */
export function shoreline(districtId: string): string {
  const { grid } = layoutOf(districtId), seed = seedOf(districtId), N = DISTRICT_SIZE;
  const land = (c: number, r: number) => grid[r]?.[c] !== undefined && grid[r][c] !== "w";
  const sides: ((t: number, out: number) => Pt)[] = [
    (t, o) => [t, -o], (t, o) => [N + o, t], (t, o) => [N - t, N + o], (t, o) => [-o, N - t],
  ];
  return sides.map((at, side) => {
    const isLand = (i: number) => { const p = at(i + 0.5, -0.5); return land(Math.floor(p[0]), Math.floor(p[1])); };
    let d = "";
    for (let i = 0; i < N; i++) {
      if (!isLand(i)) continue;
      const from = i;
      while (i < N && isLand(i)) i++;
      const w = (t: number) => 0.4 + 0.38 * hash(seed, side, Math.round(t * 3));
      const edge: Pt[] = [at(from, -0.4)];
      edge.push(from === 0 ? at(-0.3, 0.3) : at(from + 0.05, 0.35));
      for (let t = from + 1; t < i - 0.6; t += 1.3) edge.push(at(t, w(t)));
      edge.push(i === N ? at(N + 0.3, 0.3) : at(i - 0.05, 0.35), at(i, -0.4));
      const mid = (a: Pt, b: Pt) => xy((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      d += `M${xy(...edge[0])}L${xy(...edge[1])}${edge.slice(1, -1).map((p, k) => `Q${xy(...p)} ${mid(p, edge[k + 2])}`).join("")}L${xy(...edge[edge.length - 1])}Z`;
    }
    return d;
  }).join("");
}

/** Aaneengesloten stukken tegelrand waar land aan de zuid- of oostkant op water uitkomt: daar is de kademuur te zien. */
export function quayWalls(districtId: string) {
  const { grid } = layoutOf(districtId), N = DISTRICT_SIZE;
  const walls: { a: Pt; b: Pt; side: "l" | "r" }[] = [];
  const is = (c: number, r: number, water: boolean) => { const k = grid[r]?.[c]; return k !== undefined && (k === "w" || k === "b") === water; };
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (is(c, r, false) && is(c, r + 1, true)) { const from = c; while (is(c + 1, r, false) && is(c + 1, r + 1, true)) c++; walls.push({ a: [from, r + 1], b: [c + 1, r + 1], side: "l" }); }
  }
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) {
    if (is(c, r, false) && is(c + 1, r, true)) { const from = r; while (is(c, r + 1, false) && is(c + 1, r + 1, true)) r++; walls.push({ a: [c + 1, r + 1], b: [c + 1, from], side: "r" }); }
  }
  return walls;
}

export interface Bridge { along: "c" | "r"; c: number; r: number; len: number; rise: number }
const bridgeCache = new Map<string, Bridge[]>();
export function bridgesOf(districtId: string): Bridge[] {
  const known = bridgeCache.get(districtId);
  if (known) return known;
  const { grid } = layoutOf(districtId);
  const is = (c: number, r: number) => grid[r]?.[c] === "b";
  const out: Bridge[] = [];
  grid.forEach((line, r) => [...line].forEach((k, c) => {
    if (k !== "b" || is(c - 1, r) || is(c, r - 1)) return;
    const along = is(c + 1, r) ? "c" : "r";
    let len = 1;
    while (along === "c" ? is(c + len, r) : is(c, r + len)) len++;
    out.push({ along, c, r, len, rise: 6 + len * 2 });
  }));
  bridgeCache.set(districtId, out);
  return out;
}
/** Hoogte van het brugdek op een plek; 0 op straat. */
export function deckHeight(districtId: string, c: number, r: number) {
  for (const b of bridgesOf(districtId)) {
    const s = b.along === "c" ? c - b.c : r - b.r, side = b.along === "c" ? r - b.r : c - b.c;
    if (s > 0 && s < b.len && side >= 0 && side <= 1) return b.rise * Math.sin((Math.PI * s) / b.len);
  }
  return 0;
}
/** Diepte van het brugdek: alles wat eroverheen gaat komt later, wat eronderdoor vaart eerder. */
export const deckDepth = (b: Bridge) => b.c + b.r - 0.6;

/** Straatzijde van een kavel: daar komt de stoep en loopt bezoek naar binnen. */
export function entrance(districtId: string, spot: Tile): { at: Pt; street: Pt } {
  const { col: c, row: r } = spot;
  const options: { probe: Pt; at: Pt; street: Pt }[] = [
    { probe: [c + 1, r + 3], at: [c + 1.5, r + 3], street: [c + 1.5, r + 3.5] }, { probe: [c + 3, r + 1], at: [c + 3, r + 1.5], street: [c + 3.5, r + 1.5] },
    { probe: [c + 1, r - 1], at: [c + 1.5, r], street: [c + 1.5, r - 0.5] }, { probe: [c - 1, r + 1], at: [c, r + 1.5], street: [c - 0.5, r + 1.5] },
  ];
  return options.find((o) => "rpq".includes(tileAt(districtId, { col: o.probe[0], row: o.probe[1] }) ?? "x")) ?? options[0];
}

/** Vrij stuk gras het dichtst bij een plek, en niet verscholen achter een gebouw: daar begint de tegelaanwijzer. */
export function firstLawn(save: Save, districtId: string, near: Tile = { col: 11, row: 11 }): Tile {
  const { academy } = layoutOf(districtId), blocks = Object.values(save.buildings).filter((b) => b.districtId === districtId).map((b) => b.tile), away = (t: Tile) => Math.hypot(t.col - near.col, t.row - near.row);
  const behind = (t: Tile, b: Tile, height: number) => [t.col - b.col, t.row - b.row].every((d) => d >= -height && d < PLOT_SIZE);
  const hidden = (t: Tile) => (!!academy && behind(t, academy, 6)) || blocks.some((b) => behind(t, b, 4));
  const all = Array.from({ length: DISTRICT_SIZE ** 2 }, (_, i) => ({ col: i % DISTRICT_SIZE, row: Math.floor(i / DISTRICT_SIZE) }));
  return all.filter((t) => !hidden(t) && !decorationProblem(save, districtId, t)).sort((a, b) => away(a) - away(b))[0] ?? near;
}

/** Wat een schermlezer hoort als de tegelaanwijzer met de pijltjes verschuift. */
export function tileReport(save: Save, districtId: string, t: Tile, item: string): string {
  const problem = decorationProblem(save, districtId, t), path = item === "pad" && save.paths.includes(`${districtId}:${t.col}:${t.row}`);
  return `${districtTitle(districtId)}, kolom ${t.col + 1}, rij ${t.row + 1}. ${path ? "Hier ligt een pad. Enter haalt het weg." : (problem ?? "Vrij gras. Enter plaatst.")}`;
}

/** Drie vrije kavels vlak bij het museum, zolang de speler zijn eerste gebouw kan betalen maar nog niet heeft gekocht. */
export function offeredPlots(save: Save): Tile[] {
  const [start, ...more] = Object.values(save.buildings);
  if (!start || more.length || save.balance < FIRST_PURCHASE_FLOOR) return [];
  const away = (t: Tile) => Math.hypot(t.col - start.tile.col, t.row - start.tile.row);
  return freeSpots(save, start.districtId).sort((a, b) => away(a) - away(b)).slice(0, 3);
}
