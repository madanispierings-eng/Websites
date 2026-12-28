import { memo } from "react";
import { pts } from "@/components/city/art/iso";
import { allLayouts, DISTRICT_SIZE, layoutOf, project, type DistrictLayout } from "@/lib/city/map";
import { hash, loops, outline, poly, quayWalls, seedOf, shoreline, smooth, WATER_Z, type Pt } from "./geometry";

/** Gedeelde patronen; elk patroon ligt in het isometrische vlak. */
export function SceneDefs() {
  const iso = "matrix(32 16 -32 16 0 0)";
  return (
    <defs>
      <pattern id="sb-klinker" width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <path d="M0 0H.5M0 .125H.5M0 .25H.5M0 .375H.5M.12 0V.125M.37 0V.125M.24 .125V.25M.49 .125V.25M.12 .25V.375M.37 .25V.375M.24 .375V.5M.49 .375V.5" stroke="#a98e76" strokeWidth=".018" fill="none" />
      </pattern>
      <pattern id="sb-waaier" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <path d="M0 .5A.5 .5 0 0 1 1 .5M.16 .5A.34 .34 0 0 1 .84 .5M.33 .5A.17 .17 0 0 1 .67 .5M-.5 1A.5 .5 0 0 1 .5 1A.5 .5 0 0 1 1.5 1M-.34 1A.34 .34 0 0 1 .34 1M.66 1A.34 .34 0 0 1 1.34 1M-.17 1A.17 .17 0 0 1 .17 1M.83 1A.17 .17 0 0 1 1.17 1" stroke="#c9b799" strokeWidth=".028" fill="none" />
      </pattern>
      <pattern id="sb-steen" width="1" height=".5" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <path d="M0 0H1M0 .25H1M.3 0V.25M.8 .25V.5" stroke="#a89a86" strokeWidth=".025" fill="none" />
      </pattern>
      <pattern id="sb-muur-l" width="12" height="6" patternUnits="userSpaceOnUse" patternTransform="skewY(26.565)">
        <path d="M0 0H12M0 3H12M3 0V3M9 3V6" stroke="#6f3a2c" strokeWidth=".7" fill="none" />
      </pattern>
      <pattern id="sb-muur-r" width="12" height="6" patternUnits="userSpaceOnUse" patternTransform="skewY(-26.565)">
        <path d="M0 0H12M0 3H12M3 0V3M9 3V6" stroke="#5b2e24" strokeWidth=".7" fill="none" />
      </pattern>
      <pattern id="sb-nee" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V14M0 0H14" stroke="#ad3a2c" strokeWidth="3" />
      </pattern>
      <pattern id="sb-ja" width="16" height="8" patternUnits="userSpaceOnUse" patternTransform="skewY(26.565)">
        <circle cx="4" cy="4" r="1.5" fill="#fff" />
      </pattern>
    </defs>
  );
}

/** Ondiep water rond een wijk; ligt onder al het land, zodat buurwijken er niet door bedekt raken. */
export const Shallows = memo(function Shallows({ districtId }: { districtId: string }) {
  const { grid } = layoutOf(districtId), wet = (c: number, r: number) => "wb".includes(grid[r]?.[c] ?? "x");
  const land = outline(loops((c, r) => !!grid[r]?.[c] && !wet(c, r))) + shoreline(districtId);
  // De buitenste twee rijen (of kolommen) zijn open water; alleen de gracht zelf is dieper van kleur.
  const south = grid[DISTRICT_SIZE - 1].startsWith("ww"), canal = (c: number, r: number) => wet(c, r) && (south ? r : c) < DISTRICT_SIZE - 2;
  return (
    <svg className="sb-laag" width="10" height="10" aria-hidden="true">
      <g fill="none" strokeLinejoin="round"><path d={land} stroke="#6cb2bc" strokeWidth="104" /><path d={land} stroke="#7dbfc6" strokeWidth="56" /></g>
      <path d={outline(loops(canal))} fill="#57a0ad" />
    </svg>
  );
});

const inBox = (c: number, r: number) => c >= 0 && r >= 0 && c < DISTRICT_SIZE && r < DISTRICT_SIZE;

