import type { ReactNode } from "react";
import type { BuildingArtProps } from "@/components/city/contracts";
import { project } from "@/lib/city/map";
import { Emblem } from "./emblems";
import type { P3 } from "./iso";
import { addWindows, Anim, anim, arch, at, Block, Cone, dark, Dome, dot, Drum, Flat, Flowers, GREEN, Hedge, INK, Lamp, Lawn, light, noPanes, onL, onO, onR, PanesView, Parasol, path, poly, Prism, rect, ring, Roof, sh, Shadow, Tree, Vault, type Face, type Kit, type Rect, type TreeKind, type XY } from "./kit";
import { Door, MarksBack, MarksFront, Portico, Statue } from "./marks";

/** Gebouwen met een eigen ontwerp. Elk ontwerp staat op een gedeeld perceel dat per fase meegroeit. */
type Phase = BuildingArtProps["phase"];
type Style = BuildingArtProps["style"];
interface CoreProps { k: Kit; ph: Phase; style: Style }
interface Design {
  hue: string; wall: string; wing: string; roof: string; tree: TreeKind; flowers: string[];
  /** Kern, getekend op maaiveld rond (1.22, 1.2); wordt opgetild zodra er een onderbouw is. */
  core: (p: CoreProps) => ReactNode;
  /** Extra's in de tuin vóór het gebouw. */
  garden?: (p: CoreProps) => ReactNode;
  /** Eigen onderbouw en deur in plaats van het gedeelde blok. */
  own?: boolean; door?: (ph: Phase) => { u: number; row: number };
}
const IVORY = "#efe6d2", COPPER = "#5e9c86", GOLD = "#e0a526";
const pulse = (k: Kit, ph: Phase): Kit => ({ ...k, a: k.a && ph >= 3 });
const org = (c: number, r: number, z = 0) => { const p = project(c, r, z); return `${p.x.toFixed(0)}px ${p.y.toFixed(0)}px`; };
/** Punten langs een lijn in het schermvlak: a naar rechts, b naar voren (in tegels). */
const turned = (c: number, r: number, a: number, b: number, n = 36, p = 2): XY[] => Array.from({ length: n }, (_, i) => { const t = (i * 2 * Math.PI) / n, x = Math.sign(Math.cos(t)) * a * Math.abs(Math.cos(t)) ** (2 / p), y = Math.sign(Math.sin(t)) * b * Math.abs(Math.sin(t)) ** (2 / p); return [c + (x + y) * Math.SQRT1_2, r + (y - x) * Math.SQRT1_2]; });
const along = (shape: XY[]): Face => (u, z) => { const n = shape.length, x = ((u / 360) * n + n) % n, i = Math.floor(x), f = x - i, p = shape[i], q = shape[(i + 1) % n]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, z]; };

/* ---- Spierarena ---- */

function Arena({ k, ph, style }: CoreProps) {
  const c = 1.2, r = 1.18, A = 1.2, B = 0.86, h = [0, 20, 24, 36, 38, 46][ph], n = ph >= 3 ? 14 : 12, wall = style === "modern" && ph === 5 ? "#dfe5e2" : "#e2cfae", o = noPanes(), F = onO(c, r, A, B);
  addWindows(o, F, -44, 60, 4, ph >= 3 ? 2 : 1, (h - 7) / (ph >= 3 ? 2 : 1), "boog", 3); addWindows(o, F, 98, 134, 4, ph >= 3 ? 2 : 1, (h - 7) / (ph >= 3 ? 2 : 1), "boog", 6);
  const lift = ph === 5 ? 28 : 23, el = (f: number, z: number): P3[] => ring(c, r, A * f, B * f, 36).map(([x, y]) => [x, y, z]);
  const ribs = Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) * 2 * Math.PI) / n, q = (f: number, z: number): P3 => [c + A * f * Math.cos(t), r + B * f * Math.sin(t), z];
    return { front: Math.sin(t + Math.PI / 4) > 0, all: path(q(1.03, h - 2), q(0.98, h + lift * 0.42), q(0.82, h + lift * 0.8), q(0.58, h + lift)), belly: path(q(1.005, h + lift * 0.2), q(0.95, h + lift * 0.5), q(0.8, h + lift * 0.8), q(0.7, h + lift * 0.92)), shine: path(q(0.985, h + lift * 0.34), q(0.92, h + lift * 0.58), q(0.8, h + lift * 0.8)) };
  });
  const side = (front: boolean) => { const g = ribs.filter((x) => x.front === front), j = (key: "all" | "belly" | "shine") => g.map((x) => x[key]).join(""); return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={j("all")} stroke={dark(IVORY, 0.3)} strokeWidth="3.4" /><path d={j("all")} stroke="#f7efdc" strokeWidth="2.2" /><path d={j("belly")} stroke="#8a2d28" strokeWidth="8" /><path d={j("belly")} stroke="#c2493d" strokeWidth="6" /><path d={j("shine")} stroke="#e88873" strokeWidth="1.6" /></g>; };
  const P = (p: P3[], fill: string) => <path d={poly(...p)} fill={fill} />;
  return (
    <g>
      <Prism k={k} shape={ring(c, r, A, B, 36)} h={h} hex={wall} /><PanesView o={o} trim="#fffaf0" glass="#5a3b3a" />
      {ph >= 2 && <Prism k={k} shape={ring(c, r, A + 0.02, B + 0.02, 36)} h={3.6} hex="#a8573f" top={null} />}
      <Prism k={k} shape={ring(c, r, A + 0.05, B + 0.05, 36)} z={h - 3} h={4} hex="#f6efe0" />
      {P(el(0.86, h + 1), "#b9503f")}{P(el(0.75, h - 2.5), "#d98d74")}{P(el(0.64, h - 6), "#8b3a30")}{P(el(0.55, h - 9), "#8fbf6d")}
      <path d={poly(...el(0.44, h - 9)) + path([c - A * 0.0, r - B * 0.44, h - 9], [c, r + B * 0.44, h - 9])} stroke="#f4f8e8" strokeWidth="1.3" fill="none" /><path d={[0.9, 0.98].map((v) => el(v, h + 1).filter((_, i) => i % 2).map((p) => path(p, [p[0], p[1], p[2] + 0.1])).join("")).join("")} stroke="#6d2f2a" strokeWidth="2" strokeLinecap="round" />
      {side(false)}
      {ph >= 3 && <Anim k={k} name="ca-schuif" style={{ ["--dx" as string]: "5px", ["--dy" as string]: "-2.5px" }}><path d={[3, 4, 5, 6].map((i) => { const a = 180 + i * 14 - 6; const G = onO(c, r, A * 0.98, B * 0.98), H = onO(c, r, A * 0.72, B * 0.72); return poly(G(a, h + 13), G(a + 10, h + 13), H(a + 10, h + 21), H(a, h + 21)); }).join("")} fill="#fbf3df" stroke="#d9b98a" strokeWidth=".8" /></Anim>}
      <path d={poly(...el(0.58, h + lift))} stroke={dark(IVORY, 0.35)} strokeWidth="5" fill="none" /><path d={poly(...el(0.58, h + lift + 1))} stroke="#fbf4e2" strokeWidth="3" fill="none" />
      <Anim k={pulse(k, ph)} name="ca-adem" origin={org(c, r, h + lift)}>{side(true)}</Anim>
      {ph === 5 && style === "klassiek" && <g><Drum k={k} c={c} r={r} rx={0.26} z={h + lift} h={5} hex={IVORY} /><g transform={`translate(0 ${-h - lift - 5})`}><Statue k={k} p={[c, r, 0]} metal={GOLD} s={1.35} /></g></g>}
      {ph === 5 && style === "modern" && <g>{[[-0.86, 0.5], [0.5, -0.86], [0.92, 0.42], [0.36, 0.86]].map(([x, y]) => <g key={x} transform={at([c + A * x, r + B * y, h])}><path d="M0 0V-58" stroke="#6b7f88" strokeWidth="2.6" /><path d="M-8-68H8V-57H-8Z" fill="#33444d" /><path d="M-5-65h0M0-65h0M5-65h0M-5-60h0M0-60h0M5-60h0" stroke="#fff1b8" strokeWidth="3.2" strokeLinecap="round" /></g>)}</g>}
      {ph === 5 && style === "tuin" && <g>{[128, 100, 72, 45, 18, -10, -38].map((g, i) => <Tree key={g} k={k} p={onO(c, r, A * 0.97, B * 0.97)(g, h)} s={0.5} kind={i % 2 ? "bloesem" : "rond"} />)}<path d={[120, 86, 58, 30, 4, -24].map((g, i) => path(F(g, h - 2), F(g, h - 14 - (i % 3) * 5))).join("")} stroke={GREEN.mid} strokeWidth="5.4" strokeLinecap="round" /></g>}
    </g>
  );
}

