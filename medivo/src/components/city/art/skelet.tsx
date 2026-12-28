import type { ReactNode } from "react";
import type { BuildingArtProps } from "@/components/city/contracts";
import { Skeleton } from "./figures";
import type { P3 } from "./iso";
import { addWindows, Anim, anim, at, Block, dark, Dome, Drum, Flat, Flowers, GREEN, Hedge, Lamp, Lawn, light, noPanes, onO, onR, PanesView, Parasol, path, poly, Prism, rect, ring, Roof, sh, Shadow, Tree, Water, type Kit, type Rect } from "./kit";
import { Door, MarksBack, MarksFront, Portico } from "./marks";

const IVORY = "#efe6d2", GLASS = "#a9d2d2", STONE = "#dccdb0", COPPER = "#5e9c86", RED = "#ad3a2c";

interface HallProps extends Rect { k: Kit; z: number; h: number; ribs: number; tint?: string; inside?: ReactNode; breathe?: boolean; thick?: number }
/** Glazen tongewelf met ivoren ribbogen erboven en een wervelkolom als nok. */
function RibHall({ k, c, r, w, d, z, h, ribs, tint = GLASS, inside, breathe = false, thick = 4.4 }: HallProps) {
  const m = r + d / 2, b = c + w, s = sh(k, tint);
  const p = (col: number, g: number, R: number, H: number): P3 => { const t = (g * Math.PI) / 180; return [col, m + R * Math.cos(t), z + H * Math.pow(Math.sin(t), 0.8)]; };
  const curve = (col: number, g0: number, g1: number, R = d / 2, H = h) => Array.from({ length: 11 }, (_, i) => p(col, g0 + ((g1 - g0) * i) / 10, R, H));
  const cols = Array.from({ length: ribs }, (_, i) => c + 0.04 + ((w - 0.02) * i) / (ribs - 1));
  const over = (g0: number, g1: number) => cols.map((v) => path(...curve(v, g0, g1, d / 2 + 0.11, h + 4))).join("");
  const front = over(0, 128), grid = [22, 45, 70, 96].map((g) => path(p(c, g, d / 2, h), p(b, g, d / 2, h))).join("");
  const spine = cols.slice(0, -1).flatMap((v, i) => [0.25, 0.5, 0.75].map((f) => p(v + (cols[i + 1] - v) * f, 90, d / 2, h + 4)));
  return (
    <g>
      <path d={over(120, 180)} stroke={dark(IVORY, 0.25)} strokeWidth={thick - 0.6} fill="none" strokeLinecap="round" />
      <path d={poly(...curve(c, 0, 180), ...curve(b, 180, 0))} fill={light(tint, k.m ? 0.2 : 0.45)} /><path d={poly(...curve(c, 0, 88), ...curve(b, 88, 0))} fill={s.top} /><path d={poly(...curve(c, 0, 42), ...curve(b, 42, 0))} fill={s.left} />
      <path d={poly(...curve(b, 0, 180))} fill={light(s.right, 0.18)} />{inside}
      <path d={grid + [0.25, 0.5, 0.75].map((v) => path([b, r + d * v, z], [b, r + d * v, p(b, (Math.acos(1 - 2 * (1 - v)) * 180) / Math.PI, d / 2, h)[2]])).join("") + path([b, r, z + h * 0.45], [b, r + d, z + h * 0.45])} stroke="#eef6f2" strokeWidth="1" opacity=".85" fill="none" />
      <Anim k={{ ...k, a: k.a && breathe }} name="ca-adem" origin={`${((c + w / 2 - m) * 32).toFixed(0)}px ${((c + w / 2 + m) * 16 - z).toFixed(0)}px`}>
        <path d={front} stroke={dark(IVORY, 0.42)} strokeWidth={thick} fill="none" strokeLinecap="round" transform={`translate(${k.m ? -1.3 : 1.3} 1)`} /><path d={front} stroke={IVORY} strokeWidth={thick} fill="none" strokeLinecap="round" /><path d={front} stroke="#fffaf0" strokeWidth="1.2" fill="none" strokeLinecap="round" transform={`translate(${k.m ? 0.9 : -0.9} -.8)`} />
        <path d={path(p(c, 90, d / 2, h + 5), p(b, 90, d / 2, h + 5))} stroke={dark(IVORY, 0.3)} strokeWidth={thick} strokeLinecap="round" /><path d={[...cols.map((v) => p(v, 90, d / 2, h + 6)), ...spine].map((q) => path(q, [q[0], q[1], q[2] + 0.1])).join("")} stroke="#fffaf0" strokeWidth={thick + 1.4} strokeLinecap="round" />
      </Anim>
    </g>
  );
}

