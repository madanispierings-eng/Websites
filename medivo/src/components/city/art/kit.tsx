import type { CSSProperties, ReactNode } from "react";
import { project } from "@/lib/city/map";
import { pt, pts, type P3, type Shades } from "./iso";

/**
 * Tekengereedschap voor de gebouwen. Gelijke kleuren worden samengevoegd tot één pad, zodat een
 * gebouw met veel ramen toch weinig knopen heeft. `Kit.m` = gespiegeld: dan wisselen de
 * licht- en schaduwkant, zodat het licht in de stad altijd van linksboven komt.
 */
export interface Kit { m: boolean; a: boolean }
export type Face = (u: number, z: number) => P3;
export type XY = [number, number];

/** Schermbreedte van een cirkel met straal 1 tegel. */
export const RX = 45.25;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mix(a: string, b: string, t: number) {
  const x = rgb(a), y = rgb(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
export const INK = "#12263a";
export const light = (hex: string, t = 0.2) => mix(hex, "#fff8e8", t);
export const dark = (hex: string, t = 0.2) => mix(hex, "#2a2438", t);

const cache = new Map<string, Shades>();
/** Boven-, linker- en rechterkleur uit één materiaalkleur. */
export function sh(k: Kit, hex: string): Shades {
  const key = `${hex}${k.m}`;
  let s = cache.get(key);
  if (!s) {
    const a = hex, b = dark(hex, 0.24);
    s = { top: light(hex, 0.3), left: k.m ? b : a, right: k.m ? a : b };
    cache.set(key, s);
  }
  return s;
}
export const anim = (k: Kit, name: string) => (k.a ? name : undefined);
export const at = (p: P3) => { const q = project(...p); return `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`; };

/* ---- Paden ---- */

export const poly = (...p: P3[]) => `M${p.map(pt).join("L")}Z`;
export const path = (...p: P3[]) => `M${p.map(pt).join("L")}`;
export const dot = (x: number, y: number, r: number, ry = r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;

/** Linkervlak (rij vast), rechtervlak (kolom vast) en een rond vlak (u = hoek in graden, 45 = voorkant). */
export const onL = (row: number): Face => (u, z) => [u, row, z];
export const onR = (col: number): Face => (u, z) => [col, u, z];
export const onO = (c: number, r: number, a: number, b = a): Face => (u, z) => { const t = (u * Math.PI) / 180; return [c + a * Math.cos(t), r + b * Math.sin(t), z]; };

const steps = (u0: number, u1: number) => (Math.abs(u1 - u0) > 4 ? 6 : 1);
export function rect(F: Face, u0: number, u1: number, z0: number, z1: number) {
  const n = steps(u0, u1), at = (i: number) => u0 + ((u1 - u0) * i) / n;
  const low = Array.from({ length: n + 1 }, (_, i) => F(at(i), z0)), high = Array.from({ length: n + 1 }, (_, i) => F(at(n - i), z1));
  return poly(...low, ...high);
}
export function arch(F: Face, u0: number, u1: number, z0: number, z1: number, rise = 0.45) {
  const mid = (u0 + u1) / 2, half = (u1 - u0) / 2, spring = z1 - (z1 - z0) * rise;
  return poly(F(u0, z0), F(u1, z0), ...[0, 30, 60, 90, 120, 150, 180].map((g) => { const t = (g * Math.PI) / 180; return F(mid + half * Math.cos(t), spring + (z1 - spring) * Math.sin(t)); }));
}
export const disc = (F: Face, u: number, z: number, ru: number, rz: number) => poly(...Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; return F(u + ru * Math.cos(t), z + rz * Math.sin(t)); }));

/* ---- Ramen ---- */

export type WindowKind = "hoog" | "boog" | "band" | "raster" | "rond" | "paar";
export const PANE = "#34525f", GLOW = "#f6d98c", TRIM = "#f3ecdd";
export interface Panes { trim: string; glass: string; lit: string; bars: string }
export const noPanes = (): Panes => ({ trim: "", glass: "", lit: "", bars: "" });

const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/** Vult een gevelvlak met ramen; `gap` laat ruimte vrij voor een deur op de begane grond. */
export function addWindows(o: Panes, F: Face, u0: number, u1: number, z0: number, floors: number, fh: number, kind: WindowKind, seed: number, gap?: XY, unit = 0.3) {
  const span = u1 - u0, round = span > 4, step = round ? 24 : unit;
  const n = Math.max(1, Math.round((span - step * 0.3) / step)), w = span / n;
  for (let f = 0; f < floors; f++) {
    const lo = z0 + f * fh + fh * 0.24, hi = z0 + f * fh + fh * 0.86;
    if (kind === "band") {
      const parts: XY[] = gap && f === 0 ? [[u0 + w * 0.15, gap[0]], [gap[1], u1 - w * 0.15]] : [[u0 + w * 0.15, u1 - w * 0.15]];
      for (const [a, b] of parts) {
        if (b - a < w * 0.4) continue;
        o.glass += rect(F, a, b, lo + 1, hi - 1);
        const m = Math.max(1, Math.round((b - a) / (w * 0.7)));
        for (let i = 1; i < m; i++) o.bars += path(F(a + ((b - a) * i) / m, lo + 1), F(a + ((b - a) * i) / m, hi - 1));
        if (rnd(seed + f * 7) > 0.35) { const i = Math.floor(rnd(seed + f) * m); o.lit += rect(F, a + ((b - a) * i) / m, a + ((b - a) * (i + 1)) / m, lo + 1, hi - 1); }
      }
      continue;
    }
    for (let i = 0; i < n; i++) {
      const a = u0 + i * w, m = a + w / 2;
      if (gap && f === 0 && m + w * 0.3 > gap[0] && m - w * 0.3 < gap[1]) continue;
      const on = rnd(seed + f * 13 + i * 5) > 0.78;
      const put = (shape: (g: number, dz: number) => string) => { o.trim += shape(1, 1); if (on) o.lit += shape(0, 0); else o.glass += shape(0, 0); };
      if (kind === "raster") {
        const s = rect(F, a + w * 0.08, a + w * 0.92, z0 + f * fh + 1.4, z0 + (f + 1) * fh - 0.6);
        if (on) o.lit += s; else o.glass += s;
      } else if (kind === "rond") put((g, dz) => disc(F, m, (lo + hi) / 2, w * (0.25 + g * 0.08), (hi - lo) * 0.42 + dz));
      else if (kind === "boog") { put((g, dz) => arch(F, m - w * (0.24 + g * 0.07), m + w * (0.24 + g * 0.07), lo - dz, hi + dz + 0.6)); o.bars += path(F(m, lo), F(m, hi)); }
      else if (kind === "paar") { o.trim += rect(F, m - w * 0.36, m + w * 0.36, lo - 1, hi + 1); const s = rect(F, m - w * 0.28, m - w * 0.04, lo, hi) + rect(F, m + w * 0.04, m + w * 0.28, lo, hi); if (on) o.lit += s; else o.glass += s; }
      else { put((g, dz) => rect(F, m - w * (0.22 + g * 0.06), m + w * (0.22 + g * 0.06), lo - dz, hi + dz)); o.bars += path(F(m - w * 0.22, lo + (hi - lo) * 0.62), F(m + w * 0.22, lo + (hi - lo) * 0.62)) + path(F(m, lo), F(m, hi)); }
    }
  }
}
export function PanesView({ o, trim = TRIM, glass = PANE }: { o: Panes; trim?: string; glass?: string }) {
  return (
    <>
      {o.trim && <path d={o.trim} fill={trim} />}
      <path d={o.glass} fill={glass} />
      {o.lit && <path d={o.lit} fill={GLOW} />}
      {o.bars && <path d={o.bars} stroke={trim} strokeWidth=".9" fill="none" />}
    </>
  );
}

/* ---- Volumes ---- */

export interface Rect { c: number; r: number; w: number; d: number }
export interface BlockProps extends Rect {
  k: Kit; z?: number; h: number; wall: string; floors?: number; win?: WindowKind | null; trim?: string; glass?: string; seed?: number;
  /** Vrije ruimte op de begane grond van het linkervlak, voor de deur. */
  gap?: XY; cornice?: string | null; plinth?: boolean; top?: string; unit?: number;
}
/** Bouwvolume met plint, ramen en kroonlijst. */
export function Block({ k, c, r, w, d, z = 0, h, wall, floors = 1, win = "hoog", trim = TRIM, glass, seed = 1, gap, cornice = trim, plinth = z === 0, top, unit }: BlockProps) {
  const s = sh(k, wall), t = z + h, L = onL(r + d), R = onR(c + w), o = noPanes();
  if (win) {
    const base = z + (plinth ? 4 : 1), fh = (h - (plinth ? 7 : 4)) / floors, e = 0.05;
    addWindows(o, L, c + e, c + w - e, base, floors, fh, win, seed, gap, unit);
    addWindows(o, R, r + e, r + d - e, base, floors, fh, win, seed + 40, undefined, unit);
  }
  const e = 0.045, cs = cornice ? sh(k, cornice) : null;
  return (
    <>
      <path d={rect(L, c, c + w, z, t)} fill={s.left} /><path d={rect(R, r, r + d, z, t)} fill={s.right} />
      {plinth && <path d={rect(L, c, c + w, z, z + 4) + rect(R, r, r + d, z, z + 4)} fill={INK} opacity=".2" />}
      {win && <PanesView o={o} trim={trim} glass={glass} />}
      <polygon points={pts([c, r, t], [c + w, r, t], [c + w, r + d, t], [c, r + d, t])} fill={top ?? s.top} />
      {cs && <>
        <path d={rect(onL(r + d + e), c - e, c + w + e, t - 2.6, t + 0.6)} fill={cs.left} /><path d={rect(onR(c + w + e), r - e, r + d + e, t - 2.6, t + 0.6)} fill={cs.right} />
        <path fillRule="evenodd" d={poly([c - e, r - e, t + 0.6], [c + w + e, r - e, t + 0.6], [c + w + e, r + d + e, t + 0.6], [c - e, r + d + e, t + 0.6]) + poly([c + e, r + e, t + 0.6], [c + w - e, r + e, t + 0.6], [c + w - e, r + d - e, t + 0.6], [c + e, r + d - e, t + 0.6])} fill={cs.top} />
      </>}
    </>
  );
}

/** Dak: onderrand → ingesprongen bovenrand. Zadel (ic 0), schild, tentdak en mansarde zijn allemaal hetzelfde lichaam. */
export function Roof({ k, c, r, w, d, z, h, ic, ir, hex, over = 0.09, end, lines = 5 }: Rect & { k: Kit; z: number; h: number; ic: number; ir: number; hex: string; over?: number; end?: string; lines?: number }) {
  const a = c - over, b = c + w + over, e = r - over, f = r + d + over, t = z + h;
  const A = a + ic, B = b - ic, E = e + ir, G = f - ir, s = sh(k, hex), wall = end ? sh(k, end) : s;
  const q = (p: P3[], fill: string) => <polygon points={pts(...p)} fill={fill} />;
  const bright = light(hex, 0.42), mid = light(hex, 0.18);
  let tiles = "";
  for (let i = 1; i < lines; i++) {
    const v = i / lines;
    if (ir > 0.02) tiles += path([a + ic * v, f - ir * v, z + h * v], [b - ic * v, f - ir * v, z + h * v]);
    if (ic > 0.02) tiles += path([b - ic * v, e + ir * v, z + h * v], [b - ic * v, f - ir * v, z + h * v]);
  }
  return (
    <>
      {ic > 0.02 && q([[a, e, z], [a, f, z], [A, G, t], [A, E, t]], k.m ? mid : bright)}
      {ir > 0.02 && q([[a, e, z], [b, e, z], [B, E, t], [A, E, t]], k.m ? bright : mid)}
      {q([[a, f, z], [b, f, z], [B, G, t], [A, G, t]], ir > 0.02 ? s.left : wall.left)}
      {q([[b, e, z], [b, f, z], [B, G, t], [B, E, t]], ic > 0.02 ? s.right : wall.right)}
      {B - A > 0.02 && G - E > 0.02 && q([[A, E, t], [B, E, t], [B, G, t], [A, G, t]], s.top)}
      {tiles && <path d={tiles} stroke={INK} strokeWidth=".8" opacity=".17" fill="none" />}
      <path d={path([a, f, z - 1], [b, f, z - 1], [b, e, z - 1])} stroke={dark(hex, 0.45)} strokeWidth="2" fill="none" strokeLinejoin="round" />
      {(ic <= 0.02 || ir <= 0.02) && <path d={ic <= 0.02 ? path([b, f, z], [b, (E + G) / 2, t], [b, e, z]) : path([a, f, z], [(A + B) / 2, f, t], [b, f, z])} stroke={light(hex, 0.55)} strokeWidth="1.8" fill="none" strokeLinejoin="round" />}
      <path d={path([A, G, t], [B, G, t], [B, E, t])} stroke={bright} strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  );
}

/** Tongewelf langs de kolommen. */
export function Vault({ k, c, r, w, d, z, h, hex, end, ribs = 5, over = 0.05 }: Rect & { k: Kit; z: number; h: number; hex: string; end?: string; ribs?: number; over?: number }) {
  const a = c - over, b = c + w + over, m = r + d / 2, R = d / 2 + over, s = sh(k, hex);
  const p = (col: number, g: number): P3 => { const t = (g * Math.PI) / 180; return [col, m + R * Math.cos(t), z + h * Math.sin(t)]; };
  const curve = (col: number, g0: number, g1: number) => Array.from({ length: 9 }, (_, i) => p(col, g0 + ((g1 - g0) * i) / 8));
  return (
    <>
      <path d={poly(...curve(a, 0, 180), ...curve(b, 180, 0))} fill={light(hex, k.m ? 0.2 : 0.4)} />
      <path d={poly(...curve(a, 0, 105), ...curve(b, 105, 0))} fill={s.top} /><path d={poly(...curve(a, 0, 52), ...curve(b, 52, 0))} fill={s.left} />
      <path d={poly(...curve(b, 0, 180))} fill={end ? sh(k, end).right : s.right} />
      <path d={Array.from({ length: ribs }, (_, i) => path(...curve(a + ((b - a) * i) / ribs, 0, 125))).join("") + path(...curve(b, 0, 180))} stroke={dark(hex, 0.35)} strokeWidth="1.3" fill="none" />
    </>
  );
}

/** Zaagtanddak met glas aan de rechterkant. */
export function Saw({ k, c, r, w, d, z, h, hex, end, teeth = 3 }: Rect & { k: Kit; z: number; h: number; hex: string; end: string; teeth?: number }) {
  const n = w / teeth, s = sh(k, hex), e = sh(k, end);
  return <g>{Array.from({ length: teeth }, (_, i) => {
    const a = c + i * n, b = a + n;
    return (
      <g key={i}>
        <polygon points={pts([a, r - 0.05, z], [a, r + d + 0.05, z], [b, r + d + 0.05, z + h], [b, r - 0.05, z + h])} fill={k.m ? s.left : light(hex, 0.3)} />
        <path d={rect(onR(b), r, r + d, z, z + h)} fill="#a9d2d2" /><path d={[0.25, 0.5, 0.75].map((v) => path([b, r + d * v, z], [b, r + d * v, z + h])).join("")} stroke={TRIM} strokeWidth="1.2" />
        <polygon points={pts([a, r + d, z], [b, r + d, z], [b, r + d, z + h])} fill={e.left} />
        <path d={path([a, r + d + 0.05, z], [b, r + d + 0.05, z + h], [b, r - 0.05, z + h])} stroke={dark(hex, 0.25)} strokeWidth="2" fill="none" strokeLinejoin="round" />
      </g>
    );
  })}</g>;
}

/** Recht lichaam op een willekeurige plattegrond (met de klok mee vanaf boven); de tint volgt de richting van de gevel. */
export function Prism({ k, shape, z = 0, h, hex, top }: { k: Kit; shape: XY[]; z?: number; h: number; hex: string; top?: string | null }) {
  const bands = ["", "", "", ""], n = shape.length, s = sh(k, hex);
  shape.forEach(([c0, r0], i) => {
    const [c1, r1] = shape[(i + 1) % n], nc = r1 - r0, nr = -(c1 - c0);
    if (nc + nr <= 1e-6) return;
    const v = Math.atan2(nr, nc) / (Math.PI / 2);
    bands[Math.max(0, Math.min(3, Math.floor(((v + 0.5) / 2) * 4)))] += poly([c0, r0, z], [c1, r1, z], [c1, r1, z + h], [c0, r0, z + h]);
  });
  return <>{bands.map((d, i) => { const f = mix(s.right, s.left, i / 3); return d && <path key={i} d={d} fill={f} stroke={f} strokeWidth=".5" />; })}{top !== null && <polygon points={pts(...shape.map(([c, r]): P3 => [c, r, z + h]))} fill={top ?? s.top} />}</>;
}
export const ring = (c: number, r: number, a: number, b = a, n = 32, turn = 0): XY[] => Array.from({ length: n }, (_, i) => { const t = ((i + turn) * 2 * Math.PI) / n; return [c + a * Math.cos(t), r + b * Math.sin(t)]; });
/** Ronde toren; smalle zuilen krijgen genoeg aan drie vlakken. */
export function Drum({ k, c, r, rx, z = 0, h, hex, top }: { k: Kit; c: number; r: number; rx: number; z?: number; h: number; hex: string; top?: string | null }) {
  if (rx > 0.3) return <Prism k={k} shape={ring(c, r, rx)} z={z} h={h} hex={hex} top={top} />;
  const s = sh(k, hex), o = project(c, r, z), x = +(rx * RX).toFixed(1), y = +(x / 2).toFixed(1), v = 0.35 * x * (k.m ? -1 : 1), w = +(y * 0.94).toFixed(1);
  return (
    <g transform={`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`}>
      <path d={`M${-x} ${-h}V0A${x} ${y} 0 0 0 ${x} 0V${-h}Z`} fill={k.m ? s.right : s.left} /><path d={k.m ? `M${v} ${-h}V${w}A${x} ${y} 0 0 1 ${-x} 0V${-h}Z` : `M${v} ${-h}V${w}A${x} ${y} 0 0 0 ${x} 0V${-h}Z`} fill={k.m ? s.left : s.right} />
      {top !== null && <ellipse cy={-h} rx={x} ry={y} fill={top ?? s.top} />}
    </g>
  );
}

/** Koepel met ribben; `h` = hoogte in pixels. */
export function Dome({ k, c, r, z, rx, h, hex, ribs = 6, rib }: { k: Kit; c: number; r: number; z: number; rx: number; h: number; hex: string; ribs?: number; rib?: string }) {
  const o = project(c, r, z), X = rx * RX, Y = X / 2, T = Math.hypot(h, Y), s = sh(k, hex), f = k.m ? -1 : 1;
  const on = (g: number, v: number) => { const t = (g * Math.PI) / 180, u = (v * Math.PI) / 2; return `${(X * Math.cos(t) * Math.cos(u)).toFixed(1)},${(Y * Math.sin(t) * Math.cos(u) - h * Math.sin(u)).toFixed(1)}`; };
  return (
    <g transform={`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`}>
      <path d={`M${-X} 0A${X} ${T} 0 0 1 ${X} 0A${X} ${Y} 0 0 1 ${-X} 0Z`} fill={hex} />
      <path d={`M${X * f} 0A${X} ${T} 0 0 ${k.m ? 1 : 0} ${X * 0.1 * f} ${-T}Q${X * 0.62 * f} ${-T * 0.5} ${X * 0.42 * f} ${Y * 0.9}A${X} ${Y} 0 0 ${k.m ? 1 : 0} ${X * f} 0Z`} fill={k.m ? s.left : s.right} />
      <path d={`M${-X * 0.8 * f} ${-T * 0.18}Q${-X * 0.68 * f} ${-T * 0.78} ${-X * 0.1 * f} ${-T * 0.92}Q${-X * 0.5 * f} ${-T * 0.6} ${-X * 0.52 * f} ${-T * 0.02}Q${-X * 0.68 * f} ${-T * 0.02} ${-X * 0.8 * f} ${-T * 0.18}Z`} fill={light(hex, 0.36)} />
      {ribs > 0 && <path d={Array.from({ length: ribs }, (_, i) => { const g = (180 * (i + 0.5)) / ribs; return `M${[0, 0.17, 0.34, 0.51, 0.68, 0.84, 1].map((v) => on(g, v)).join("L")}`; }).join("")} stroke={rib ?? dark(hex, 0.32)} strokeWidth="1.3" fill="none" />}
      <path d={`M${-X} 0A${X} ${Y} 0 0 0 ${X} 0`} stroke={dark(hex, 0.38)} strokeWidth="1.8" fill="none" />
    </g>
  );
}
/** Kegeldak of tentdak op een veelhoek; de lichtste kant ligt linksachter. */
export function Cone({ k, shape, z, h, hex }: { k: Kit; shape: XY[]; z: number; h: number; hex: string }) {
  const n = shape.length, s = sh(k, hex), deep = k.m ? s.left : s.right, back = ["", "", "", "", ""], front = ["", "", "", "", ""];
  const mid = shape.reduce((m, q) => [m[0] + q[0] / n, m[1] + q[1] / n], [0, 0]);
  shape.forEach(([c0, r0], i) => {
    const [c1, r1] = shape[(i + 1) % n], nc = r1 - r0, nr = c0 - c1, v = (1 - (k.m ? nr : nc) / Math.hypot(nc, nr)) / 2;
    (nc + nr > 0 ? front : back)[Math.min(4, Math.floor(v * 5))] += poly([c0, r0, z], [c1, r1, z], [mid[0], mid[1], z + h]);
  });
  return <>{[...back, ...front].map((d, i) => { const f = mix(deep, light(hex, 0.42), (i % 5) / 4); return d && <path key={i} d={d} fill={f} stroke={f} strokeWidth=".5" />; })}</>;
}

/* ---- Grond en groen ---- */

export function Shadow({ k, c, r, w, d, h }: Rect & { k: Kit; h: number }) {
  const s = Math.min(0.92, h / 75), q = s * 0.18;
  return <polygon opacity=".15" fill={INK} points={k.m ? pts([c, r + d, 0], [c + q, r + d + s, 0], [c + w + q, r + d + s, 0], [c + w, r + d, 0]) : pts([c + w, r, 0], [c + w + s, r + q, 0], [c + w + s, r + d + q, 0], [c + w, r + d, 0])} />;
}
export const Flat = ({ c, r, w, d, z = 0, fill, opacity }: Rect & { z?: number; fill: string; opacity?: number }) => <polygon points={pts([c, r, z], [c + w, r, z], [c + w, r + d, z], [c, r + d, z])} fill={fill} opacity={opacity} />;

export const GREEN = { mid: "#6b9c5e", licht: "#8fb970", gras: "#a5c484", gras2: "#96b875", plein: "#e3d8c5", tegel: "#cfc2ad" };
/** Perceel: gazon met een stenen rand en een pad naar de deur. */
export function Lawn({ paths = [], fill = GREEN.gras, edge = "#c9bca6" }: { paths?: Rect[]; fill?: string; edge?: string }) {
  let joints = "";
  for (const p of paths) {
    if (p.w >= p.d) for (let c = p.c + 0.22; c < p.c + p.w - 0.05; c += 0.22) joints += path([c, p.r, 0], [c, p.r + p.d, 0]);
    else for (let r = p.r + 0.22; r < p.r + p.d - 0.05; r += 0.22) joints += path([p.c, r, 0], [p.c + p.w, r, 0]);
  }
  return (
    <>
      <Flat c={0.02} r={0.02} w={2.96} d={2.96} fill={edge} /><Flat c={0.08} r={0.08} w={2.84} d={2.84} fill={fill} />
      {paths.length > 0 && <path d={paths.map((p) => poly([p.c, p.r, 0], [p.c + p.w, p.r, 0], [p.c + p.w, p.r + p.d, 0], [p.c, p.r + p.d, 0])).join("")} fill={GREEN.plein} />}
      {joints && <path d={joints} stroke={GREEN.tegel} strokeWidth="1" fill="none" />}
    </>
  );
}

export type TreeKind = "rond" | "zuil" | "struik" | "bloesem" | "herfst";
const CROWNS: Record<TreeKind, [string, string, string]> = { rond: ["#4c7d55", "#6b9c5e", "#8fb970"], zuil: ["#456f50", "#5c8f62", "#7dad79"], struik: ["#5a874a", "#73a15b", "#8fb970"], bloesem: ["#c98f86", "#e2b1a4", "#f1cfc2"], herfst: ["#a9742f", "#c8923d", "#dfb262"] };
export function Tree({ k, p, kind = "rond", s = 1 }: { k: Kit; p: P3; kind?: TreeKind; s?: number }) {
  const [d, m, l] = CROWNS[kind], f = k.m ? -1 : 1;
  // Kleine bomen (op terrassen en daken) krijgen minder lagen.
  const t = `${at(p)} scale(${(s * f).toFixed(2)} ${s})`, small = s <= 0.65;
  if (kind === "struik") return <g transform={t}>{!small && <ellipse cx="3" cy=".6" rx="10" ry="4" fill={INK} opacity=".14" />}<path d={dot(-4, -3.4, 4.8) + dot(4, -3.4, 5) + dot(0, -6.6, 5.2)} fill={d} /><path d={dot(-4.6, -4.6, 3.6) + dot(3, -5, 3.4) + dot(-0.8, -8, 3.8)} fill={m} />{!small && <path d={dot(-2, -9.2, 2)} fill={l} />}</g>;
  if (kind === "zuil") return <g transform={t}>{!small && <ellipse cx="4" cy="1" rx="8" ry="3.4" fill={INK} opacity=".15" />}<path d="M-1.4 0V-8H1.4V0Z" fill="#7b6955" /><path d="M0-40C7.5-28 8-12 4.4-6Q0-2.6-4.4-6C-8-12-7.5-28 0-40Z" fill={d} /><path d="M-.8-38C3.6-28 4-13 .6-6Q-2.4-4.4-4.6-6.4C-7.6-13-7-27-.8-38Z" fill={m} /><path d="M-2.4-30C0-23 0-15-2.4-10Q-6-17-2.4-30Z" fill={l} /></g>;
  return (
    <g transform={t}>
      {!small && <ellipse cx="6" cy="1" rx="13" ry="5.4" fill={INK} opacity=".15" />}<path d="M-1.9 .6L-1.2-15H1.4L2 .6Q0 1.8-1.9 .6Z" fill="#86715a" />
      <path d={dot(-5.4, -17, 7.4) + dot(6.4, -16.6, 7) + dot(1, -24, 8.4)} fill={d} /><path d={dot(-6.6, -18.6, 6) + dot(4.4, -18.4, 5.8) + dot(-0.8, -26, 7)} fill={m} /><path d={dot(-7.6, -20.4, 2.9) + dot(-2.6, -28, 3.6) + dot(3.4, -20, 2.2)} fill={l} />
    </g>
  );
}
export function Hedge({ k, c, r, w, d, h = 6 }: Rect & { k: Kit; h?: number }) {
  const s = sh(k, GREEN.mid);
  return <><path d={rect(onL(r + d), c, c + w, 0, h)} fill={s.left} /><path d={rect(onR(c + w), r, r + d, 0, h)} fill={s.right} /><Flat c={c} r={r} w={w} d={d} z={h} fill={GREEN.licht} /></>;
}
export function Flowers({ c, r, w, d, hue = ["#d9695a", "#f1d27a"], z = 0 }: Rect & { hue?: string[]; z?: number }) {
  const n = Math.max(4, Math.round(w * d * 60)), g = hue.map(() => "");
  for (let i = 0; i < n; i++) { const p = project(c + rnd(i + c * 9) * w, r + rnd(i * 3 + r * 7) * d, z + 2.5); g[i % hue.length] += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`; }
  return <><Flat c={c} r={r} w={w} d={d} z={z} fill="#6d8f52" />{g.map((d2, i) => <path key={i} d={d2} stroke={hue[i]} strokeWidth="3.6" strokeLinecap="round" />)}</>;
}
export function Parasol({ k, p, hue }: { k: Kit; p: P3; hue: string }) {
  const f = k.m ? -1 : 1;
  return <g transform={`${at(p)} scale(${f} 1)`}><ellipse cx="4" cy="1" rx="9" ry="4" fill={INK} opacity=".14" /><path d="M-5-5.4a5 2.2 0 0 0 10 0v1.6a5 2.2 0 0 1-10 0Z" fill="#a07650" /><ellipse cy="-5.4" rx="5" ry="2.2" fill="#d2ab83" /><path d="M0 0V-22" stroke="#6c5b48" strokeWidth="1.4" /><path d="M-11-14Q-6-23 0-24Q6-23 11-14Q0-8.6-11-14Z" fill={hue} /><path d="M0-24Q-3.6-18-3.6-11.7Q-8-12.4-11-14Q-6-23 0-24Z" fill={light(hue, 0.4)} /><path d="M0-24Q5-18 5.6-12Q9-12.8 11-14Q6-23 0-24Z" fill={dark(hue, 0.18)} /></g>;
}
export function Lamp({ p, lit = true }: { p: P3; lit?: boolean }) {
  return <g transform={at(p)}><path d="M-1.6 0H1.6L.7-3V-17H-.7V-3Z" fill="#24424a" /><path d="M-3-23H3L2-17H-2Z" fill={lit ? "#f8e3a2" : "#c8d3d0"} /><path d="M-3.8-23L0-26.6L3.8-23Z" fill="#24424a" /></g>;
}
export function Water({ k, shape, z = 0, hex = "#6fb3bd" }: { k: Kit; shape: XY[]; z?: number; hex?: string }) {
  return <g><Prism k={k} shape={shape} z={z} h={3} hex="#d9cdb8" /><polygon points={pts(...shape.map(([c, r]): P3 => { const m = shape.reduce((s, q) => [s[0] + q[0] / shape.length, s[1] + q[1] / shape.length], [0, 0]); return [m[0] + (c - m[0]) * 0.86, m[1] + (r - m[1]) * 0.86, z + 2.4]; }))} fill={hex} /></g>;
}

export const Anim = ({ k, name, children, origin, style }: { k: Kit; name: string; children: ReactNode; origin?: string; style?: CSSProperties }) => <g className={anim(k, name)} style={k.a ? { transformOrigin: origin, ...style } : undefined}>{children}</g>;