/* ---- Hersenkoepel ---- */

const LOBE = "M-25 2C-30-8-28-21-24-29C-25-40-14-48-5-45C2-52 15-49 18-42C28-41 33-32 30-24C36-16 34-4 28 0C25 10 13 14 4 11C-6 16-20 13-25 2Z";
const SULCI = "M-7-45C-12-37-2-34-5-26C-8-18-18-20-20-13M17-42C10-38 14-30 7-27C0-24 4-15-4-13C-9-11-8-3-15-2M30-25C23-27 22-20 16-19C10-18 12-10 6-8C1-6 3 3-3 5M33-9C26-12 24-5 18-5C13-4 15 4 9 6M-25-29C-19-32-14-27-16-22M25-39C20-37 21-32 25-31M-27-8C-22-10-20-5-24-2M4-46C3-41 8-39 6-35";
/** Eén hersenhelft; f = 1 rechts, -1 links in beeld. */
function Half({ k, p, f, s, hex, green }: { k: Kit; p: XY; f: 1 | -1; s: number; hex: string; green?: boolean }) {
  const sunny = (f === -1) !== k.m, o = project(p[0], p[1]);
  return (
    <g transform={`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) scale(${(f * s).toFixed(2)} ${s})`}>
      <path d={LOBE} fill={hex} />
      <path d={sunny ? "M-25 2C-30-8-28-21-24-29C-25-40-14-48-5-45C-16-30-15-8 4 11C-6 16-20 13-25 2Z" : "M18-42C28-41 33-32 30-24C36-16 34-4 28 0C25 10 13 14 4 11C22-2 25-24 18-42Z"} fill={dark(hex, 0.2)} />
      <path d={sunny ? "M29-23C34-15 33-5 27-1C28-12 24-30 14-44C27-43 31-32 29-23Z" : "M-23-28C-24-38-14-46-5-44C-14-36-20-22-20-4C-28-10-27-21-23-28Z"} fill={light(hex, 0.38)} />
      <path d={SULCI} stroke={green ? "#3f6d49" : dark(hex, 0.42)} strokeWidth={green ? 5.4 : 3} fill="none" strokeLinecap="round" /><path d={SULCI} transform={`translate(${sunny ? 1 : -1} 1.6)`} stroke={green ? GREEN.licht : light(hex, 0.5)} strokeWidth={green ? 2.4 : 1} fill="none" strokeLinecap="round" />
      <path d={LOBE} stroke={dark(hex, 0.42)} strokeWidth="1.6" fill="none" />
    </g>
  );
}
function Brein({ k, ph, style }: CoreProps) {
  const c = 1.16, r = 1.16, five = ph === 5, modern = five && style === "modern", hex = modern ? "#9ccbd0" : "#dda394", z = [0, 13, 17, 34, 36, 40][ph], shape = turned(c, r, 1.16, 0.74, 40, 2.6), o = noPanes(), F = along(shape), n = ph >= 3 ? 2 : 1;
  addWindows(o, F, 96, 176, 3, n, (z - 4) / n, five && style === "klassiek" ? "boog" : "hoog", 4); addWindows(o, F, 4, 66, 3, n, (z - 4) / n, five && style === "klassiek" ? "boog" : "hoog", 9);
  const x = 0.47, S = ph >= 3 ? 1.06 : 0.98, H = 48 * S, L: XY = [c - x, r + x], R: XY = [c + x, r - x];
  const spark = (q: XY, f: number) => { const p = project(q[0], q[1], z + 3); return [[-14, -33], [10, -36], [23, -28], [-10, -8], [12, -13], [26, -6], [2, 2]].map(([a, y]) => dot(p.x + f * S * a, p.y + S * y, 2)).join(""); };
  const mid = project(c, r, z), tower = (q: XY, i: number) => <g key={i}><Drum k={k} c={q[0]} r={q[1]} rx={0.21} h={58} hex={IVORY} /><path className={anim(k, "ca-licht")} style={k.a ? { animationDelay: `${i * -0.9}s` } : undefined} d={[14, 26, 38, 50].map((v) => [100, 45, -10].map((g) => path(onO(q[0], q[1], 0.21)(g, v), onO(q[0], q[1], 0.21)(g, v + 0.1))).join("")).join("")} stroke="#f3b93f" strokeWidth="3.8" strokeLinecap="round" /><Drum k={k} c={q[0]} r={q[1]} rx={0.25} z={58} h={3} hex="#f6efe0" /><Dome k={k} c={q[0]} r={q[1]} z={61} rx={0.21} h={13} hex={COPPER} ribs={4} /></g>;
  const front = c + 0.74 * Math.SQRT1_2;
  return (
    <g>
      {ph >= 4 && tower([2.5, 0.42], 0)}
      <Prism k={k} shape={shape} h={z} hex={five ? "#e6dac2" : "#b0614a"} /><PanesView o={o} /><Prism k={k} shape={turned(c, r, 1.2, 0.78, 40, 2.6)} z={z - 3} h={4} hex="#f6efe0" top={five && style === "tuin" ? GREEN.gras2 : undefined} />
      {[R, L].map((q, i) => <g key={i} transform={`translate(0 ${-z - 3})`}><Half k={k} p={q} f={i ? -1 : 1} s={S} hex={hex} green={five && style === "tuin"} /></g>)}
      <g transform={`translate(${mid.x.toFixed(1)} ${mid.y.toFixed(1)})`}>
        <path d="M-15-22Q0-34 15-22V-9Q0-21-15-9Z" fill="#7fb0b8" /><path d="M-15-22Q0-34 15-22V-19Q0-31-15-19Z" fill="#f6efe0" /><path d="M-15-9Q0-21 15-9V-6Q0-18-15-6Z" fill="#f6efe0" /><path d="M-8-26V-13M0-28V-15M8-26V-13" stroke="#f6efe0" strokeWidth="1.6" /><path d="M-4-20h0M5-19h0" stroke="#ffe38f" strokeWidth="4" strokeLinecap="round" />
      </g>
      {ph >= 3 && <><path className={anim(k, "ca-licht")} d={spark(L, -1)} fill="#ffe38f" /><path className={anim(k, "ca-licht")} style={k.a ? { animationDelay: "-1.4s" } : undefined} d={spark(R, 1)} fill="#ffe38f" /></>}
      <Block k={k} c={front - 0.36} r={front - 0.2} w={0.54} d={0.5} h={20} wall={five ? IVORY : "#c98368"} win={null} /><Roof k={k} c={front - 0.36} r={front - 0.2} w={0.54} d={0.5} z={20} h={10} ic={0.33} ir={0} over={0.06} hex={COPPER} end={five ? IVORY : "#c98368"} lines={3} />
      {ph >= 4 && tower([0.42, 2.5], 1)}
      {five && style === "klassiek" && [L, R].map((q, i) => <g key={i}><Drum k={k} c={q[0]} r={q[1]} rx={0.13} z={z + H - 3} h={11} hex={IVORY} /><Dome k={k} c={q[0]} r={q[1]} z={z + H + 8} rx={0.13} h={9} hex={GOLD} ribs={0} /></g>)}
      {modern && [L, R].map((q, i) => <g key={i} transform={at([q[0], q[1], z + H - 2])}><path d="M0 0V-30" stroke="#5d7f8a" strokeWidth="2.4" /><path className={anim(k, "ca-licht")} d={dot(0, -31, 3.4)} fill={GOLD} /><ellipse cy="-14" rx="9" ry="3.6" stroke="#eef6f2" strokeWidth="2" fill="none" /></g>)}
      {five && style === "tuin" && [L, R].map((q, i) => <Tree key={i} k={k} p={[q[0], q[1], z + H - 3]} s={0.8} kind={i ? "bloesem" : "rond"} />)}
    </g>
  );
}

