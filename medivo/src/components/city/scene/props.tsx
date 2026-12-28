import type { ReactNode } from "react";
import { Box, Cylinder, Gable, Poly, pt, pts, type P3, type Shades } from "@/components/city/art/iso";
import type { RouteRecord } from "@/lib/city/types";
import { project } from "@/lib/city/map";
import { hash, WATER_Z, type Bridge } from "./geometry";
import { Sprite } from "./sprites";

/** Vaste aankleding van de stad: groen, grachtenhuizen, halte, bruggen en mijlpalen. */
const at = (c: number, r: number, z = 0) => { const p = project(c, r, z); return `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`; };
const line = (...p: P3[]) => pts(...p);

/** Slagschaduw naar rechts, als doorschijnende vulling: een losse opacity-groep maakt de kaart trager. */
const GroundShadow = ({ c, r, w, d, h }: { c: number; r: number; w: number; d: number; h: number }) => {
  const s = Math.min(1.2, h / 70);
  return <Poly fill="rgba(18,38,58,.14)" p={[[c + w, r, 0], [c + w + s, r + s * 0.15, 0], [c + w + s, r + d + s * 0.15, 0], [c + w, r + d, 0]]} />;
};
const STEEL: Shades = { top: "#4a5b63", left: "#33444d", right: "#263740" };
const COPPER: Shades = { top: "#7db7a0", left: "#5e9c86", right: "#4a8270" };
const STONE: Shades = { top: "#efe7d8", left: "#d9cdb8", right: "#bdb09b" };
const WOOD: Shades = { top: "#c0946c", left: "#a07650", right: "#835d3d" };
const BRICK: Shades = { top: "#bd6d53", left: "#a8573f", right: "#874330" };
const GLASS: Shades = { top: "#d3ebe8", left: "#a9d2d2", right: "#8bbcc0" };

/* ---- Groen ---- */

/** Beplanting van één boomtegel. */
export function Green({ c, r, seed }: { c: number; r: number; seed: number }) {
  const h = hash(seed, c, r, 1), dx = 0.3 + hash(seed, c, r, 2) * 0.4, dy = 0.3 + hash(seed, c, r, 3) * 0.4;
  if (h > 0.86) return <g>{[[0.3, 0.35], [0.72, 0.3], [0.45, 0.75]].map(([x, y], i) => <Sprite key={i} name={i === 1 ? "bloesem" : "struik"} c={c + x} r={r + y} />)}</g>;
  const kind = h < 0.34 ? "plataan" : h < 0.56 ? "linde" : h < 0.7 ? "iep" : "populier";
  return (
    <g>
      <Sprite name={kind} c={c + dx} r={r + dy} scale={0.86 + hash(seed, c, r, 4) * 0.3} />
      {h > 0.2 && h < 0.5 && <Sprite name="struik" c={c + 1 - dx * 0.4} r={r + 0.85} scale={0.8} />}
    </g>
  );
}

/* ---- Grachtenhuizen ---- */

const FRONTS: Shades[] = [
  BRICK, { top: "#9a5442", left: "#8c4535", right: "#6f3427" }, { top: "#cf8a66", left: "#bd7551", right: "#9b5c3e" },
  { top: "#efe6d2", left: "#e6dac2", right: "#c9bb9f" }, { top: "#85574a", left: "#6f463c", right: "#57352d" }, { top: "#c7a57c", left: "#b78f64", right: "#94714c" },
];
const ROOFS: Shades[] = [{ top: "#b5694c", left: "#a35a40", right: "#8a4833" }, { top: "#6b7780", left: "#56626b", right: "#434e56" }];
/** Topgevels als (breedte 0..1, hoogte 0..1). */
const GABLES: [number, number][][] = [
  [[0, 0], [0, 0.2], [0.14, 0.2], [0.14, 0.42], [0.27, 0.42], [0.27, 0.64], [0.39, 0.64], [0.39, 1], [0.61, 1], [0.61, 0.64], [0.73, 0.64], [0.73, 0.42], [0.86, 0.42], [0.86, 0.2], [1, 0.2], [1, 0]],
  [[0, 0], [0, 0.12], [0.08, 0.16], [0.17, 0.3], [0.21, 0.52], [0.27, 0.72], [0.37, 0.84], [0.42, 0.96], [0.5, 1], [0.58, 0.96], [0.63, 0.84], [0.73, 0.72], [0.79, 0.52], [0.83, 0.3], [0.92, 0.16], [1, 0.12], [1, 0]],
  [[0, 0], [0, 0.14], [0.2, 0.24], [0.26, 0.34], [0.26, 0.8], [0.22, 0.86], [0.5, 1.02], [0.78, 0.86], [0.74, 0.8], [0.74, 0.34], [0.8, 0.24], [1, 0.14], [1, 0]],
];