/** Graspollen en bloemetjes in enkele samengevoegde paden: veel detail, weinig elementen. */
function meadow({ id, grid }: DistrictLayout) {
  const seed = seedOf(id);
  let dark = "", light = "", white = "", yellow = "";
  grid.forEach((line, r) => [...line].forEach((k, c) => {
    if (!".tP".includes(k)) return;
    for (let i = 0; i < 3; i++) {
      const h = hash(seed, c, r, i);
      if (h > 0.62) continue;
      const p = project(c + hash(c, r, i, 1), r + hash(c, r, i, 2));
      const x = p.x.toFixed(1), y = p.y.toFixed(1);
      if (h < 0.24) dark += `M${x} ${y}l-2-4M${x} ${y}l.4-5M${x} ${y}l2.6-3.6`;
      else if (h < 0.46) light += `M${x} ${y}l-1.6-3.2M${x} ${y}l1.8-3`;
      else if (k !== "P") { const d = `M${x} ${y}h0m5 2h0m-3 3h0`; if (h < 0.54) white += d; else yellow += d; }
    }
  }));
  return { dark, light, white, yellow };
}

/** Vaste ondergrond van één geopende wijk. Verandert nooit, dus één keer getekend. */
export const DistrictTerrain = memo(function DistrictTerrain({ districtId }: { districtId: string }) {
  const layout = layoutOf(districtId), { grid } = layout, seed = seedOf(districtId);
  const kind = (c: number, r: number) => (inBox(c, r) ? grid[r][c] : "");
  const land = outline(loops((c, r) => !["", "w", "b"].includes(kind(c, r))), 0) + shoreline(districtId);
  const streets = loops((c, r) => kind(c, r) === "r");
  const square = loops((c, r) => ["p", "A", "M"].includes(kind(c, r)));
  const quay = loops((c, r) => kind(c, r) === "q");
  const walls = quayWalls(districtId);
  const m = meadow(layout);
  const clip = `sb-land-${districtId}`;
  const patches = Array.from({ length: 34 }, (_, i) => {
    const c = hash(seed, i, 5) * 24, r = hash(seed, i, 6) * 24, s = 1 + hash(seed, i, 7) * 2.4;
    const ring: Pt[] = Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * Math.PI * 2, d = s * (0.65 + 0.5 * hash(seed, i, k)); return [c + Math.cos(a) * d, r + Math.sin(a) * d]; });
    return { d: smooth(ring), fill: ["#99ba79", "#b1cd8f", "#9dbf7a", "#abc786"][i % 4] };
  });
  const box = { a: project(0, DISTRICT_SIZE).x, w: DISTRICT_SIZE * 64 };
  return (
    <svg className="sb-laag" width={box.w} height={box.w / 2} style={{ left: 0, top: 0 }} aria-hidden="true">
      <g fill="#7d7a5c">
        {[12, 10.5, 9, 7.5, 6, 4.5, 3, 1.5].map((y) => <path key={y} d={land} transform={`translate(0 ${y})`} fill={y === 12 ? "#6a6850" : undefined} />)}
      </g>
      <clipPath id={clip}><path d={land} /></clipPath>
      <path d={land} fill="none" stroke="#bcd69d" strokeWidth="3" /><path d={land} fill="#a5c484" />
      <g clipPath={`url(#${clip})`}>
        {patches.map((p, i) => <path key={i} d={p.d} fill={p.fill} />)}
      </g>
      <g className="sb-fijn" fill="none" strokeLinecap="round">
        <path d={m.dark} stroke="#7fa35f" strokeWidth="1.3" />
        <path d={m.light} stroke="#c3da9f" strokeWidth="1.3" />
        <path d={m.white} stroke="#fbf6e8" strokeWidth="2.4" />
        <path d={m.yellow} stroke="#e9c04c" strokeWidth="2.4" />
      </g>

      {/* Straten: stoeprand, stoep en klinkers */}
      <path d={outline(streets, 0.12, -0.05)} fill="#8fa873" />
      <path d={outline(streets, 0.12)} fill="#e7dfd1" />
      <path d={outline(streets, 0.12, 0.17)} fill="#b7a48d" />
      <path d={outline(streets, 0.12, 0.2)} fill="#cdb69d" />
      <path className="sb-fijn" d={outline(streets, 0.12, 0.2)} fill="url(#sb-klinker)" />

      {square.length > 0 && <>
        <path d={outline(square, 0.2, -0.04)} fill="#8fa873" />
        <path d={outline(square, 0.2)} fill="#c8b495" />
        <path d={outline(square, 0.18, 0.1)} fill="#e6dccb" />
        <path className="sb-fijn" d={outline(square, 0.18, 0.1)} fill="url(#sb-waaier)" />
        <path d={outline(square, 0.1, 0.42)} fill="none" stroke="#b98f72" strokeWidth="4" />
        <path d={outline(square, 0.1, 0.55)} fill="none" stroke="#f3ecdd" strokeWidth="2" />
        <Rosette c={12.5} r={17.6} />
      </>}

      {quay.length > 0 && <>
        <path d={outline(quay)} fill="#c6b9a5" />
        <path className="sb-fijn" d={outline(quay)} fill="url(#sb-steen)" />
        {/* Tramsporen over de havenstraat */}
        <TramRails />
      </>}

      {walls.map(({ a, b, side }, i) => {
        const cap: Pt = side === "l" ? [0, -0.16] : [-0.16, 0], shade: Pt = side === "l" ? [0, 0.5] : [0.5, 0];
        return (
          <g key={i}>
            <polygon fillOpacity=".2" fill="#17424f" points={pts([...a, WATER_Z], [...b, WATER_Z], [b[0] + shade[0], b[1] + shade[1], WATER_Z], [a[0] + shade[0], a[1] + shade[1], WATER_Z])} />
            <polygon fill={side === "l" ? "#a2604a" : "#824534"} points={pts([...a, 0], [...b, 0], [...b, WATER_Z], [...a, WATER_Z])} />
            <polygon className="sb-fijn" fill={`url(#sb-muur-${side})`} points={pts([...a, 0], [...b, 0], [...b, WATER_Z], [...a, WATER_Z])} />
            <polygon fill="#4f6b5a" fillOpacity=".75" points={pts([...a, WATER_Z + 2.5], [...b, WATER_Z + 2.5], [...b, WATER_Z], [...a, WATER_Z])} />
            <polygon fill="#e4dac8" points={pts([...a, 0], [...b, 0], [b[0] + cap[0], b[1] + cap[1], 0], [a[0] + cap[0], a[1] + cap[1], 0])} />
            <polygon fill={side === "l" ? "#b7a994" : "#9c8f7c"} points={pts([...a, 0], [...b, 0], [...b, -2.6], [...a, -2.6])} />
          </g>
        );
      })}
    </svg>
  );
});