/* ---- Fysiologiecentrale ---- */

function WaterTower({ k, c, r, base, hex, level, delay }: { k: Kit; c: number; r: number; base: number; hex: string; level: number; delay: number }) {
  const F = onO(c, r, 0.42), leg = [135, 45, -45].map((g) => path(onO(c, r, 0.34)(g, 0), onO(c, r, 0.3)(g, base))).join("");
  return (
    <g>
      <Drum k={k} c={c} r={r} rx={0.14} h={base} hex="#b7694f" /><path d={leg} stroke="#3c4f59" strokeWidth="3.4" /><path d={path(onO(c, r, 0.33)(135, base * 0.2), onO(c, r, 0.31)(45, base * 0.75), onO(c, r, 0.33)(-45, base * 0.2)) + path(onO(c, r, 0.33)(135, base * 0.75), onO(c, r, 0.33)(45, base * 0.2), onO(c, r, 0.31)(-45, base * 0.75))} stroke="#5a707a" strokeWidth="1.4" fill="none" />
      <Drum k={k} c={c} r={r} rx={0.46} z={base - 2} h={4} hex="#e9dfcb" /><Drum k={k} c={c} r={r} rx={0.42} z={base + 2} h={26} hex={hex} />
      <path d={rect(F, 34, 60, base + 5, base + 25)} fill="#24424a" /><Anim k={k} name="ca-schuif" style={{ ["--dy" as string]: "4px", animationDelay: `${delay}s` }}><path d={rect(F, 36, 58, base + 6 + (level > 0.5 ? 4 : 0), base + 6 + 16 * level)} fill="#7fd0dd" /></Anim><path d={[10, 15, 20].map((z) => path(F(62, base + z), F(68, base + z))).join("")} stroke="#fbf6ea" strokeWidth="1.4" />
      <Cone k={k} shape={ring(c, r, 0.48, 0.48, 24)} z={base + 28} h={18} hex={COPPER} /><Drum k={k} c={c} r={r} rx={0.05} z={base + 45} h={6} hex={GOLD} />
    </g>
  );
}
function Fysio({ k, ph }: CoreProps) {
  const tall = ph >= 3 ? 40 : 28, q = { c: 0.95, r: 1.12, w: 1.12, d: 0.82 };
  const pipe = path(onO(0.62, 1.12, 0.42)(-45, tall + 13), onO(1.72, 0.6, 0.42)(135, tall + 16));
  return (
    <g>
      <WaterTower k={k} c={1.72} r={0.6} base={tall + 8} hex="#5fa3b5" level={0.55} delay={-2.3} /><WaterTower k={k} c={0.62} r={1.12} base={tall} hex="#c56f52" level={0.95} delay={0} />
      <path d={pipe} stroke="#3c4f59" strokeWidth="6" /><path d={pipe} transform="translate(0 -1.2)" stroke="#8fa3ad" strokeWidth="2" />
      <Block k={k} {...q} h={ph >= 3 ? 30 : 25} floors={ph >= 3 ? 2 : 1} wall="#8fc0c6" win="raster" trim="#f4f7f2" glass="#cfe6e4" cornice="#fbf6ea" seed={5} />
      <Roof k={k} {...q} z={ph >= 3 ? 31 : 26} h={11} ic={0.3} ir={0.3} hex="#bfe0dc" lines={3} />
      <path d={path([2.06, 1.3, 10], [2.25, 1.3, 10], [2.25, 1.3, 0]) + path([2.06, 1.7, 14], [2.32, 1.7, 14], [2.32, 1.7, 0])} stroke="#c56f52" strokeWidth="4" fill="none" strokeLinejoin="round" />
    </g>
  );
}

/* ---- Orgaankas ---- */

const PLANT = {
  maag: "M-3-25C0-25 1-20 1-18C6-23 13-19 12-11C11-1-1 2-6-3L-9-1L-11-5L-7-8C-2-6 0-9-1-12C-3-16-6-20-3-25Z",
  hart: "M0 1C-15-9-10-20 0-13C10-20 15-9 0 1Z", longen: "M-2-17C-6-24-12-15-12-5C-12 0-7-1-2-3ZM2-17C6-24 12-15 12-5C12 0 7-1 2-3Z", nier: "M2-19C10-20 12-13 10-6C8 0 1 1-2-3C-4-7 2-8 1-11C1-14-4-13-4-16C-3-19-1-19 2-19Z",
};
function Orgaankas({ k, ph }: CoreProps) {
  const h = ph >= 3 ? 26 : 22, g = "#b9dcd2", put = (p: P3, d: string, fill: string, s = 1) => <g transform={`${at(p)} scale(${k.m ? -s : s} ${s})`}><path d={d} fill={dark(fill, 0.3)} transform="translate(1.6 .8)" /><path d={d} fill={fill} /></g>;
  const glass = (q: Rect, seed: number, zz = h) => <Block k={k} {...q} h={zz} wall="#a9d2c9" win="raster" trim="#fbf6ea" glass={g} cornice="#fbf6ea" plinth seed={seed} unit={0.24} />;
  return (
    <g>
      {glass({ c: 0.34, r: 0.72, w: 1.78, d: 0.98 }, 101)}<Vault k={k} c={0.34} r={0.72} w={1.78} d={0.98} z={h} h={19} hex={g} ribs={8} end={g} />
      {put([2.12, 1.22, 3], PLANT.nier, "#a8503f", 0.95)}
      {glass({ c: 0.8, r: 0.5, w: 0.88, d: 1.5 }, 77, h + 5)}
      {put([1.02, 2, 4], PLANT.maag, "#e08f80", 0.98)}{put([1.68, 1.72, 4], PLANT.longen, "#d9756b", 0.85)}
      <Prism k={k} shape={ring(1.24, 1.25, 0.5, 0.5, 8, 0.5)} z={h + 5} h={14} hex="#a9d2c9" /><path d={[0, 1, 2].map((i) => { const s = ring(1.24, 1.25, 0.5, 0.5, 8, 0.5), p = s[(i + 7) % 8]; return path([p[0], p[1], h + 5], [p[0], p[1], h + 19]); }).join("")} stroke="#fbf6ea" strokeWidth="1.6" />
      <Prism k={k} shape={ring(1.24, 1.25, 0.54, 0.54, 8, 0.5)} z={h + 18} h={3} hex="#fbf6ea" /><Dome k={k} c={1.24} r={1.25} z={h + 21} rx={0.5} h={27} hex={g} ribs={7} rib="#fbf6ea" />
      <Anim k={pulse(k, ph)} name="ca-puls" origin={org(1.24, 1.25, h + 50)}>{put([1.24, 1.25, h + 46], PLANT.hart, "#c2493d", 1.15)}</Anim>
    </g>
  );
}

/* ---- Gewrichtspaviljoen ---- */

