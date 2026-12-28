import { memo } from "react";
import { pts } from "@/components/city/art/iso";
import { buildSpots, DISTRICT_SIZE, layoutOf, project, tileAt, type Tile } from "@/lib/city/map";
import type { OwnedBuilding, PlacedDecoration } from "@/lib/city/types";
import { entrance } from "./geometry";

const plot = (t: Tile, grow: number, size = 3) => pts([t.col - grow, t.row - grow, 0], [t.col + size + grow, t.row - grow, 0], [t.col + size + grow, t.row + size + grow, 0], [t.col - grow, t.row + size + grow, 0]);
/** Hoekpaaltjes met lijn: zo is een vrije kavel ook zonder kleur herkenbaar. */
const corners = ({ col: c, row: r }: Tile, l: number) => ([[0.12, 0.12, 1, 1], [2.88, 0.12, -1, 1], [2.88, 2.88, -1, -1], [0.12, 2.88, 1, -1]] as const)
  .map(([x, y, dx, dy]) => `M${pts([c + x + dx * l, r + y, 0])}L${pts([c + x, r + y, 0])}L${pts([c + x, r + y + dy * l, 0])}`).join("");

const plus = (t: Tile) => { const m = project(t.col + 1.5, t.row + 1.5); return `M${m.x - 11} ${m.y}h22M${m.x} ${m.y - 11}v22`; };

/** Zelf aangelegde paden, aansluitend op elkaar en op de straat. */
const Paths = memo(function Paths({ districtId, paths }: { districtId: string; paths: string }) {
  const tiles = paths.split(" ").filter(Boolean).map((p) => p.split(":").slice(1).map(Number) as [number, number]);
  const own = new Set(tiles.map((t) => t.join()));
  const joins = (c: number, r: number) => own.has(`${c},${r}`) || "rpqb".includes(tileAt(districtId, { col: c, row: r }) ?? "x");
  const shape = (o: number) => tiles.flatMap(([c, r]) => {
    const block = (x0: number, y0: number, x1: number, y1: number) => `M${[[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => pts([c + x, r + y, 0])).join("L")}Z`;
    return [block(o, o, 1 - o, 1 - o), joins(c + 1, r) && block(0.5, o, 1.05, 1 - o), joins(c - 1, r) && block(-0.05, o, 0.5, 1 - o), joins(c, r + 1) && block(o, 0.5, 1 - o, 1.05), joins(c, r - 1) && block(o, -0.05, 1 - o, 0.5)].filter(Boolean);
  }).join("");
  if (!tiles.length) return null;
  return <g><path d={shape(0.14)} fill="#8fa873" /><path d={shape(0.17)} fill="#e7dfd1" /><path d={shape(0.24)} fill="#d3bfa6" /><path className="sb-fijn" d={shape(0.24)} fill="url(#sb-klinker)" /></g>;
});

export interface MarksProps {
  districtId: string;
  buildings: OwnedBuilding[];
  decorations: PlacedDecoration[];
  paths: string;
  mode: "bekijk" | "plaats" | "versier";
  movingId: string | null;
  selected: string | null;
  highlights: string;
  /** Kavels die oplichten bij de eerste aankoop, als "kolom:rij". */
  offered: string;
}