/** Windroos van natuursteen midden op het plein. */
function Rosette({ c, r }: { c: number; r: number }) {
  const ring = (d: number): Pt[] => Array.from({ length: 28 }, (_, i) => [c + Math.cos((i / 14) * Math.PI) * d, r + Math.sin((i / 14) * Math.PI) * d]);
  const star = (long: number, short: number, turn: number): Pt[] => Array.from({ length: 8 }, (_, i) => { const a = turn + (i / 4) * Math.PI, d = i % 2 ? short : long; return [c + Math.cos(a) * d, r + Math.sin(a) * d]; });
  return (
    <g>
      <path d={poly(ring(1.35))} fill="#b98f72" />
      <path d={poly(ring(1.24))} fill="#efe6d5" />
      <path d={poly(ring(0.98))} fill="none" stroke="#cbb694" strokeWidth="2" />
      <path d={poly(star(0.95, 0.24, Math.PI / 4))} fill="#d2bd9c" />
      <path d={poly(star(1.2, 0.28, 0))} fill="#7fa595" />
      <path d={poly(ring(0.2))} fill="#e0a526" />
    </g>
  );
}

function TramRails() {
  const line = (row: number) => pts([0.4, row, 0], [23.6, row, 0]);
  return (
    <g fill="none">
      {[20.32, 20.72].map((row) => <g key={row}><polyline points={line(row)} stroke="#a3917c" strokeWidth="5" /><polyline points={line(row)} stroke="#6f7678" strokeWidth="1.8" /></g>)}
    </g>
  );
}