function House({ c, r, facing, slot, seed }: { c: number; r: number; facing: "l" | "r"; slot: 0 | 1; seed: number }) {
  const h = (n: number) => hash(seed, c, r, slot, n);
  const w = 0.49, u0 = slot * 0.5 + 0.005, tall = 36 + Math.round(h(1) * 4) * 4, top = 17, front = 0.94, deep = 0.86;
  const p = (u: number, d: number, z: number): P3 => (facing === "l" ? [c + u0 + u * w, r + front - d, z] : [c + front - d, r + 1 - u0 - u * w, z]);
  const wall = FRONTS[Math.floor(h(2) * FRONTS.length)], roof = ROOFS[h(3) > 0.45 ? 0 : 1], face = facing === "l" ? wall.left : wall.right;
  const light = wall === FRONTS[3], trim = light ? "#a8573f" : "#f3ecdd";
  const pane = (a: number, b: number, z0: number, z1: number) => `M${pt(p(a, 0, z0))}L${pt(p(b, 0, z0))}L${pt(p(b, 0, z1))}L${pt(p(a, 0, z1))}Z`;
  const rows = tall > 42 ? [16, 28, 40] : [16, 28];
  const windows = rows.flatMap((z) => [[0.13, 0.42], [0.58, 0.87]].map(([a, b]) => [a, b, z, z + 8] as const));
  const gable = GABLES[Math.floor(h(4) * 3)];
  const near = facing === "l" ? 1 : 0;
  return (
    <g>
      <Poly p={[p(near, 0, 0), p(near, deep, 0), p(near, deep, tall), p(near, 0, tall)]} fill={facing === "l" ? wall.right : wall.left} />
      <Poly p={[p(1 - near, 0, tall), p(1 - near, deep, tall), p(0.5, deep, tall + top - 3), p(0.5, 0, tall + top - 3)]} fill={roof.top} />
      <Poly p={[p(near, 0, tall), p(near, deep, tall), p(0.5, deep, tall + top - 3), p(0.5, 0, tall + top - 3)]} fill={facing === "l" ? roof.right : roof.left} />
      <Box {...chimney(p(0.5, deep * 0.7, 0))} z={tall + top - 9} h={11} shades={BRICK} />
      <polygon points={pts(p(0, 0, 0), ...gable.map(([u, z]) => p(u, 0, tall + z * top)), p(1, 0, 0))} fill={face} />
      <polyline points={pts(...gable.map(([u, z]) => p(u, 0, tall + z * top)))} fill="none" stroke={trim} strokeWidth="1.7" strokeLinejoin="round" />
      <Poly p={[p(0, 0, 0), p(1, 0, 0), p(1, 0, 3), p(0, 0, 3)]} fill="#6f6a63" />
      <path d={windows.map(([a, b, z0, z1]) => pane(a - 0.035, b + 0.035, z0 - 1, z1 + 1)).join("") + pane(0.4, 0.6, tall + 4, tall + 10) + pane(0.09, 0.4, 0, 12.5) + pane(0.54, 0.9, 3.4, 12)} fill={trim} />
      <path d={windows.map(([a, b, z0, z1]) => pane(a, b, z0, z1)).join("") + pane(0.43, 0.57, tall + 5, tall + 9) + pane(0.58, 0.86, 4.4, 11)} fill="#2f4b5a" />
      <path className={h(5) > 0.4 ? "sb-raam" : undefined} style={{ animationDelay: `${-h(6) * 14}s` }} d={pane(windows[Math.floor(h(7) * windows.length)][0], windows[Math.floor(h(7) * windows.length)][1], windows[Math.floor(h(7) * windows.length)][2], windows[Math.floor(h(7) * windows.length)][3]) + (h(8) > 0.5 ? pane(0.58, 0.86, 4.4, 11) : "")} fill="#f6d98c" />
      <path className="sb-fijn" d={windows.map(([a, b, z0]) => `M${pt(p((a + b) / 2, 0, z0))}L${pt(p((a + b) / 2, 0, z0 + 8))}M${pt(p(a, 0, z0 + 5))}L${pt(p(b, 0, z0 + 5))}`).join("")} stroke={trim} strokeWidth=".9" />
      <path d={pane(0.13, 0.36, 0, 9.5)} fill={["#1f5a4d", "#7d2f2a", "#24425c"][Math.floor(h(9) * 3)]} /><path d={pane(0.13, 0.36, 10, 11.6)} fill="#2f4b5a" />
    </g>
  );
}
const chimney = ([c, r]: P3) => ({ c: c - 0.06, r: r - 0.06, w: 0.12, d: 0.12 });

export function HousePair({ c, r, facing, seed }: { c: number; r: number; facing: "l" | "r"; seed: number }) {
  return (
    <g>
      <GroundShadow c={c} r={r + 0.08} w={1} d={0.86} h={52} />
      {(facing === "l" ? ([0, 1] as const) : ([1, 0] as const)).map((slot) => <House key={slot} c={c} r={r} facing={facing} slot={slot} seed={seed} />)}
    </g>
  );
}

/* ---- Straatmeubilair ---- */

export const Lantern = ({ c, r }: { c: number; r: number }) => <Sprite name="lantaarn" c={c} r={r} />;
export const Bollard = ({ c, r }: { c: number; r: number }) => <Sprite name="bolder" c={c} r={r} />;
export function Bench({ c, r }: { c: number; r: number }) {
  return <g><Box c={c} r={r} w={0.1} d={0.26} h={5} shades={STEEL} /><Box c={c + 0.72} r={r} w={0.1} d={0.26} h={5} shades={STEEL} /><Box c={c - 0.04} r={r - 0.02} w={0.9} d={0.05} z={7} h={5} shades={WOOD} /><Box c={c - 0.04} r={r} w={0.9} d={0.3} z={5} h={1.8} shades={WOOD} /></g>;
}
const figure = (coat: string, dark: string, legs: string, hair: string, skin: string) => (
  <>
    <ellipse cx="2" cy=".4" rx="5" ry="2.1" fill="#12263a" fillOpacity=".18" />
    <path d="M-2.6-7H-.3V0H-2.6ZM.4-7H2.7V0H.4Z" fill={legs} /><path d="M-3.8-15.5Q0-18.6 3.8-15.5L3.3-6H-3.3Z" fill={coat} /><path d="M.8-17Q3-16.8 3.8-15.5L3.3-6H.8Z" fill={dark} />
    <circle cy="-20" r="3.3" fill={skin} /><path d="M-3.5-19.8Q-3.6-24.2 0-24.2Q3.6-24.2 3.5-19.8Q1-22 -3.5-19.8Z" fill={hair} />
  </>
);
export const Patient = ({ c, r }: { c: number; r: number }) => (
  <g transform={`${at(c, r)} scale(1.15)`}>{figure("#e0a526", "#c1890f", "#40566b", "#5b3a29", "#e2b08f")}<path d="M3.6-6.6h5.2v5H3.6Z" fill="#7d3d30" /><path d="M4.8-6.6V-8.2H7.6V-6.6" fill="none" stroke="#7d3d30" /></g>
);