/** Vitrinekast met vakjes; `collection` bepaalt hoeveel er branden, `golden` geeft gouden lijsten. */
function Vitrine({ k, c, r, d, h, collection, golden, rows, n }: { k: Kit; c: number; r: number; d: number; h: number; collection: number; golden: boolean; rows: number; n: number }) {
  const R = onR(c + 0.17), frame = golden ? "#e0a526" : "#6f4a35", lit = Math.round(collection * rows * n), cell = (i: number) => { const a = r + 0.05 + ((d - 0.1) * (n - 1 - (i % n))) / n, z = h - 3 - ((h - 6) * (Math.floor(i / n) + 1)) / rows; return [a + 0.02, a + (d - 0.1) / n - 0.02, z + 1, z + (h - 6) / rows - 0.6] as const; };
  const cells = Array.from({ length: rows * n }, (_, i) => cell(i));
  const bits = cells.map(([a, b, lo, hi], i) => { const m = (a + b) / 2, y = (lo + hi) / 2; return i % 3 === 0 ? path(R(m, lo + 1.2), R(m, hi - 1.4)) : i % 3 === 1 ? path(R(a + 0.035, y), R(b - 0.035, y)) : path(R(m, y), R(m, y + 0.1)); }).join("");
  return (
    <g>
      <Shadow k={k} c={c} r={r} w={0.17} d={d} h={14} />
      <Block k={k} c={c} r={r} w={0.17} d={d} h={h} wall={frame} win={null} cornice={golden ? "#f6d77a" : "#8c6247"} plinth={false} />
      <path d={cells.slice(lit).map((q) => rect(R, ...q)).join("")} fill={golden ? "#7a5a1c" : "#33444d"} />{lit > 0 && <path d={cells.slice(0, lit).map((q) => rect(R, ...q)).join("")} fill="#ffe9ad" />}
      <path d={bits} stroke={golden ? "#fffdf5" : IVORY} strokeWidth="2.1" strokeLinecap="round" />
      {golden && <path d={path([c + 0.09, r + d / 2 - 0.12, h + 1], [c + 0.09, r + d / 2, h + 9], [c + 0.09, r + d / 2 + 0.12, h + 1])} stroke="#f6d77a" strokeWidth="2.6" fill="none" strokeLinejoin="round" />}
    </g>
  );
}

/** Glazen traptoren met een verlichte wervelende trap. */
function StairTower({ k, c, r, h, cap }: { k: Kit; c: number; r: number; h: number; cap: string }) {
  const F = onO(c, r, 0.27), turns = Math.round(h / 17), sweep = Array.from({ length: turns }, (_, i) => { const z = 3 + i * ((h - 6) / turns), q = (h - 6) / turns; return path(...[130, 100, 70, 45, 20, -10, -40].map((g, j) => F(g, z + (q * 0.78 * j) / 6))); }).join("");
  return (
    <g>
      <Drum k={k} c={c} r={r} rx={0.27} h={h} hex="#8fbfc4" /><path d={sweep} stroke="#d98f2b" strokeWidth="4.6" fill="none" strokeLinecap="round" /><path className={anim(k, "ca-licht")} d={sweep} stroke="#ffe38f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d={[110, 45, -20].map((g) => path(F(g, 0), F(g, h))).join("")} stroke="#f4f7f2" strokeWidth="1.2" /><Drum k={k} c={c} r={r} rx={0.31} z={h} h={3} hex={IVORY} /><Dome k={k} c={c} r={r} z={h + 3} rx={0.27} h={12} hex={cap} ribs={4} />
    </g>
  );
}

const Podium = ({ k, h, wall = STONE, floors = 1, seed = 3, q, gap = 1.22, win = "boog" as const, trim = "#fffaf0" }: { k: Kit; h: number; wall?: string; floors?: number; seed?: number; q: Rect; gap?: number; win?: "boog" | "raster"; trim?: string }) => <Block k={k} {...q} h={h} wall={wall} floors={floors} win={win} trim={trim} glass={win === "raster" ? "#7fb0b8" : undefined} gap={[gap - 0.2, gap + 0.2]} seed={seed} cornice="#f6efe0" />;
const InHall = ({ k, p, s }: { k: Kit; p: P3; s: number }) => <g transform={at(p)}><Skeleton k={k} hex="#fbf4e2" s={s} /></g>;