/** Markeringen op het maaiveld: stoepen, vrije kavels, paden en contouren. Ligt tussen terrein en gebouwen. */
export const Marks = memo(function Marks({ districtId, buildings, decorations, paths, mode, movingId, selected, highlights, offered }: MarksProps) {
  const { academy, grid } = layoutOf(districtId), lit = new Set(highlights.split(" ").filter(Boolean));
  const taken = new Set(buildings.filter((b) => b.buildingId !== movingId).map((b) => `${b.tile.col}:${b.tile.row}`));
  const free = buildSpots(districtId).filter((s) => !taken.has(`${s.col}:${s.row}`));
  const outlined = [...buildings.map((b) => ({ id: b.buildingId, tile: b.tile as Tile })), ...(academy ? [{ id: "academie", tile: academy }] : [])].filter((x) => x.id === selected || lit.has(x.id));
  const placing = mode === "plaats", offer = new Set(offered.split(" "));
  let grass = "";
  if (mode === "versier") {
    const busy = new Set([...paths.split(" "), ...decorations.map((d) => `${districtId}:${d.tile.col}:${d.tile.row}`)]);
    for (let r = 0; r < DISTRICT_SIZE; r++) for (let c = 0; c < DISTRICT_SIZE; c++) if (grid[r][c] === "." && !busy.has(`${districtId}:${c}:${r}`)) grass += `M${pts([c + 0.1, r + 0.1, 0], [c + 0.9, r + 0.1, 0], [c + 0.9, r + 0.9, 0], [c + 0.1, r + 0.9, 0]).replaceAll(" ", "L")}Z`;
  }
  return (
    <svg className="sb-laag" width="10" height="10" aria-hidden="true">
      <Paths districtId={districtId} paths={paths} />
      {grass && <path d={grass} fill="#f6f8e6" fillOpacity=".5" stroke="#fff" strokeWidth="1.4" strokeDasharray="4 4" />}
      {buildings.map((b) => {
        const { at, street } = entrance(districtId, b.tile), across = at[0] === street[0];
        const q = (s: number, w: number): [number, number, number] => (across ? [at[0] + w, at[1] + (street[1] - at[1]) * s, 0] : [at[0] + (street[0] - at[0]) * s, at[1] + w, 0]);
        return <g key={b.buildingId}><polygon points={plot(b.tile, 0.04)} fill="#d9cdb8" /><polygon points={pts(q(-0.6, -0.4), q(0.5, -0.4), q(0.5, 0.4), q(-0.6, 0.4))} fill="#f0e8d9" /></g>;
      })}
      {free.map((t) => (
        <g key={`${t.col}.${t.row}`}>
          <polygon points={plot(t, -0.08)} fill={placing ? "#e4f0d3" : "#b7cd95"} fillOpacity={placing ? 0.86 : 0.5} />
          {placing
            ? <><polygon points={plot(t, -0.1)} fill="none" stroke="#0f6b5c" strokeWidth="3" strokeDasharray="9 6" strokeLinejoin="round" /><path d={plus(t)} stroke="#0f6b5c" strokeWidth="5" strokeLinecap="round" /></>
            : offer.has(`${t.col}:${t.row}`)
              ? <g data-aanbod=""><polygon points={plot(t, 0.12)} fill="#f8e3a2" fillOpacity=".85" stroke="#fff" strokeWidth="9" strokeLinejoin="round" /><polygon points={plot(t, 0.12)} fill="none" stroke="#e0a526" strokeWidth="4.5" strokeDasharray="14 7" strokeLinejoin="round" /><path d={plus(t)} stroke="#6b4a05" strokeWidth="5" strokeLinecap="round" /></g>
              : <path d={corners(t, 0.42)} fill="none" stroke="#f3ecdd" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".85" />}
        </g>
      ))}
      {outlined.map(({ id, tile }) => (
        <g key={id} fill="none" strokeLinejoin="round">
          <polygon points={plot(tile, 0.2)} fill={id === selected ? "#d8ebe5" : "#f8e3a2"} fillOpacity=".7" stroke="#fff" strokeWidth="9" />
          <polygon points={plot(tile, 0.2)} stroke={id === selected ? "#0f6b5c" : "#e0a526"} strokeWidth="4.5" strokeDasharray={id === selected ? undefined : "14 7"} />
        </g>
      ))}
    </svg>
  );
});

/** Tegelaanwijzer in de versiermodus. */
export function TileCursor({ districtId, tile, valid }: { districtId: string; tile: Tile; valid: boolean }) {
  const { origin } = layoutOf(districtId), t = { col: origin.col + tile.col, row: origin.row + tile.row }, ink = valid ? "#17795e" : "#ad3a2c", m = project(t.col + 0.5, t.row + 0.5);
  return (
    <svg className="sb-laag" width="10" height="10" aria-hidden="true">
      <polygon points={plot(t, 0, 1)} fill={valid ? "#bfe3cd" : "url(#sb-nee)"} fillOpacity=".7" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <polygon points={plot(t, 0, 1)} fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeDasharray={valid ? undefined : "6 4"} />
      {valid && <path d={`M${m.x - 5} ${m.y}h10M${m.x} ${m.y - 5}v10`} stroke={ink} strokeWidth="2.6" strokeLinecap="round" />}
    </svg>
  );
}

/** Routelijn over de echte plekken van de gebouwen. De dikte volgt de zoom via --sb-dik. */
export function RouteLine({ points }: { points: { x: number; y: number }[] }) {
  if (points.length < 2) return null;
  const d = points.map((p, i) => {
    if (!i) return `M${p.x} ${p.y}`;
    const a = points[i - 1], lift = Math.min(150, 24 + Math.hypot(p.x - a.x, p.y - a.y) * 0.16);
    return `Q${(a.x + p.x) / 2} ${(a.y + p.y) / 2 - lift} ${p.x} ${p.y}`;
  }).join("");
  return (
    <svg className="sb-laag sb-route" width="10" height="10" aria-hidden="true" fill="none" strokeLinecap="round">
      <path d={d} stroke="#fff" className="sb-route-rand" /><path d={d} stroke="#0f6b5c" className="sb-route-lijn" />
      {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} className="sb-route-halte" fill={i ? "#fff" : "#0f6b5c"} stroke="#0f6b5c" />)}
    </svg>
  );
}