/** Tramhalte met de haltebordjes van voltooide patiëntenroutes. Goud op een route geeft het dak een gouden rand. */
export function TramStop({ c, r, routes }: { c: number; r: number; routes: RouteRecord[] }) {
  const gold = routes.some((x) => x.medal === "goud");
  const plate = { goud: "#e0a526", zilver: "#b9c4c9", brons: "#b9774a" };
  return (
    <g>
      <GroundShadow c={c} r={r} w={1.9} d={0.6} h={26} />
      <Box c={c - 0.1} r={r - 0.04} w={2.9} d={0.86} h={2} shades={STONE} />
      <Box c={c} r={r + 0.02} w={1.9} d={0.06} z={2} h={24} shades={GLASS} />
      {[0, 0.92, 1.84].map((u) => <Box key={u} c={c + u} r={r} w={0.06} d={0.08} z={2} h={24} shades={STEEL} />)}
      <g transform={`translate(${project(0.35, 0.22, 2).x} ${project(0.35, 0.22, 2).y})`}><Bench c={c} r={r} /></g>
      <Box c={c + 1.84} r={r + 0.55} w={0.06} d={0.06} z={2} h={24} shades={STEEL} /><Box c={c} r={r + 0.55} w={0.06} d={0.06} z={2} h={24} shades={STEEL} />
      <Box c={c - 0.12} r={r - 0.1} w={2.14} d={0.84} z={26} h={3.4} shades={COPPER} />
      {gold && <>
        <Poly p={[[c - 0.12, r + 0.74, 26.6], [c + 2.02, r + 0.74, 26.6], [c + 2.02, r + 0.74, 29.4], [c - 0.12, r + 0.74, 29.4]]} fill="#e0a526" />
        <Poly p={[[c + 2.02, r + 0.74, 26.6], [c + 2.02, r - 0.1, 26.6], [c + 2.02, r - 0.1, 29.4], [c + 2.02, r + 0.74, 29.4]]} fill="#bd8715" />
        <g transform={at(c + 0.95, r + 0.3, 29)}><path d="M-1 0V-6H1V0Z" fill="#bd8715" /><circle cy="-9" r="4.6" fill="#e0a526" /><circle cx="-1.3" cy="-10.4" r="1.7" fill="#f6dc96" /></g>
      </>}
      <g transform={at(c + 2.3, r + 0.5, 2)}>
        <path d="M-.9 0V-34H.9V0Z" fill="#33444d" /><rect x="-7" y="-46" width="14" height="13" rx="2.5" fill="#0f6b5c" /><path d="M-4-36.5V-41.5Q-4-43 0-43Q4-43 4-41.5V-36.5ZM-3-35.6H3" fill="#fff" stroke="#fff" strokeWidth="1" /><path d="M-2.8-39H2.8" stroke="#0f6b5c" strokeWidth="2.4" />
      </g>
      {routes.slice(0, 8).map((x, i) => (
        <g key={x.routeId} transform={at(c + 2.9 + i * 0.34, r + 0.5)}>
          <ellipse cx="2" cy=".5" rx="5" ry="2" fill="#12263a" fillOpacity=".16" /><path d="M-.8 0V-22H.8V0Z" fill="#33444d" />
          <circle cy="-26" r="6" fill={plate[x.medal]} /><circle cy="-26" r="4.1" fill="#fff" /><path d={["M-2-26H2M0-28V-24", "M-2-27.4L0-24.4L2-27.4", "M-2-24.6L0-28L2-24.6", "M-2-27.5H2M-2-24.6H2"][Math.floor(hash([...x.routeId].reduce((n, k) => n + k.charCodeAt(0), 0)) * 4)]} stroke="#12263a" strokeWidth="1.3" fill="none" />
        </g>
      ))}
    </g>
  );
}

/* ---- Bruggen ---- */