function Gewricht({ k, ph }: CoreProps) {
  const c = 1.05, r = 1.05, o = project(c, r, 34), f = k.m ? -1 : 1, F = onO(c, r, 0.72), win = noPanes();
  addWindows(win, F, -38, 128, 3, 1, 17, "boog", 5);
  return (
    <g>
      <Drum k={k} c={c} r={r} rx={0.78} h={5} hex="#d9cdb8" /><Drum k={k} c={c} r={r} rx={0.72} z={4} h={19} hex="#cf9f63" /><PanesView o={win} /><Drum k={k} c={c} r={r} rx={0.77} z={22} h={4} hex="#f6efe0" />
      <g transform={`translate(${o.x} ${o.y}) scale(${f} 1)`}>
        <path d="M27 14H57V50Q42 58 27 50Z" fill="#e2d5b8" /><path d="M43 14H57V50Q51 54 43 54.5Z" fill="#c3b492" /><circle cx="43" cy="16" r="16.5" fill="#efe6d2" /><path d="M46-.3A16.5 16.5 0 0 1 48 31.7C54 22 54 9 46-.3Z" fill="#cdbf9f" />
        <path d="M2-22L20-38L54 4L30 28L0 4Z" fill="#efe6d2" /><path d="M0 4L30 28L37 21L8-6Z" fill="#cdbf9f" /><path d="M33 54V41Q33 33 40 33Q47 33 47 41V55.5Q40 56 33 54Z" fill="#34525f" /><path d="M24-30L53 3" stroke="#fffaf0" strokeWidth="2.400" strokeLinecap="round" />
        <circle cy="-22" r="30" fill="#f3ebd8" /><path d="M9-50.600A30 30 0 0 1 3 7.800C19-6 22-33 9-50.600Z" fill="#d8caa9" />
        <g className={anim(pulse(k, ph), "ca-wieg")} style={k.a ? { transformOrigin: "0px -22px" } : undefined}>
          <path d="M-12 12C-34 6-45-18-34-40C-26-57-6-64 14-57L9-44C-6-49-19-44-25-32C-31-18-24-4-8 2Z" fill="#5e9c86" /><path d="M-12 12C-34 6-45-18-34-40C-38-20-28 0-10 6Z" fill="#3c7f78" /><path d="M9-44C-6-49-19-44-25-32C-31-18-24-4-8 2L-6-4C-18-9-23-20-19-30C-14-40-4-43 7-39Z" fill="#c9e0d6" /><path d="M-28-46L-23-40M-37-24H-30M-32-4L-25-8M-10-59L-8-51" stroke="#8fc0ab" strokeWidth="2.400" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

/* ---- Celatelier ---- */

function Cel({ k, ph }: CoreProps) {
  const shape = (f: number) => Array.from({ length: 40 }, (_, i): XY => { const t = (i * 2 * Math.PI) / 40, R = f * (0.93 + 0.07 * Math.sin(3 * t + 0.6) + 0.04 * Math.cos(5 * t)); return [1.2 + R * Math.cos(t), 1.18 + R * Math.sin(t)]; });
  const F = along(shape(1.02)), s = ph >= 3 ? 1.08 : 1, f = k.m ? -1 : 1;
  const lip = (z: number) => Array.from({ length: 21 }, (_, i) => path(F(-46 + i * 9, z), F(-46 + i * 9, z + 0.1))).join("");
  const o = project(1.2, 1.18, 14);
  return (
    <g>
      <Prism k={k} shape={shape(1)} h={14} hex="#cfa06a" /><path d={lip(4)} stroke="#e0a526" strokeWidth="5.4" strokeLinecap="round" /><path d={lip(11)} stroke="#f7e3a8" strokeWidth="5.4" strokeLinecap="round" />
      <Prism k={k} shape={shape(1.05)} z={14} h={3} hex="#fbf3df" />
      <g transform={`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) scale(${f * s} ${s})`}>
        <path d="M-41-4C-46-28-28-50-3-52C24-54 44-32 41-6C36 10 18 17 0 17C-20 17-36 10-41-4Z" fill="#a8d5cf" /><path d="M41-6C44-30 26-52 4-52C24-40 30-10 12 16C26 14 37 6 41-6Z" fill="#83b9b8" />
        <Anim k={pulse(k, ph)} name="ca-dein"><circle cx="3" cy="-17" r="16" fill="#5e4670" /><circle cx="1.6" cy="-18.4" r="14.4" fill="#80608c" /><circle cx="5" cy="-15" r="5.6" fill="#c9a9d6" /></Anim>
        <path d="M-31-13C-27-23-17-22-19-15C-21-7-32-5-31-13ZM21-34C28-38 35-30 30-26C25-23 16-30 21-34ZM19 2C26-4 35-1 31 4C27 8 15 8 19 2Z" fill="#d98040" /><path d="M-28-13l3-4l2 4l3-4M22-32l3 2l1-3l3 3M22 3l3-3l2 3l3-2" stroke="#ffe0b0" strokeWidth="1.5" fill="none" />
        <path d="M-25 2C-18-3-14 5-8 1M-22 7C-16 2-10 10-4 5M-19-35C-13-40-9-33-3-39" stroke="#3f8f95" strokeWidth="3.2" fill="none" strokeLinecap="round" /><path d="M-30-26h0M-13-30h0M24-14h0M10 8h0M-8-46h0M31-13h0" stroke="#c2493d" strokeWidth="4" strokeLinecap="round" />
        <path d="M-34-22C-30-38-18-46-6-47C-16-41-26-33-28-21Q-32-18-34-22Z" fill="#fff" opacity=".6" /><path d="M-41-4C-46-28-28-50-3-52C24-54 44-32 41-6" stroke="#f4fbf6" strokeWidth="2.6" fill="none" />
      </g>
    </g>
  );
}

/* ---- Medische bibliotheek ---- */

function Taal({ k, ph }: CoreProps) {
  const q = { c: 0.36, r: 0.5, w: 1.78, d: 1.45 }, h = ph >= 3 ? 40 : 34, L = onL(q.r + q.d + 0.01), R = onR(q.c + q.w + 0.01);
  const hues = ["#a8473a", "#2d4d69", "#5e9c86", "#d8a640", "#7b4f67", "#e9dcc2"], groups = hues.map(() => ""), bands: string[] = [];
  const spines = (F: Face, from: number, len: number, n: number, skip: XY | null, s: number) => { const w = len / n; for (let i = 0; i < n; i++) { const a = from + i * w, top = h - 5 - ((i * 7 + s) % 4) * 2.4; if (skip && a + w > skip[0] && a < skip[1]) { groups[(i + s) % 6] += rect(F, a + 0.008, a + w - 0.008, 20, top); continue; } groups[(i * 5 + s) % 6] += rect(F, a + 0.008, a + w - 0.008, 4, top); bands.push(path(F(a + 0.02, top - 5), F(a + w - 0.02, top - 5)) + path(F(a + 0.02, 10), F(a + w - 0.02, 10))); } };
  spines(L, q.c + 0.03, q.w - 0.06, 12, ph < 3 ? [1.02, 1.42] : null, 1); spines(R, q.r + 0.03, q.d - 0.06, 10, null, 4);
  const m = q.r + q.d / 2, page = (side: 1 | -1, z: number, g: number): P3[] => { const e = q.d / 2 + 0.16; const p = [0, 0.18, 0.4, 0.7, 1].map((v): P3 => [q.c - 0.1, m + side * e * v, z + [0, 8, 11, 9, 4][Math.round(v * 5) > 4 ? 4 : [0, 1, 2, 2, 3, 4][Math.round(v * 5)]] + g]); return [...p, ...p.map(([, r2, z2]): P3 => [q.c + q.w + 0.1, r2, z2]).reverse()]; };
  const z = h + 1, edge = (side: 1 | -1) => page(side, z, 4).slice(5).reverse(), lines = [0.22, 0.4, 0.58, 0.76].map((v) => path([q.c + 0.12, m + 0.88 * v, z + 13], [q.c + q.w - 0.12, m + 0.88 * v, z + 13]) + path([q.c + 0.12, m - 0.88 * v, z + 13], [q.c + q.w - 0.3, m - 0.88 * v, z + 13])).join("");
  return (
    <g>
      <Block k={k} {...q} h={h} wall="#7a4a3c" win={null} cornice="#f0e2c4" />{groups.map((d, i) => d && <path key={i} d={d} fill={hues[i]} />)}<path d={rect(R, q.r, q.r + q.d, 4, h - 3)} fill={INK} opacity={k.m ? 0 : 0.16} />{k.m && <path d={rect(L, q.c, q.c + q.w, 4, h - 3)} fill={INK} opacity=".16" />}<path d={bands.join("")} stroke="#f1d27a" strokeWidth="1.6" />
      <path d={poly(...page(-1, z, 0))} fill="#8a3429" /><path d={poly(...page(1, z, 0))} fill="#a8473a" />
      <path d={poly(...edge(-1), [q.c + q.w + 0.1, m, z + 1], ) } fill="#d8cbb0" /><path d={poly(...page(-1, z, 4))} fill="#fffaf0" /><path d={poly(...page(1, z, 4))} fill="#f1e8d4" /><path d={poly(...edge(1), [q.c + q.w + 0.1, m + 0.86, z + 2], [q.c + q.w + 0.1, m, z])} fill="#cdbfa2" />
      <path d={lines} stroke="#a99c86" strokeWidth="1.4" strokeDasharray="14 3 22 3" /><path d={path([q.c - 0.1, m, z + 4], [q.c + q.w + 0.1, m, z + 4])} stroke="#c7b895" strokeWidth="2" />
      <Anim k={pulse(k, ph)} name="ca-wieg" origin={org(q.c + q.w + 0.1, m, z + 4)}><path d={poly([q.c + q.w - 0.2, m - 0.05, z + 4], [q.c + q.w - 0.2, m + 0.06, z + 4], [q.c + q.w + 0.14, m + 0.06, z + 2], [q.c + q.w + 0.14, m + 0.06, z - 14], [q.c + q.w + 0.14, m, z - 11], [q.c + q.w + 0.14, m - 0.06, z - 14], [q.c + q.w + 0.14, m - 0.05, z + 2])} fill={GOLD} /></Anim>
    </g>
  );
}

/* ---- Statistiekatelier ---- */

function Stat({ k, ph }: CoreProps) {
  const hs = (ph >= 3 ? [20, 38, 58, 74, 56, 34, 18] : [16, 28, 42, 52, 40, 25, 14]), w = 0.262, hues = ["#4f8f95", "#d8a640", "#b0614a"];
  const tops = hs.map((h, i): P3 => [0.3 + w * (i + 0.5), 1.35, h + 11]);
  const q = tops.map((p) => project(...p)), curve = `M${q[0].x - 7} ${q[0].y + 1}` + q.map((p, i) => (i ? `S${(p.x - 4).toFixed(1)} ${(p.y - (i < 3 ? -5 : i === 3 ? 0 : 6)).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `L${p.x} ${p.y}`)).join("");
  return (
    <g>
      <Block k={k} c={0.3} r={0.5} w={1.84} d={0.4} h={12} wall="#cbb58f" win={null} />
      {hs.map((h, i) => <Block key={i} k={k} c={0.3 + w * i} r={0.78} w={w - 0.02} d={0.95} h={h} floors={Math.max(1, Math.round(h / 13))} wall={hues[i % 3]} win="hoog" seed={i * 4 + 2} unit={0.24} cornice="#f6efe0" gap={i === 3 && ph < 3 ? [1.08, 1.4] : undefined} />)}
      <path d={curve} stroke="#7c5a10" strokeWidth="5" fill="none" strokeLinecap="round" transform="translate(1 1.5)" /><path d={curve} stroke={GOLD} strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <path className={anim(pulse(k, ph), "ca-licht")} d={q.map((p) => dot(p.x, p.y, 3.2)).join("")} fill="#fffaf0" stroke="#b9503f" strokeWidth="1.8" />
    </g>
  );
}

/* ---- Hartpomp ---- */

function Hart({ k, ph }: CoreProps) {
  const t = ph >= 3 ? 10 : 0, red = "#bf4a3d", blue = "#4a6f96";
  const room = (c: number, r: number, rx: number, h: number, hex: string, d: number, top: string) => { const o = noPanes(); addWindows(o, onO(c, r, rx), -40, 130, 3, 1, h - 6, "rond", Math.round(c * 9 + r)); return <Anim k={pulse(k, ph)} name="ca-adem" origin={org(c, r)} style={{ animationDelay: `${d}s`, animationDuration: ".9s" }}><Drum k={k} c={c} r={r} rx={rx} h={h} hex={hex} /><PanesView o={o} /><Drum k={k} c={c} r={r} rx={rx + 0.04} z={h - 2} h={4} hex="#f6efe0" /><Dome k={k} c={c} r={r} z={h + 2} rx={rx} h={rx * 32} hex={top} ribs={5} /></Anim>; };
  return (
    <g>
      {room(0.86, 0.72, 0.42, 34 + t, light(blue, 0.12), 0, blue)}{room(1.72, 0.72, 0.4, 26 + t, light(red, 0.12), 0, red)}
      <path d={path([0.86, 0.72, 40 + t], [0.8, 0.6, 72 + t]) } stroke={dark(blue, 0.25)} strokeWidth="13" strokeLinecap="round" /><path d={path([0.86, 0.72, 40 + t], [0.8, 0.6, 72 + t])} stroke={blue} strokeWidth="10" strokeLinecap="round" />
      <g transform={at([1.28, 1.1, 40 + t])} fill="none" strokeLinecap="round"><path d="M-6 12V-26C-6-48 26-50 27-26V2" stroke={dark(red, 0.35)} strokeWidth="15" /><path d="M-6 12V-26C-6-48 26-50 27-26V2" stroke={red} strokeWidth="11.5" /><path d="M-9 6V-26C-8-40 4-45 14-43" stroke={light(red, 0.4)} strokeWidth="2.4" /><path d="M2-42V-52M11-44V-55M20-41V-50" stroke={dark(red, 0.2)} strokeWidth="5.5" /></g>
      {room(0.82, 1.55, 0.46, 24 + t, light(blue, 0.05), -0.45, dark(blue, 0.12))}{room(1.62, 1.5, 0.52, 34 + t, red, -0.45, dark(red, 0.14))}
      <path d={path([0.98, 2, 9], [1.28, 2.08, 9], [1.7, 2.06, 9])} stroke="#e0a526" strokeWidth="3" fill="none" />
    </g>
  );
}

/* ---- Longserre ---- */

function Long({ k, ph }: CoreProps) {
  const c = 1.18, r = 1.18, L = project(c - 0.44, r + 0.44), R = project(c + 0.44, r - 0.44), m = project(c, r), s = ph >= 3 ? 1.04 : 0.98;
  const lung = "M12-4C15-30 12-58-3-70C-18-66-32-34-30-6C-24 9 4 9 12-4Z", ribs = "M-28-22C-18-14 4-14 13-24M-22-42C-14-36 4-36 12-44M-16-58C-10-54 2-54 8-60M-12 5C-20-20-14-52-3-70M3 5C6-20 6-50-3-70";
  const glass = (p: { x: number; y: number }, f: number) => { const lit = (f === 1) !== k.m; return <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(f * s).toFixed(2)} ${s})`}><path d={dot(-9, 1, 22, 9)} fill="#d9cdb8" /><path d={lung} fill={lit ? "#b9dfd6" : "#93c4c2"} /><path d="M-8-8C-14-22-10-40-3-50M-10-24L-20-30M-9-20L2-28M-8-38L-14-46M-6-40L3-46" stroke={dark(GREEN.mid, 0.05)} strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d={dot(-20, -31, 4.4) + dot(2, -29, 4.6) + dot(-14, -47, 3.8) + dot(3, -46, 3.6) + dot(-16, -12, 5) + dot(1, -10, 5)} fill="#79ad6c" /><path d={ribs} stroke="#f7fbf4" strokeWidth="1.5" fill="none" /><path d={lung} stroke="#f7fbf4" strokeWidth="2.8" fill="none" /><path d="M-25-12C-25-32-16-52-8-60C-14-46-19-28-19-12Q-22-9-25-12Z" fill="#fff" opacity=".5" /></g>; };
  return (
    <g>
      <Prism k={k} shape={turned(c, r, 1.12, 0.62, 36, 2.6)} h={5} hex="#c56f52" top="#e6dac2" />
      <Anim k={pulse(k, ph)} name="ca-adem" origin={`${m.x}px ${m.y}px`}>{glass(R, -1)}{glass(L, 1)}</Anim>
      <g transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${s})`} strokeLinecap="round" fill="none"><path d="M0 2V-52M0-52L-15-66M0-52L15-66M-15-66L-26-68M-15-66L-15-78M15-66L26-68M15-66L15-78M0-52V-74" stroke="#8a5a3c" strokeWidth="6" /><path d="M-1.5 2V-52M-1-53L-15-67M-1-53V-73" stroke="#c08a5e" strokeWidth="2" /><path d={dot(-27, -70, 6) + dot(-15, -81, 7) + dot(0, -79, 8) + dot(15, -81, 7) + dot(27, -70, 6)} fill="#5f9458" /><path d={dot(-28, -72, 3.4) + dot(-17, -83, 4) + dot(-2, -82, 4.6) + dot(13, -83, 4) + dot(25, -72, 3.4)} fill="#93bd73" /></g>
    </g>
  );
}

/* ---- Nierfilter ---- */

/** Niervorm; de inham wijst naar het midden van het perceel. */
const bean = (c: number, r: number, s: number, f: number): XY[] => Array.from({ length: 40 }, (_, i): XY => { const t = (i * 2 * Math.PI) / 40, R = 1 - 0.46 * Math.exp(-(((t - Math.PI) / 0.55) ** 2)), a = f * s * 0.66 * R * Math.cos(t), b = s * R * Math.sin(t) - s * 0.12 * Math.cos(2 * t); return [c + (a + b) * Math.SQRT1_2, r + (b - a) * Math.SQRT1_2]; });
function Nier({ k, ph }: CoreProps) {
  const lift = ph >= 3 ? 12 : 9, basin = (c: number, r: number, h: number, f: number) => { const b = bean(c, r, 0.66, f), top = (s: number, y = 0) => poly(...bean(c + y, r + y, s, f).map(([x, q]): P3 => [x, q, h])); return <g><Prism k={k} shape={f === 1 ? b : [...b].reverse()} h={h} hex="#b0614a" top="#f4ead6" /><path d={top(0.56)} fill="#4f9aa8" /><path d={top(0.5, 0.03)} fill="#7cc0c9" /><path d={path([c + 0.12 * f, r - 0.3 - 0.12 * f, h], [c + 0.3 + 0.12 * f, r - 0.1 - 0.12 * f, h]) + path([c - 0.1 + 0.1 * f, r + 0.1 - 0.1 * f, h], [c + 0.12 + 0.1 * f, r + 0.32 - 0.1 * f, h])} stroke="#d9f0ee" strokeWidth="2" strokeLinecap="round" /></g>; };
  const H = ph >= 3 ? 54 : 44, q = { c: 0.42, r: 0.42, w: 0.72, d: 0.72 }, w = project(1.18, 1.18, lift + 17);
  return (
    <g>
      <Block k={k} {...q} h={H} floors={3} wall="#e6b08e" win="hoog" unit={0.3} seed={8} /><Roof k={k} {...q} z={H + 1} h={22} ic={0} ir={0.45} hex="#3f8f95" end="#e6b08e" />
      {basin(1.68, 0.8, lift + 7, 1)}{basin(0.78, 1.7, lift, -1)}
      <path d={poly([1.3, 0.98, lift + 7], [1.42, 1.1, lift + 7], [1.2, 1.32, 0], [1.08, 1.2, 0])} fill="#a9dce0" />
      <g transform={`translate(${w.x.toFixed(1)} ${w.y.toFixed(1)})`}><path d="M-5 24L0 0L5 24" stroke="#5a3d2a" strokeWidth="3.4" fill="none" /><g transform="scale(.8 1)"><Anim k={k} name="ca-draai" origin="0px 0px"><circle r="18" fill="none" stroke="#6c4a33" strokeWidth="4.4" /><circle r="11" fill="none" stroke="#a07650" strokeWidth="2" /><path d="M0-21V21M-21 0H21M-14.8-14.8L14.8 14.8M14.8-14.8L-14.8 14.8" stroke="#8a6142" strokeWidth="3" /><path d="M-5-21H5M-5 21H5M-21-5V5M21-5V5M-18.5-11.5L-11.5-18.5M18.5 11.5L11.5 18.5M18.5-11.5L11.5-18.5M-18.5 11.5L-11.5 18.5" stroke="#6c4a33" strokeWidth="3.4" /></Anim></g><circle r="3.6" fill={GOLD} /></g>
    </g>
  );
}

/* ---- Oncologiecentrum ---- */

function Onco({ k, ph }: CoreProps) {
  const h = ph >= 3 ? 32 : 24, n = ph >= 3 ? 2 : 1, c = 1.4, r = 1.38, o = noPanes(), F = onO(c, r, 0.55);
  addWindows(o, F, -44, 134, 2, n, (h + 6) / n, "raster", 131);
  const wing = (q: Rect, seed: number) => <Block k={k} {...q} h={h} floors={n} wall="#f0e2c8" win="band" trim="#fffaf0" glass="#4f7884" seed={seed} cornice="#fffaf0" />;
  return (
    <g>
      {wing({ c: 0.3, r: 0.3, w: 1.85, d: 0.62 }, 3)}<Roof k={k} c={0.3} r={0.3} w={1.85} d={0.62} z={h + 1} h={11} ic={0.4} ir={0.4} hex="#a8492f" lines={4} />
      {wing({ c: 0.3, r: 0.94, w: 0.6, d: 1.16 }, 8)}<Roof k={k} c={0.3} r={0.94} w={0.6} d={1.16} z={h + 1} h={11} ic={0.39} ir={0.39} hex="#a8492f" lines={4} />
      <Drum k={k} c={c} r={r} rx={0.55} h={h + 8} hex="#9fcccb" /><PanesView o={o} trim="#fffaf0" glass="#d3ebe6" /><Drum k={k} c={c} r={r} rx={0.62} z={h + 7} h={4} hex="#fffaf0" />
      <Cone k={k} shape={ring(c, r, 0.6, 0.6, 28)} z={h + 11} h={13} hex="#e0a526" /><Drum k={k} c={c} r={r} rx={0.13} z={h + 20} h={6} hex="#fffaf0" />
      <Anim k={pulse(k, ph)} name="ca-wieg" origin={org(c, r, h + 26)}><g transform={at([c, r, h + 26])}><Emblem k={k} id="onco" s={0.72} /></g></Anim>
    </g>
  );
}

/* ---- Tuin per gebouw ---- */

const Canal = ({ pts: p, w = 7 }: { pts: P3[]; w?: number }) => <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={path(...p)} stroke="#cfc2ad" strokeWidth={w + 4} /><path d={path(...p)} stroke="#5fa9b5" strokeWidth={w} /><path d={path(...p)} stroke="#a6d8dc" strokeWidth="1.5" strokeDasharray="8 9" /></g>;
function Aqueduct({ k }: { k: Kit }) {
  const R = onL(2.78), a = 1.72, b = 2.96, arches = [0, 1, 2].map((i) => arch(R, a + 0.07 + i * 0.41, a + 0.38 + i * 0.41, 0, 13, 0.5)).join("");
  return <g><path d={rect(R, a, b, 0, 19)} fill={sh(k, "#c98368").left} /><path d={arches} fill={dark("#7d8f5c", 0.25)} /><path d={rect(onR(b), 2.6, 2.78, 0, 19)} fill={sh(k, "#c98368").right} /><Flat c={a} r={2.6} w={b - a} d={0.18} z={19} fill="#f1e6d0" /><Flat c={a} r={2.64} w={b - a} d={0.1} z={19} fill="#5fa9b5" /></g>;
}

export const DESIGNS: Record<string, Design> = {
  spieren: { hue: "#ad3a2c", wall: "#e2cfae", wing: "#b0614a", roof: "#7d3b30", tree: "rond", flowers: ["#d9483b", "#fbf6ea"], own: true, core: Arena, door: () => ({ u: 1.42, row: 2.12 }),
    garden: ({ ph }) => ph >= 4 && <g><path d={poly(...ring(2.55, 1.5, 0.3, 0.62, 28).map(([c, r]): P3 => [c, r, 0]))} fill="#c9674f" /><path d={poly(...ring(2.55, 1.5, 0.18, 0.48, 28).map(([c, r]): P3 => [c, r, 0]))} fill="#8fbf6d" /><path d={poly(...ring(2.55, 1.5, 0.24, 0.55, 28).map(([c, r]): P3 => [c, r, 0]))} stroke="#f7ead9" strokeWidth="1" fill="none" /></g> },
  brein: { hue: "#c4705d", wall: "#b0614a", wing: "#c98368", roof: COPPER, tree: "bloesem", flowers: ["#e2a79b", "#fbf6ea"], own: true, core: Brein, door: () => ({ u: 1.59, row: 1.985 }) },
  fysio: { hue: "#24425c", wall: "#cf9f63", wing: "#b8764d", roof: "#56626b", tree: "zuil", flowers: ["#f1c14e", "#fbf6ea"], core: Fysio,
    garden: ({ k, ph }) => ph >= 4 && <g><Canal pts={[[2.3, 0.7, 0], [2.6, 0.7, 0], [2.6, 1.5, 0], [2.35, 1.5, 0], [2.35, 1.95, 0], [2.7, 1.95, 0]]} /><Anim k={k} name="ca-schuif" style={{ ["--dy" as string]: "-7px" }}><path d={rect(onL(1.12), 2.46, 2.74, 0, 9)} fill="#c56f52" /></Anim><path d={path([2.45, 1.12, 0], [2.45, 1.12, 17], [2.75, 1.12, 17], [2.75, 1.12, 0])} stroke="#3c4f59" strokeWidth="2.6" fill="none" /></g> },
  organen: { hue: "#5a874a", wall: "#b0614a", wing: "#d8bf97", roof: COPPER, tree: "rond", flowers: ["#d9695a", "#f1d27a"], core: Orgaankas },
  gewricht: { hue: "#3f8f95", wall: "#d8bf97", wing: "#b0614a", roof: COPPER, tree: "zuil", flowers: ["#f1d27a", "#fbf6ea"], core: Gewricht },
  cel: { hue: "#80608c", wall: "#cf9f63", wing: "#e2c48f", roof: "#56626b", tree: "rond", flowers: ["#a783b5", "#f1c14e"], core: Cel },
  taal: { hue: "#8a3429", wall: "#b8764d", wing: "#cf9f63", roof: "#56626b", tree: "zuil", flowers: ["#f1c14e", "#fbf6ea"], core: Taal },
  stat: { hue: "#3b4f86", wall: "#9a4c3a", wing: "#cbb58f", roof: "#5b6670", tree: "rond", flowers: ["#6f86c4", "#f1d27a"], core: Stat },
  hart: { hue: "#ad3a2c", wall: "#e6b08e", wing: "#c56f52", roof: "#7d3b30", tree: "rond", flowers: ["#d9483b", "#7ea6cf"], core: Hart, garden: ({ k, ph }) => ph >= 4 && <Aqueduct k={k} /> },
  long: { hue: "#3f8f95", wall: "#c56f52", wing: "#eedcc3", roof: "#3f8f95", tree: "rond", flowers: ["#f2a48c", "#fbf6ea"], core: Long },
  nier: { hue: "#3f8f95", wall: "#e6b08e", wing: "#a4523f", roof: "#3f8f95", tree: "rond", flowers: ["#f2a48c", "#fbf6ea"], core: Nier,
    garden: ({ ph }) => ph >= 2 && <g><Canal pts={ph >= 4 ? [[2.25, 1.35, 0], [2.42, 1.35, 0], [2.42, 0.95, 0], [2.56, 0.95, 0], [2.56, 1.6, 0], [2.7, 1.6, 0], [2.7, 0.9, 0], [2.84, 0.9, 0], [2.84, 1.9, 0], [2.3, 1.9, 0]] : [[2.25, 1.2, 0], [2.65, 1.2, 0], [2.65, 1.8, 0], [2.85, 1.8, 0]]} w={ph >= 4 ? 4 : 6} /></g> },
  onco: { hue: "#b4472f", wall: "#d3935f", wing: "#f0e2c8", roof: "#a8492f", tree: "herfst", flowers: ["#e0823d", "#f1d27a"], core: Onco,
    garden: ({ k, ph }) => ph >= 4 && <Block k={k} c={1.95} r={1.3} w={0.45} d={0.22} h={15} wall="#9fcccb" win="raster" glass="#d3ebe6" cornice="#fffaf0" /> },
};

/** Onderbouw vanaf fase 3 en in de gekozen stijl bij fase 5. */
const LIFT: Record<Phase, number> = { 1: 0, 2: 6, 3: 20, 4: 22, 5: 32 };
function Base({ k, d, ph, style }: CoreProps & { d: Design }) {
  const q = { c: 0.26, r: 0.3, w: 1.94, d: 1.84 }, h = LIFT[ph], gap: XY = [1.02, 1.42];
  if (ph < 5) return <Block k={k} {...q} h={h} wall={d.wall} win={ph === 2 ? null : "boog"} gap={gap} seed={6} cornice="#f6efe0" top={ph >= 3 ? "#e3d8c5" : undefined} />;
  if (style === "klassiek") {
    const L = onL(q.r + q.d + 0.02), R = onR(q.c + q.w + 0.02), s = sh(k, IVORY), pil = (F: Face, a: number, w: number, n: number, skip?: XY) => Array.from({ length: n + 1 }, (_, i) => a + 0.02 + ((w - 0.12) * i) / n).filter((u) => !skip || u + 0.08 < skip[0] || u > skip[1]).map((u) => rect(F, u, u + 0.08, 3, h - 3)).join("");
    return <g><Block k={k} {...q} h={h} wall={d.wall} win="boog" gap={gap} seed={6} unit={0.39} cornice="#fffaf0" top="#efe6d2" /><path d={pil(L, q.c, q.w, 5, gap)} fill={s.top} /><path d={pil(R, q.r, q.d, 5)} fill={s.right} />{[[q.c + 0.1, q.r + q.d - 0.1], [q.c + q.w - 0.1, q.r + q.d - 0.1], [q.c + q.w - 0.1, q.r + 0.1]].map(([c, r]) => <g key={`${c}${r}`}><Drum k={k} c={c} r={r} rx={0.09} z={h} h={9} hex={IVORY} /><Dome k={k} c={c} r={r} z={h + 9} rx={0.09} h={6} hex={GOLD} ribs={0} /></g>)}</g>;
  }
  if (style === "modern") return <g><Block k={k} {...q} h={h} floors={2} wall="#8fc0c6" win="raster" trim="#fbfbf5" glass="#bfdedd" gap={gap} seed={6} cornice="#fbfbf5" top="#eef0ea" /><Prism k={k} shape={[[q.c - 0.09, q.r - 0.09], [q.c + q.w + 0.09, q.r - 0.09], [q.c + q.w + 0.09, q.r + q.d + 0.09], [q.c - 0.09, q.r + q.d + 0.09]]} z={h / 2 + 1} h={2.4} hex="#fbfbf5" top={null} /><path className={anim(k, "ca-licht")} d={path([q.c, q.r + q.d + 0.06, h + 1], [q.c + q.w + 0.06, q.r + q.d + 0.06, h + 1], [q.c + q.w + 0.06, q.r, h + 1])} stroke="#ffe08a" strokeWidth="2" fill="none" /></g>;
  const vines = [0.08, 0.26, 0.66, 0.84].map((v, i) => path([q.c + q.w * v, q.r + q.d + 0.05, h], [q.c + q.w * v, q.r + q.d + 0.05, h - 11 - (i % 2) * 6])).join("") + [0.1, 0.32, 0.55, 0.78].map((v, i) => path([q.c + q.w + 0.05, q.r + q.d * v, h], [q.c + q.w + 0.05, q.r + q.d * v, h - 9 - (i % 3) * 5])).join("");
  return <g><Block k={k} {...q} h={h} wall={d.wall} win="boog" gap={gap} seed={6} top={GREEN.gras2} /><path d={vines} stroke={GREEN.mid} strokeWidth="5.4" strokeLinecap="round" /><path d={vines} stroke={GREEN.licht} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 5" /><Tree k={k} p={[2.06, 0.44, h]} s={0.62} kind="zuil" /><Tree k={k} p={[0.4, 2, h]} s={0.62} kind="zuil" /></g>;
}
/** Eigen toren achter het gebouw bij fase 5: klokkentoren, glazen toren of verticaal bos. */
function StyleTower({ k, d, style, z }: { k: Kit; d: Design; style: Style; z: number }) {
  const q = { c: 0.32, r: 0.32, w: 0.56, d: 0.56 }, m = 0.6, t = z + 92, L = onL(q.r + q.d), R = onR(q.c + q.w);
  if (style === "klassiek") return <g><Block k={k} {...q} z={z} h={92} floors={5} wall={IVORY} win="boog" seed={4} cornice="#fffaf0" plinth={false} /><Prism k={k} shape={ring(m, m, 0.25, 0.25, 8, 0.5)} z={t} h={12} hex="#f6efe0" /><Cone k={k} shape={ring(m, m, 0.31, 0.31, 8, 0.5)} z={t + 12} h={24} hex={d.roof} /><Drum k={k} c={m} r={m} rx={0.045} z={t + 34} h={7} hex={GOLD} /></g>;
  if (style === "modern") { const s = sh(k, "#8fc0c6"); return <g><path d={rect(L, q.c, q.c + q.w, z, t)} fill={s.left} /><path d={poly(R(q.r + q.d, z), R(q.r, z), R(q.r, t + 22), R(q.r + q.d, t))} fill={s.right} /><path d={poly([q.c, q.r, t + 22], [q.c + q.w, q.r, t + 22], [q.c + q.w, q.r + q.d, t], [q.c, q.r + q.d, t])} fill="#dcefed" /><path d={Array.from({ length: 8 }, (_, i) => path(L(q.c, z + 11 * (i + 1)), L(q.c + q.w, z + 11 * (i + 1)), R(q.r, z + 11 * (i + 1)))).join("")} stroke="#f4f7f2" strokeWidth="2" fill="none" /><path className={anim(k, "ca-licht")} d={[3, 5, 7].map((i) => rect(L, q.c + 0.08 * (i % 4), q.c + 0.08 * (i % 4) + 0.16, z + 11 * i + 1.4, z + 11 * i + 9.6) + rect(R, q.r + 0.06 * i, q.r + 0.06 * i + 0.13, z + 11 * i - 9.6, z + 11 * i - 1.4)).join("")} fill="#f6d98c" /><path d={path([q.c + q.w, q.r, z], [q.c + q.w, q.r, t + 22], [q.c, q.r, t + 22], [q.c, q.r + q.d, t], [q.c + q.w, q.r + q.d, t], [q.c + q.w, q.r, t + 22])} stroke="#fbfbf5" strokeWidth="2" fill="none" strokeLinejoin="round" /></g>; }
  const slabs = [0, 1, 2, 3].map((i) => z + 22 + i * 23);
  return <g><Block k={k} {...q} z={z} h={92} floors={4} wall="#efe0c2" win="raster" seed={4} cornice="#fbf6ea" plinth={false} />{slabs.map((v, i) => <Prism key={v} k={k} shape={[[q.c - 0.1, q.r - 0.1], [q.c + q.w + 0.12, q.r - 0.1], [q.c + q.w + 0.12, q.r + q.d + 0.12], [q.c - 0.1, q.r + q.d + 0.12]]} z={v - 3} h={3} hex="#fbf6ea" top={i === 3 ? GREEN.gras2 : null} />)}
    <path d={slabs.flatMap((v, i) => [[0.3, 0.98], [0.6, 0.98], [0.98, 0.92], [0.98, 0.6], [0.98, 0.32]].map(([c, r], j) => { const p = project(c, r, v); return dot(p.x, p.y - 3, 4.2 + ((i + j) % 3)); })).join("")} fill="#4f8052" /><path d={slabs.flatMap((v, i) => [[0.3, 0.98], [0.6, 0.98], [0.98, 0.92], [0.98, 0.6], [0.98, 0.32]].map(([c, r], j) => { const p = project(c, r, v); return dot(p.x - 1.2, p.y - 5, 2.6 + ((i + j) % 3) * 0.8); })).join("")} fill="#8fb970" /><Tree k={k} p={[0.6, 0.6, t]} s={0.9} /></g>;
}
function Wing({ k, d, q, seed }: { k: Kit; d: Design; q: Rect; seed: number }) {
  return <g><Shadow k={k} {...q} h={16} /><Block k={k} {...q} h={22} wall={d.wing} win="boog" seed={seed} /><Roof k={k} {...q} z={22} h={10} ic={q.w < q.d ? q.w / 2 + 0.06 : 0} ir={q.w < q.d ? 0 : q.d / 2 + 0.06} over={0.06} hex={d.roof} end={d.wing} lines={3} /></g>;
}

export function SignatureBuilding({ k, id, phase: ph, style, level }: { k: Kit; id: string; phase: Phase; style: Style; level: number }) {
  const d = DESIGNS[id], own = !!d.own, lift = own ? 0 : LIFT[ph], classic = ph === 5 && style === "klassiek" && !own;
  const door = d.door?.(ph) ?? { u: 1.22, row: 2.14 }, Core = d.core, { u, row } = door, marks = { id, level, hue: d.hue, door };
  return (
    <g>
      <Lawn paths={[{ c: u - 0.19, r: row, w: 0.38, d: 2.92 - row }, ...(ph >= 2 && id !== "nier" ? [{ c: 2.28, r: 1.72, w: 0.64, d: 0.6 }] : []), ...(ph >= 4 ? [{ c: u, r: 2.36, w: 2.92 - u, d: 0.18 }] : [])]} />
      <Shadow k={k} c={0.35} r={0.4} w={1.8} d={1.7} h={34 + lift} /><MarksBack k={k} {...marks} />
      {!(id === "brein" && ph >= 4) && <Tree k={k} p={[2.68, 0.36, 0]} kind={d.tree} s={ph >= 4 ? 0.75 : 0.95} />}
      {!own && ph >= 2 && <Base k={k} d={d} ph={ph} style={style} />}
      {ph === 5 && !own && <StyleTower k={k} d={d} style={style} z={lift} />}
      {lift ? <g transform={`translate(0 ${-lift})`}><Core k={k} ph={ph} style={style} /></g> : <Core k={k} ph={ph} style={style} />}
      {ph === 5 && !own && style === "tuin" && [[0.55, 2.04], [1.62, 2.04], [2.1, 1.75], [2.1, 1.05]].map(([c, r], i) => <Tree key={i} k={k} p={[c, r, lift]} s={0.6} kind={i % 2 ? "bloesem" : "struik"} />)}
      {id !== "brein" && ph >= 4 && <Wing k={k} d={d} q={{ c: 2.28, r: 0.42, w: 0.48, d: 0.62 }} seed={14} />}
      {!own && ph < 3 && <><Block k={k} c={0.96} r={1.86} w={0.52} d={0.28} h={19} wall={d.wing} win={null} /><Roof k={k} c={0.96} r={1.86} w={0.52} d={0.28} z={19} h={10} ic={0.32} ir={0} over={0.06} hex={d.roof} end={d.wing} lines={3} /></>}
      {id === "spieren" && <><Block k={k} c={1.14} r={1.84} w={0.56} d={0.28} h={20} wall="#c2493d" win={null} /><Flat c={1.14} r={1.84} w={0.56} d={0.28} z={20.6} fill="#e9b7a0" /></>}
      {d.garden?.({ k, ph, style })}
      {classic && <Portico k={k} u={u} row={row} h={26} w={0.86} d={0.3} roof={d.roof} />}
      <Door row={row + (own ? 0.01 : 0)} u={u} hex={dark(d.hue, 0.1)} />
      {ph >= 4 && id !== "brein" && <Wing k={k} d={d} q={{ c: 0.12, r: 2.24, w: 0.66, d: 0.4 }} seed={31} />}
      {ph >= 2 && id !== "nier" && !(id === "spieren" && ph >= 4) && <><Parasol k={k} p={[2.5, 1.86, 0]} hue={d.hue} />{ph < 5 && <Parasol k={k} p={[2.74, 2.14, 0]} hue={light(d.hue, 0.3)} />}</>}
      {ph >= 2 ? <><Flowers c={u + 0.3} r={2.24} w={0.5} d={0.12} hue={d.flowers} />{ph < 4 && <Flowers c={u - 0.82} r={2.24} w={0.5} d={0.12} hue={d.flowers} />}<Hedge k={k} c={2.86} r={0.5} w={0.08} d={1.1} /></> : <Tree k={k} p={[2.5, 2.1, 0]} kind="struik" />}
      {ph < 4 && <Tree k={k} p={[0.28, 2.54, 0]} kind={ph === 1 ? "struik" : d.tree} s={ph === 1 ? 1.1 : 0.8} />}
      {ph >= 3 && <Lamp p={[u - 0.32, 2.62, 0]} />}
      {level < 6 && !(id === "hart" && ph >= 4) && <Tree k={k} p={[2.7, 2.7, 0]} kind={ph >= 3 ? d.tree : "struik"} s={0.8} />}
      <MarksFront k={k} {...marks} door={{ u, row: classic ? row + 0.32 : row }} />
    </g>
  );
}