type Props = Pick<BuildingArtProps, "phase" | "style" | "golden" | "collection"> & { k: Kit; level: number };
export function Skeletmuseum({ k, phase: ph, style, level, golden = false, collection = 0 }: Props) {
  const ds = { u: 1.22, row: ph === 1 ? 2.1 : ph === 5 ? 2.12 : 2.08 };
  const marks = { id: "skelet", level, hue: RED, door: ds };
  const porch = <g><Block k={k} c={0.95} r={1.78} w={0.54} d={0.32} h={20} wall={IVORY} win={null} /><Roof k={k} c={0.95} r={1.78} w={0.54} d={0.32} z={20} h={11} ic={0.33} ir={0} over={0.06} hex={COPPER} end={IVORY} lines={3} /></g>;
  let body: ReactNode = null, classic = false;
  if (ph === 1) body = <>
    <Flat c={0.32} r={0.42} w={1.8} d={1.5} fill={GREEN.plein} />
    <RibHall k={k} c={0.42} r={0.58} w={1.6} d={1.2} z={0} h={36} ribs={5} inside={<InHall k={k} p={[2.02, 1.2, 1]} s={0.62} />} />{porch}
  </>;
  if (ph === 2) body = <>
    <Podium k={k} q={{ c: 0.32, r: 0.4, w: 1.82, d: 1.68 }} h={19} />
    <RibHall k={k} c={0.42} r={0.55} w={1.6} d={1.35} z={19} h={36} ribs={7} inside={<InHall k={k} p={[2.02, 1.25, 20]} s={0.62} />} />
  </>;
  if (ph === 3) body = <>
    <Podium k={k} q={{ c: 0.32, r: 0.4, w: 1.82, d: 1.68 }} h={37} floors={2} />
    <Drum k={k} c={0.5} r={0.62} rx={0.16} h={78} hex={IVORY} /><Drum k={k} c={0.5} r={0.62} rx={0.21} z={78} h={4} hex={COPPER} />
    <RibHall k={k} c={0.42} r={0.55} w={1.6} d={1.35} z={37} h={38} ribs={8} breathe inside={<InHall k={k} p={[2.02, 1.25, 38]} s={0.66} />} />
    <g transform={at([0.5, 0.62, 82])}><path d="M0 0V-9" stroke="#6c5b48" strokeWidth="2" /><Anim k={k} name="ca-wieg" origin="0px -9px" style={{ animationDuration: "2.6s" }}><path d="M-13-13L12-8" stroke={dark(IVORY, 0.4)} strokeWidth="5" strokeLinecap="round" /><path d="M-13-13.8L12-8.8M-14.5-16h0M-15-11.5h0M13.5-11h0M13-6.5h0" stroke="#fffaf0" strokeWidth="4.4" strokeLinecap="round" /></Anim></g>
  </>;
  if (ph === 4) body = <>
    <Podium k={k} q={{ c: 0.55, r: 0.22, w: 1.75, d: 1.1 }} h={40} floors={2} />
    <RibHall k={k} c={0.6} r={0.28} w={1.64} d={0.98} z={40} h={36} ribs={8} breathe inside={<InHall k={k} p={[2.24, 0.78, 41]} s={0.6} />} />
    <Podium k={k} q={{ c: 0.55, r: 1.34, w: 1.75, d: 0.74 }} h={20} wall="#cfa583" seed={8} />
    <RibHall k={k} c={0.62} r={1.38} w={1.62} d={0.66} z={20} h={22} ribs={8} thick={3.4} tint="#bfdcd3" />
    <StairTower k={k} c={0.36} r={1.42} h={74} cap={COPPER} />
  </>;
  if (ph === 5) {
    const base = { c: 0.3, r: 0.32, w: 1.86, d: 1.8 }, mid = { c: 1.23, r: 1.12 };
    if (style === "klassiek") {
      const o = noPanes(); classic = true;
      addWindows(o, onO(mid.c, mid.r, 0.58), -42, 132, 48, 1, 24, "boog", 5);
      body = <>
        <Podium k={k} q={base} h={44} floors={2} wall="#e3d4b6" />
        <Block k={k} c={0.5} r={0.4} w={1.46} d={1.44} z={44} h={5} wall={IVORY} win={null} cornice={null} />
        <Drum k={k} c={mid.c} r={mid.r} rx={0.58} z={48} h={24} hex={IVORY} /><PanesView o={o} trim="#cbb78f" />
        <Drum k={k} c={mid.c} r={mid.r} rx={0.64} z={71} h={4} hex="#f6efe0" /><Dome k={k} c={mid.c} r={mid.r} z={75} rx={0.6} h={36} hex={COPPER} ribs={9} rib="#fbf4e2" />
        <Drum k={k} c={mid.c} r={mid.r} rx={0.11} z={110} h={9} hex={IVORY} /><g transform={at([mid.c, mid.r, 119])}><Skeleton k={k} hex="#e0a526" s={0.62} /></g>
      </>;
    } else if (style === "modern") {
      const R = 0.62, spire = (f: number) => Array.from({ length: 10 }, (_, i) => { const t = (i * 2 * Math.PI) / 10 + 0.2, q = (v: number, rr: number, z: number): P3 => [mid.c + rr * Math.cos(t + v), mid.r + rr * Math.sin(t + v), z]; return Math.sin(t + Math.PI / 4) * f >= -0.2 * f ? path(q(0, R + 0.16, 30), q(0.06, R + 0.13, 52), q(0.12, R + 0.02, 74), q(0.2, R - 0.16, 94), q(0.3, R - 0.36, 112), q(0.42, 0.12, 128)) : ""; }).join("");
      const F = onO(mid.c, mid.r, 0.5);
      body = <>
        <Podium k={k} q={base} h={30} floors={2} wall="#e6e8e0" win="raster" trim="#fbfbf5" />
        <path d={spire(-1)} stroke={dark(IVORY, 0.28)} strokeWidth="4" fill="none" strokeLinecap="round" />
        <Drum k={k} c={mid.c} r={mid.r} rx={0.5} z={30} h={56} hex="#9cc9cd" /><path d={[44, 58, 72].map((z) => path(...[134, 100, 70, 45, 20, -10, -44].map((g) => F(g, z)))).join("")} stroke="#eef6f2" strokeWidth="1.6" fill="none" /><path className={anim(k, "ca-licht")} d={path(...Array.from({ length: 13 }, (_, i) => F(134 - ((i * 15) % 180), 33 + i * 4)))} stroke="#ffe38f" strokeWidth="2.6" fill="none" strokeLinejoin="round" />
        <Dome k={k} c={mid.c} r={mid.r} z={86} rx={0.42} h={22} hex="#b7dadb" ribs={5} rib="#eef6f2" />
        <path d={spire(1)} stroke={dark(IVORY, 0.42)} strokeWidth="4.8" fill="none" strokeLinecap="round" transform="translate(1.2 .8)" /><path d={spire(1)} stroke="#fbf4e2" strokeWidth="4.4" fill="none" strokeLinecap="round" />
        <Drum k={k} c={mid.c} r={mid.r} rx={0.15} z={126} h={4} hex="#e0a526" /><path d={path([mid.c, mid.r, 130], [mid.c, mid.r, 146])} stroke="#e0a526" strokeWidth="2.4" strokeLinecap="round" />
      </>;
    } else {
      const vines = [0.14, 0.36, 0.86].map((v, i) => path([base.c + base.w * v, base.r + base.d + 0.05, 31], [base.c + base.w * v, base.r + base.d + 0.05, 18 - i * 3])).join("") + [0.1, 0.3, 0.5, 0.72, 0.9].map((v, i) => path([base.c + base.w + 0.05, base.r + base.d * v, 31], [base.c + base.w + 0.05, base.r + base.d * v, 21 - (i % 3) * 5])).join("");
      body = <>
        <Podium k={k} q={base} h={30} floors={1} wall="#c98d6a" /><Flat c={0.36} r={0.38} w={1.74} d={1.68} z={30.6} fill={GREEN.gras2} /><path d={vines} stroke={GREEN.mid} strokeWidth="5" strokeLinecap="round" /><path d={vines} stroke={GREEN.licht} strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />
        <Tree k={k} p={[0.5, 0.5, 30]} s={0.9} /><Tree k={k} p={[1.95, 0.5, 30]} s={0.75} kind="bloesem" /><Tree k={k} p={[0.5, 1.8, 30]} s={0.7} kind="bloesem" />
        <Block k={k} c={0.62} r={0.62} w={1.24} d={1.12} z={30} h={14} wall="#c98d6a" win="boog" cornice="#f6efe0" plinth={false} />
        <RibHall k={k} c={0.66} r={0.66} w={1.16} d={1.04} z={44} h={42} ribs={6} tint="#bfe0c6" breathe inside={<g transform={at([1.82, 1.18, 45])}><path d="M0 0V-14" stroke="#7b6955" strokeWidth="3" /><path d="M-9-15a7 7 0 0 1 6-10a7 7 0 0 1 11 4a6 6 0 0 1-3 10H-4a6 6 0 0 1-5-4Z" fill={GREEN.mid} /></g>} />
        <Tree k={k} p={[1.98, 1.92, 30]} s={0.62} kind="struik" /><Tree k={k} p={[1.2, 1.95, 30]} s={0.62} kind="struik" /><Tree k={k} p={[1.98, 1.35, 30]} s={0.6} kind="struik" />
        <g transform={at([1.24, 1.18, 91])}><Tree k={k} p={[0, 0, 0]} s={0.72} /></g>
      </>;
    }
  }
  const big = ph >= 4;
  return (
    <g>
      <Lawn paths={[{ c: ds.u - 0.2, r: ds.row, w: 0.4, d: 2.92 - ds.row }, ...(ph >= 2 ? [{ c: 2.22, r: 0.7, w: 0.7, d: 1.6 }] : [{ c: 2.2, r: 0.75, w: 0.5, d: 0.95 }]), ...(big ? [{ c: ds.u, r: 2.42, w: 2.92 - ds.u, d: 0.2 }] : [])]} />
      <Shadow k={k} c={0.35} r={0.4} w={1.8} d={1.7} h={ph === 1 ? 30 : 58} /><MarksBack k={k} {...marks} />
      <Tree k={k} p={[2.62, 0.34, 0]} s={0.95} />{big && <Block k={k} c={2.2} r={0.1} w={0.5} d={0.42} h={22} wall="#cfa583" win="boog" />}
      {body}
      <Vitrine k={k} c={big ? 2.5 : 2.36} r={0.82} d={ph === 1 ? 0.8 : 1} h={ph === 1 ? 19 : ph < 4 ? 25 : 28} rows={ph === 1 ? 3 : 4} n={ph === 1 ? 5 : 6} collection={collection} golden={golden} />
      {classic && <Portico k={k} u={ds.u} row={ds.row} h={32} w={1.1} d={0.34} hex={IVORY} roof={COPPER} n={5} />}
      <Door row={ds.row} u={ds.u} hex={RED} trim="#fffaf0" />
      {ph >= 2 && <><Flowers c={0.36} r={2.22} w={0.5} d={0.16} hue={["#d9695a", "#fbf6ea"]} /><Flowers c={1.52} r={2.22} w={0.55} d={0.14} hue={["#d9695a", "#f1d27a"]} /><Hedge k={k} c={2.84} r={0.72} w={0.09} d={1.2} />{ph < 5 && <Parasol k={k} p={[2.5, 2.12, 0]} hue={RED} />}</>}
      {ph < 4 && <Tree k={k} p={[0.28, 2.52, 0]} kind={ph === 1 ? "struik" : "rond"} s={ph === 1 ? 1.1 : 0.8} />}
      {big && <><Water k={k} shape={ring(0.5, 2.5, 0.27, 0.16, 20)} /><Tree k={k} p={[0.16, 2.3, 0]} s={0.6} /></>}
      {ph >= 3 && <><Lamp p={[ds.u - 0.32, 2.6, 0]} /><Hedge k={k} c={1.75} r={2.86} w={0.62} d={0.08} h={5} /></>}
      {level < 6 && <Tree k={k} p={[2.7, 2.7, 0]} kind={ph >= 3 ? "bloesem" : "struik"} s={0.8} />}
      {ph === 5 && level < 5 && <g><Prism k={k} shape={ring(1.9, 2.66, 0.17, 0.17, 14)} h={7} hex={STONE} /><g transform={at([1.9, 2.66, 8])}><Skeleton k={k} s={0.95} /></g></g>}
      <MarksFront k={k} {...marks} door={{ u: ds.u, row: classic ? ds.row + 0.36 : ds.row }} statue={<Skeleton k={k} s={ph === 5 ? 0.95 : 0.7} />} />
    </g>
  );
}