const bridgePoint = (b: Bridge) => (s: number, side: number, z: number): P3 => {
  const up = z + b.rise * Math.sin(Math.PI * Math.min(1, Math.max(0, s / b.len)));
  return b.along === "c" ? [b.c + s, b.r + side, up] : [b.c + side, b.r + s, up];
};
const steps = (b: Bridge) => Array.from({ length: 13 }, (_, i) => (i / 12) * b.len);
function Rail({ b, side }: { b: Bridge; side: number }) {
  const p = bridgePoint(b), s = steps(b);
  return (
    <g fill="none" stroke="#f6f0e3">
      <polyline points={line(...s.map((x) => p(x, side, 9)))} strokeWidth="2.2" /><polyline points={line(...s.map((x) => p(x, side, 5)))} strokeWidth="1" />
      <path d={s.filter((_, i) => i % 2 === 0).map((x) => `M${pt(p(x, side, 0))}L${pt(p(x, side, 9))}`).join("")} strokeWidth="1.5" />
    </g>
  );
}
export function BridgeDeck({ b }: { b: Bridge }) {
  const p = bridgePoint(b), s = steps(b), strip = (a: number, z: number) => line(...s.map((x) => p(x, a, 0)), ...[...s].reverse().map((x) => p(x, z, 0)));
  return (
    <g>
      <polygon points={strip(0, 1)} fill="#e7dfd1" /><polygon points={strip(0.18, 0.82)} fill="#cdb69d" />
      <path className="sb-fijn" d={s.map((x) => `M${pt(p(x, 0.18, 0))}L${pt(p(x, 0.82, 0))}`).join("")} stroke="#a98e76" strokeWidth="1" />
      <Rail b={b} side={0.03} />
    </g>
  );
}
/** Voorkant met gemetselde boog; door de opening blijft het water (en een bootje) zichtbaar. */
export function BridgeFront({ b }: { b: Bridge }) {
  const p = bridgePoint(b), s = steps(b), flat = (x: number, z: number): P3 => (b.along === "c" ? [b.c + x, b.r + 1, z] : [b.c + 1, b.r + x, z]);
  const a0 = 0.32, a1 = b.len - 0.32, arch = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return flat(a0 + (a1 - a0) * t, WATER_Z + (b.rise + 7) * Math.sin(Math.PI * t) ** 0.7); });
  const wall = b.along === "c" ? "#a8573f" : "#874330";
  return (
    <g>
      <polygon points={line(...s.map((x) => p(x, 1, 0)), flat(b.len, WATER_Z), ...[...arch].reverse(), flat(0, WATER_Z))} fill={wall} />
      <polyline points={line(...arch)} fill="none" stroke="#e4dac8" strokeWidth="2.4" />
      <polygon points={line(...s.map((x) => p(x, 1, 0)), ...[...s].reverse().map((x) => p(x, 1, -2.4)))} fill="#d9cdb8" />
      <Rail b={b} side={0.97} />
    </g>
  );
}

/* ---- Vaartuigen, tram en fietsers (sjablonen; de beweging zit in ambient.ts) ---- */

export function Boat({ along }: { along: "c" | "r" }) {
  const p = (s: number, side: number, z: number): P3 => (along === "c" ? [s, side, z + WATER_Z] : [side, s, z + WATER_Z]);
  const hull = (k: number, z: number): P3[] => [p(-0.95 * k, 0, z), p(-0.6 * k, -0.27 * k, z), p(0.6 * k, -0.27 * k, z), p(0.95 * k, 0, z), p(0.6 * k, 0.27 * k, z), p(-0.6 * k, 0.27 * k, z)];
  const low = hull(0.92, 0), top = hull(1, 6);
  return (
    <g>
      <polygon points={pts(...hull(1.14, 0))} fill="#cfe9e7" fillOpacity=".55" />
      <polygon points={pts(low[3], low[4], top[4], top[3])} fill={along === "c" ? "#143a45" : "#1d4d59"} /><polygon points={pts(low[4], low[5], top[5], top[4])} fill={along === "c" ? "#1d4d59" : "#143a45"} /><polygon points={pts(low[5], low[0], top[0], top[5])} fill="#1d4d59" />
      <polygon points={pts(...top)} fill="#c0946c" /><polygon points={pts(...top)} fill="none" stroke="#f3ecdd" strokeWidth="1.6" strokeLinejoin="round" />
      {along === "c" ? <Box c={-0.5} r={-0.18} w={0.9} d={0.36} z={WATER_Z + 6} h={7} shades={GLASS} /> : <Box c={-0.18} r={-0.5} w={0.36} d={0.9} z={WATER_Z + 6} h={7} shades={GLASS} />}
      {along === "c" ? <Box c={-0.54} r={-0.21} w={0.98} d={0.42} z={WATER_Z + 13} h={1.6} shades={{ top: "#f6f0e3", left: "#e0d5c1", right: "#c9bca5" }} /> : <Box c={-0.21} r={-0.54} w={0.42} d={0.98} z={WATER_Z + 13} h={1.6} shades={{ top: "#f6f0e3", left: "#e0d5c1", right: "#c9bca5" }} />}
    </g>
  );
}
/** Afgemeerd zeilbootje. */
export function SailBoat({ c, r, hue }: { c: number; r: number; hue: string }) {
  return (
    <g transform={at(c, r, WATER_Z)}>
      <path d="M-24 0Q0 13 25-1L20 5Q0 15-19 5Z" fill="#cfe9e7" fillOpacity=".6" /><path d="M-22-6Q0 3 24-7L17 2Q0 9-16 2Z" fill="#f3ecdd" /><path d="M-20-2.4Q0 6 21-3L17 2Q0 9-16 2Z" fill={hue} /><path d="M-22-6Q0-12 24-7Q0 3-22-6Z" fill="#b58d68" />
      <path d="M-1-5V-54H.6V-5Z" fill="#7b5a41" /><path d="M2-50Q17-30 19-13L2-10Z" fill="#fbf6ea" /><path d="M-3-46Q-13-26-15-12L-3-11Z" fill="#e6dac2" /><path d="M.4-54L8-51L.4-48Z" fill={hue} />
    </g>
  );
}
export function RowBoat({ c, r }: { c: number; r: number }) {
  return <g transform={at(c, r, WATER_Z)}><path d="M-17-1Q0 9 18-1Q0 13-17-1Z" fill="#cfe9e7" fillOpacity=".7" /><path d="M-16-6Q0-12 17-6Q12 4 0 4.5Q-12 4-16-6Z" fill="#7d3d30" /><path d="M-13-6Q0-10.5 14-6Q8-1 0-1Q-8-1-13-6Z" fill="#c0946c" /><path d="M-5-8.6L-4-2M5-8.6L5-2" stroke="#7d5c43" strokeWidth="1.8" /></g>;
}
export const Ducks = ({ c, r }: { c: number; r: number }) => (
  <g transform={at(c, r, WATER_Z)}>{[[0, 0, 1], [13, 3, 0.7], [20, 0, 0.7]].map(([x, y, s], i) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy="1" rx="8" ry="2.6" fill="#cfe9e7" fillOpacity=".6" /><path d="M-6-1Q-7-5-3-4H2Q2-9 5-9Q8-9 7.4-6L9.6-5L7-4.4Q7 1 0 1Q-5 1-6-1Z" fill={i ? "#c9a25f" : "#8b7355"} />{!i && <path d="M2-4Q2-9 5-9Q8-9 7.4-6L7-4.4Z" fill="#2f6b52" />}</g>
  ))}</g>
);