/** Toekomstige wijk: een vaag eilandje in het water. */
export const DistantIsland = memo(function DistantIsland({ districtId, active }: { districtId: string; active: boolean }) {
  const seed = seedOf(districtId);
  const ring = (scale: number): Pt[] => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, d = scale * (8.2 + 2.6 * hash(seed, i)); return [12 + Math.cos(a) * d, 12 + Math.sin(a) * d]; });
  const trees = Array.from({ length: 15 }, (_, i) => { const a = hash(seed, i, 1) * 6.28, d = 1 + hash(seed, i, 2) * 6; return project(12 + Math.cos(a) * d, 12 + Math.sin(a) * d); }).sort((a, b) => a.y - b.y);
  return (
    <svg className="sb-laag" width="1536" height="768" aria-hidden="true">
      <path d={smooth(ring(1.12))} fill="#7cbcc4" fillOpacity=".45" />
      <path d={smooth(ring(1))} fill={active ? "#a9cfa9" : "#87c2c5"} stroke="#d3ebe8" strokeWidth={active ? 5 : 2.5} strokeDasharray="10 9" strokeLinecap="round" />
      <path d={smooth(ring(0.62))} fill="#93cac9" />
      {trees.map((t, i) => (
        <g key={i} transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})`} fill={i % 3 ? "#78b6b6" : "#82bdb9"}>
          <rect x="-1.5" y="-10" width="3" height="10" /><ellipse cy="-20" rx="14" ry="13" /><ellipse cx="8" cy="-14" rx="9" ry="8" />
        </g>
      ))}
    </svg>
  );
});

/** Loopbruggen tussen geopende buurwijken. */
export const DistrictLinks = memo(function DistrictLinks({ open }: { open: string[] }) {
  const list = allLayouts().filter((l) => open.includes(l.id));
  const score = (k: string) => ({ r: 3, ".": 1, p: 3, q: 2 })[k] ?? -9;
  const step = DISTRICT_SIZE + 2;
  const links = list.flatMap((a) => list.flatMap((b) => {
    const dc = b.origin.col - a.origin.col, dr = b.origin.row - a.origin.row;
    if (!((dc === step && dr === 0) || (dr === step && dc === 0))) return [];
    let best = { k: -1, s: 0 };
    for (let k = 1; k < DISTRICT_SIZE - 1; k++) {
      const s = dc ? score(a.grid[k][23]) + score(b.grid[k][0]) : score(a.grid[23][k]) + score(b.grid[0][k]);
      if (s > best.s) best = { k, s };
    }
    if (best.k < 0) return [];
    const at = (s: number, side: number): Pt => (dc ? [a.origin.col + 23.5 + s, a.origin.row + best.k + side] : [a.origin.col + best.k + side, a.origin.row + 23.5 + s]);
    return [{ key: `${a.id}-${b.id}`, at }];
  }));
  return (
    <svg className="sb-laag" width="10" height="10" aria-hidden="true">
      {links.map(({ key, at }) => {
        const strip = (s0: number, s1: number, a: number, b: number, z = 0) => pts([...at(s0, a), z], [...at(s1, a), z], [...at(s1, b), z], [...at(s0, b), z]);
        return (
          <g key={key}>
            {[1.2, 1.9].map((s) => [0.25, 0.75].map((w) => <polyline key={`${s}${w}`} points={pts([...at(s, w), 0], [...at(s, w), WATER_Z])} stroke="#6b4e39" strokeWidth="4" />))}
            <polygon points={strip(0.3, 2.7, 0.15, 0.85, -4)} fill="#7d5c43" />
            <polygon points={strip(0.3, 2.7, 0.15, 0.85)} fill="#b58d68" />
            {Array.from({ length: 11 }, (_, i) => <polyline key={i} points={pts([...at(0.5 + i * 0.2, 0.15), 0], [...at(0.5 + i * 0.2, 0.85), 0])} stroke="#94704f" strokeWidth="1.3" />)}
            {[0.15, 0.85].map((w) => <polyline key={w} points={pts([...at(0.35, w), 9], [...at(2.65, w), 9])} stroke="#f3ecdd" strokeWidth="2.2" />)}
            {[0.15, 0.85].map((w) => [0.4, 1.1, 1.9, 2.6].map((s) => <polyline key={`${w}${s}`} points={pts([...at(s, w), 0], [...at(s, w), 9])} stroke="#f3ecdd" strokeWidth="1.8" />))}
          </g>
        );
      })}
    </svg>
  );
});