export function TramCar({ end }: { end: -1 | 0 | 1 }) {
  const a = end < 0 ? -0.78 : -0.66, b = end > 0 ? 0.78 : 0.66, d = 0.27, w = b - a;
  const window = (u0: number, u1: number, z0 = 10, z1 = 18) => <Poly key={u0} p={[[u0, d, z0], [u1, d, z0], [u1, d, z1], [u0, d, z1]]} fill="#2c4a58" />;
  return (
    <g>
      <Poly p={[[a, -d, 0], [b + 0.2, -d + 0.1, 0], [b + 0.2, d + 0.12, 0], [a, d + 0.12, 0]]} fill="rgba(18,38,58,.2)" />
      <Box c={a + 0.1} r={-d + 0.05} w={w - 0.2} d={d * 2 - 0.1} h={3} shades={STEEL} />
      <Box c={a} r={-d} w={w} d={d * 2} z={3} h={7} shades={{ top: "#0f6b5c", left: "#0f6b5c", right: "#0b5145" }} />
      <Box c={a} r={-d} w={w} d={d * 2} z={10} h={11} shades={{ top: "#f3ecdd", left: "#f3ecdd", right: "#d5c9b2" }} />
      {[0, 1, 2].map((i) => window(a + 0.1 + (i * (w - 0.1)) / 3, a + (i * (w - 0.1)) / 3 + (w - 0.1) / 3))}
      <Poly p={[[a, d, 8.6], [b, d, 8.6], [b, d, 10], [a, d, 10]]} fill="#e0a526" />
      {end > 0 && <><Poly p={[[b, d - 0.06, 10], [b, -d + 0.06, 10], [b, -d + 0.06, 18], [b, d - 0.06, 18]]} fill="#2c4a58" /><Poly p={[[b, d - 0.06, 5], [b, d - 0.16, 5], [b, d - 0.16, 7.4], [b, d - 0.06, 7.4]]} fill="#f8e3a2" /><Poly p={[[b, -d + 0.16, 5], [b, -d + 0.06, 5], [b, -d + 0.06, 7.4], [b, -d + 0.16, 7.4]]} fill="#f8e3a2" /></>}
      <Box c={a + 0.12} r={-d + 0.1} w={w - 0.24} d={d * 2 - 0.2} z={21} h={2.4} shades={{ top: "#cfd6d6", left: "#aab4b5", right: "#8f9a9c" }} />
      {end === 0 && <polyline points={line([-0.2, 0, 23], [0.15, 0, 31], [-0.15, 0, 37], [0.2, 0, 37])} fill="none" stroke="#33444d" strokeWidth="1.5" />}
    </g>
  );
}

const COATS: [string, string][] = [["#ad3a2c", "#8c2c20"], ["#0f6b5c", "#0b5145"], ["#40566b", "#2f4253"], ["#e0a526", "#bd8715"], ["#7a5c86", "#5f466a"]];
export const COAT_COUNT = COATS.length;
export function Cyclist({ v }: { v: number }) {
  const [coat, dark] = COATS[v];
  return (
    <g>
      <ellipse cx="0" cy=".6" rx="11" ry="2.2" fill="#12263a" fillOpacity=".16" />
      <g fill="none" stroke="#1d2b33" strokeWidth="1.3"><circle cx="-6.6" cy="-4.4" r="4.2" /><circle cx="6.6" cy="-4.4" r="4.2" /><path d="M-6.6-4.4L-2.6-10.6L4.6-10L6.6-4.4M-2.6-10.6L.4-4.4H-6.6M.4-4.4L4.6-10L4-13.4H6.6M-4.4-12H-1.4" /></g>
      <path d="M-2.6-12L2.4-9L.6-3.6" fill="none" stroke="#2f4253" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-4.8-11.6L-1.6-20Q1.2-21.6 2.6-19L.2-11.2Z" fill={coat} /><path d="M1.4-18.6L6-13.6" stroke={dark} strokeWidth="2.2" strokeLinecap="round" /><circle cx="2" cy="-23.6" r="3" fill="#e2b08f" /><path d="M-1.2-23.6Q-1-27.4 2.2-27.2Q5-27 5-24.4Q2-25.6-1.2-23.6Z" fill={["#5b3a29", "#2d2420", "#c99a55"][v % 3]} />
      {v % 2 === 0 && <path d="M7-13.4h5v4H7.4Z" fill="#a07650" />}
    </g>
  );
}
export const Walker = ({ v }: { v: number }) => <g>{figure(COATS[v][0], COATS[v][1], ["#2f4253", "#5b5148"][v % 2], ["#5b3a29", "#2d2420", "#c99a55"][v % 3], v % 2 ? "#b98362" : "#e8bd9d")}</g>;

/* ---- Mijlpalen ---- */

/** Botanische tuin (3×3) na zes gebouwen: palmenkas, borders en een vijver. */
export function BotanicGarden({ c, r }: { c: number; r: number }) {
  const bed = (u: number, v: number, w: number, d: number, tint: string, key: string) => (
    <g key={key}><Box c={c + u} r={r + v} w={w} d={d} h={3} shades={{ top: "#7b6146", left: "#b7a994", right: "#9c8f7c" }} />
      <path d={Array.from({ length: Math.round(w * d * 26) }, (_, i) => { const p = project(c + u + 0.08 + hash(u, v, i, 1) * (w - 0.16), r + v + 0.08 + hash(u, v, i, 2) * (d - 0.16), 5); return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`; }).join("")} stroke={tint} strokeWidth="4.4" strokeLinecap="round" /></g>
  );
  const ribs = [0, 0.25, 0.5, 0.75, 1];
  const arc = (t: number, col: number): P3 => [col, r + 0.3 + 1.1 * t, 16 + 20 * Math.sin(Math.PI * t)];
  const curve = Array.from({ length: 11 }, (_, i) => i / 10), a = c + 0.3, b = c + 2.3;
  return (
    <g>
      <Poly p={[[c + 0.05, r + 0.05, 0], [c + 2.95, r + 0.05, 0], [c + 2.95, r + 2.95, 0], [c + 0.05, r + 2.95, 0]]} fill="#96b875" />
      <Poly p={[[c + 1.2, r + 1.4, 0], [c + 1.6, r + 1.4, 0], [c + 1.6, r + 2.95, 0], [c + 1.2, r + 2.95, 0]]} fill="#eadfcb" /><Poly p={[[c + 0.05, r + 2, 0], [c + 2.95, r + 2, 0], [c + 2.95, r + 2.24, 0], [c + 0.05, r + 2.24, 0]]} fill="#eadfcb" />
      <GroundShadow c={a} r={r + 0.3} w={2} d={1.1} h={32} />
      <Box c={a} r={r + 0.3} w={2} d={1.1} h={3} shades={BRICK} />
      <g transform={at(c + 1, r + 0.9)}><path d="M-1 0Q-3-16 0-30M0-30Q-12-34-14-24M0-30Q-8-42-15-36M0-30Q6-44 13-37M0-30Q12-33 13-23" fill="none" stroke="#4c7d55" strokeWidth="4" strokeLinecap="round" /></g>
      <g transform={at(c + 1.8, r + 0.9)}><circle cy="-12" r="9" fill="#5a874a" /><circle cx="-2" cy="-16" r="6" fill="#73a15b" /></g>
      <polygon points={pts([a, r + 1.4, 3], [b, r + 1.4, 3], [b, r + 1.4, 16], [a, r + 1.4, 16])} fill="#bfe0de" fillOpacity=".62" /><polygon points={pts([b, r + 1.4, 3], [b, r + 0.3, 3], ...curve.map((t) => arc(t, b)))} fill="#93c4c6" fillOpacity=".72" />
      <polygon points={pts(...curve.slice(3).map((t) => arc(t, a)), ...curve.slice(3).reverse().map((t) => arc(t, b)))} fill="#d6eeec" fillOpacity=".6" />
      <g fill="none" stroke="#f6f0e3" strokeWidth="1.5">{ribs.map((k) => <polyline key={k} points={pts([a + 2 * k, r + 1.4, 3], ...[...curve].reverse().map((t) => arc(t, a + 2 * k)))} />)}<polyline points={pts([a, r + 1.4, 16], [b, r + 1.4, 16], [b, r + 0.3, 16])} /><polyline points={pts(arc(0.5, a), arc(0.5, b))} strokeWidth="2.4" /></g>
      {bed(0.15, 1.55, 0.95, 0.4, "#c8574a", "a")}{bed(1.75, 1.55, 1.05, 0.4, "#e0a526", "b")}{bed(0.15, 2.35, 0.95, 0.45, "#d9a6c0", "c")}
      <ellipse cx={project(c + 2.3, r + 2.6).x} cy={project(c + 2.3, r + 2.6).y} rx="25" ry="12.5" fill="#d9cdb8" /><ellipse cx={project(c + 2.3, r + 2.6).x} cy={project(c + 2.3, r + 2.6).y} rx="21" ry="10" fill="#5fa9b5" />
      <path d={`M${project(c + 2.2, r + 2.6).x} ${project(c + 2.2, r + 2.6).y}h7m-16 4h5`} stroke="#80b07d" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** Academische bibliotheek (3,6 × 2,8) op een eigen steiger, na twaalf gebouwen. */
export function Library({ c, r }: { c: number; r: number }) {
  const a = c + 0.5, f = r + 0.4, w = 2.7, d = 1.7, e = a + w, g = f + d, z = 40;
  const vault = Array.from({ length: 13 }, (_, i) => i / 12), arc = (t: number, col: number): P3 => [col, f + d * t, z + 4 + 20 * Math.sin(Math.PI * t)];
  const tall = (u: number) => <g key={u}><path d={`M${pt([u, g, 9])}L${pt([u + 0.3, g, 9])}L${pt([u + 0.3, g, 28])}Q${pt([u + 0.15, g, 35])} ${pt([u, g, 28])}Z`} fill="#f3ecdd" /><path d={`M${pt([u + 0.04, g, 10])}L${pt([u + 0.26, g, 10])}L${pt([u + 0.26, g, 27])}Q${pt([u + 0.15, g, 33])} ${pt([u + 0.04, g, 27])}Z`} fill="#f6d98c" /><path d={`M${pt([u + 0.15, g, 10])}L${pt([u + 0.15, g, 31])}M${pt([u + 0.04, g, 19])}L${pt([u + 0.26, g, 19])}`} stroke="#a07650" strokeWidth="1.2" /></g>;
  return (
    <g>
      <Box c={c} r={r} w={3.7} d={2.7} z={WATER_Z} h={-WATER_Z} shades={{ top: "#ddd1bd", left: "#a2604a", right: "#824534" }} />
      <GroundShadow c={a} r={f} w={w} d={d} h={40} />
      <Box c={a - 0.1} r={f - 0.1} w={w + 0.2} d={d + 0.2} h={5} shades={STONE} />
      <Box c={a} r={f} w={w} d={d} z={5} h={z - 5} shades={BRICK} />
      {[0.15, 0.6, 1.8, 2.25].map((u) => tall(a + u))}
      {[0.2, 0.7, 1.2].map((u) => <Poly key={u} p={[[e, g - u, 11], [e, g - u - 0.28, 11], [e, g - u - 0.28, 30], [e, g - u, 30]]} fill="#e9c97d" />)}
      <Box c={a - 0.06} r={f - 0.06} w={w + 0.12} d={d + 0.12} z={z} h={4} shades={STONE} />
      <polygon points={pts(...vault.slice(3).map((t) => arc(t, a)), ...vault.slice(3).reverse().map((t) => arc(t, e)))} fill={COPPER.left} /><polygon points={pts(...vault.slice(3, 8).map((t) => arc(t, a)), ...vault.slice(3, 8).reverse().map((t) => arc(t, e)))} fill={COPPER.top} />
      <polygon points={pts(...vault.map((t) => arc(t, e)))} fill="#bd6d53" /><polygon points={pts(...vault.map((t) => { const p = arc(t, e); return [p[0], f + d / 2 + (p[1] - f - d / 2) * 0.62, z + 5 + (p[2] - z - 4) * 0.62] as P3; }))} fill="#f6d98c" />
      <g stroke="#4a8270" strokeWidth="1.2" fill="none">{[0.25, 0.5, 0.75].map((k) => <polyline key={k} points={pts(...vault.slice(3).map((t) => arc(t, a + w * k)))} />)}</g>
      <Box c={a + 1.05} r={g} w={0.6} d={0.22} h={31} shades={STONE} /><Gable c={a + 1.05} r={g} w={0.6} d={0.22} z={31} h={9} along="r" shades={COPPER} />
      <Poly p={[[a + 1.2, g + 0.22, 0], [a + 1.5, g + 0.22, 0], [a + 1.5, g + 0.22, 20], [a + 1.2, g + 0.22, 20]]} fill="#24424a" />
      <Lantern c={c + 0.3} r={r + 2.45} /><Lantern c={c + 3.4} r={r + 2.45} />
    </g>
  );
}

const Wheel = ({ c, r }: { c: number; r: number }) => <g transform={at(c, r, 4)}><circle r="4.4" fill="#263740" /><circle r="2" fill="#b9ab98" /></g>;
const Awning = ({ c, r, w, z, a, b }: { c: number; r: number; w: number; z: number; a: string; b: string }) => <g>{Array.from({ length: 6 }, (_, i) => <Poly key={i} p={[[c + (w * i) / 6, r, z + 7], [c + (w * (i + 1)) / 6, r, z + 7], [c + (w * (i + 1)) / 6, r + 0.45, z], [c + (w * i) / 6, r + 0.45, z]]} fill={i % 2 ? a : b} />)}</g>;

/** Kleine stadsdetails: bij iedere vijf nieuwe instituten komt er één bij. */
const DETAILS: ((c: number, r: number) => ReactNode)[] = [
  // Koffiekar
  (c, r) => <><Box c={c} r={r + 0.2} w={0.9} d={0.45} z={4} h={13} shades={{ top: "#f3ecdd", left: "#0f6b5c", right: "#0b5145" }} /><Wheel c={c + 0.2} r={r + 0.66} /><Wheel c={c + 0.7} r={r + 0.66} /><Box c={c + 0.05} r={r + 0.2} w={0.05} d={0.05} z={17} h={14} shades={STEEL} /><Box c={c + 0.8} r={r + 0.2} w={0.05} d={0.05} z={17} h={14} shades={STEEL} /><Awning c={c - 0.05} r={r + 0.2} w={1} z={29} a="#f3ecdd" b="#ad3a2c" /></>,
  // Stadsklok
  (c, r) => <g transform={at(c + 0.5, r + 0.5)}><ellipse cx="3" cy="1" rx="9" ry="4" fill="#12263a" fillOpacity=".16" /><path d="M-5 1L-3-8H3L5 1Q0 4-5 1ZM-1.6-8V-40H1.6V-8Z" fill="#24424a" /><circle cy="-47" r="9.5" fill="#24424a" /><circle cy="-47" r="7.6" fill="#fbf6ea" /><path d="M0-47V-52.4M0-47L4-45" stroke="#12263a" strokeWidth="1.5" strokeLinecap="round" /><path d="M-3-57L0-62L3-57Z" fill="#e0a526" /></g>,
  // Boekenstal
  (c, r) => <><Box c={c} r={r + 0.25} w={1} d={0.4} h={10} shades={WOOD} />{["#ad3a2c", "#e0a526", "#0f6b5c", "#40566b", "#b98f72", "#efe6d2", "#7a5c86"].map((k, i) => <Box key={k} c={c + 0.06 + i * 0.13} r={r + 0.32} w={0.1} d={0.24} z={10} h={3 + (i % 3) * 1.6} shades={{ top: k, left: k, right: "#40403a" }} />)}<Awning c={c - 0.05} r={r + 0.12} w={1.1} z={27} a="#5e9c86" b="#efe6d2" /><polyline points={line([c, r + 0.6, 10], [c, r + 0.56, 27])} stroke="#6b4e39" strokeWidth="2" /><polyline points={line([c + 1, r + 0.6, 10], [c + 1, r + 0.56, 27])} stroke="#6b4e39" strokeWidth="2" /></>,
  // Vlaggenmasten
  (c, r) => <>{["#0f6b5c", "#e0a526", "#ad3a2c"].map((k, i) => <g key={k} transform={at(c + 0.15 + i * 0.36, r + 0.5)}><path d="M-.8 0V-50H.8V0Z" fill="#cfd6d6" /><path d="M.8-49Q8-52 14-48T25-48V-35Q18-32 13-35.5T.8-36Z" fill={k} /></g>)}</>,
  // Muziektent
  (c, r) => <><Cylinder c={c + 0.5} r={r + 0.5} rx={0.46} h={5} shades={STONE} />{[[0.2, 0.3], [0.8, 0.3], [0.2, 0.8], [0.8, 0.8]].map(([u, v]) => <polyline key={`${u}${v}`} points={line([c + u, r + v, 5], [c + u, r + v, 28])} stroke="#f3ecdd" strokeWidth="2.4" />)}<g transform={at(c + 0.5, r + 0.5, 28)}><path d="M-24 0Q0 12 24 0L0-20Z" fill="#5e9c86" /><path d="M-24 0Q-12 6-4 6.2L0-20Z" fill="#7db7a0" /><circle cy="-21" r="2.6" fill="#e0a526" /></g></>,
  // Bloemenkar
  (c, r) => <><Box c={c} r={r + 0.25} w={0.9} d={0.4} z={4} h={6} shades={WOOD} /><Wheel c={c + 0.45} r={r + 0.66} /><path d={Array.from({ length: 12 }, (_, i) => { const p = project(c + 0.08 + (i % 6) * 0.15, r + 0.36 + (i > 5 ? 0.18 : 0), 13); return `M${p.x} ${p.y}h0`; }).join("")} stroke="#73a15b" strokeWidth="6.5" strokeLinecap="round" />{["#ad3a2c", "#e0a526", "#d9a6c0", "#fbf6ea"].map((k, j) => <path key={k} d={[0, 1, 2].map((i) => { const p = project(c + 0.08 + ((i * 4 + j) % 6) * 0.15, r + 0.36 + (i * 4 + j > 5 ? 0.18 : 0), 15); return `M${p.x} ${p.y}h0`; }).join("")} stroke={k} strokeWidth="4.2" strokeLinecap="round" />)}</>,
  // Havenkraan
  (c, r) => <><Box c={c + 0.1} r={r + 0.2} w={0.7} d={0.6} h={6} shades={STONE} /><Box c={c + 0.25} r={r + 0.32} w={0.36} d={0.36} z={6} h={18} shades={{ top: "#8fb970", left: "#0f6b5c", right: "#0b5145" }} /><polyline points={line([c + 0.45, r + 0.5, 24], [c + 1, r + 1.7, 58])} stroke="#e0a526" strokeWidth="4" /><polyline points={line([c + 0.3, r + 0.4, 24], [c + 0.4, r + 0.45, 44], [c + 1, r + 1.7, 58], [c + 1, r + 1.7, 12])} fill="none" stroke="#33444d" strokeWidth="1.3" /><Box c={c + 0.85} r={r + 1.55} w={0.3} d={0.3} z={4} h={8} shades={WOOD} /></>,
  // Beeld van een lezende student
  (c, r) => <><Box c={c + 0.25} r={r + 0.25} w={0.5} d={0.5} h={12} shades={STONE} /><g transform={at(c + 0.5, r + 0.5, 12)}><path d="M-6 0Q-7-13-3-17Q0-19 3-17Q7-12 6 0Z" fill="#5e9c86" /><path d="M0-18Q3-18 4-16Q7-12 6 0H1Z" fill="#4a8270" /><circle cy="-22" r="4" fill="#7db7a0" /><path d="M-8-9L0-6L8-9V-13L0-10L-8-13Z" fill="#efe6d2" /></g></>,
];
export const DETAIL_COUNT = DETAILS.length;
export const CityDetail = ({ kind, c, r }: { kind: number; c: number; r: number }) => <g>{DETAILS[kind % DETAILS.length](c, r)}</g>;
