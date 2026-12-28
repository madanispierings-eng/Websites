import type { ReactNode } from "react";
import type { BuildingArtProps } from "@/components/city/contracts";
import { Emblem } from "./emblems";
import type { P3 } from "./iso";
import { addWindows, Anim, at, Block, Cone, dark, Dome, Drum, Flat, Flowers, GREEN, Hedge, Lamp, Lawn, light, noPanes, onL, onO, onR, PanesView, Parasol, path, poly, Prism, rect, ring, Roof, Saw, sh, Shadow, Tree, TRIM, Vault, Water, type Kit, type Rect, type TreeKind, type WindowKind, type XY } from "./kit";
import { Door, MarksBack, MarksFront, Portico } from "./marks";

type Form = "blok" | "haak" | "toren" | "rond" | "hof" | "hal" | "trap" | "kruis" | "twee" | "acht" | "schijf" | "poort";
type RoofKind = "zadel" | "schild" | "mansarde" | "plat" | "tent" | "ton" | "zaag" | "koepel";
/** vorm, dak, muurkleur (0-3), dakkleur (0-2), ramen, plaats van het beeldmerk */
type Row = [Form, RoofKind, number, number, WindowKind, "dak" | "tuin"];

export interface Family { walls: string[]; roofs: string[]; trim: string; hue: string; tree: TreeKind; flowers: string[]; glass?: string }
/** Wijken delen materialen, groen en vlagkleur; zo ontstaat een familie. */
export const FAMILIES: Record<string, Family> = {
  anatomie: { walls: ["#e9dcc2", "#b0614a", "#d8bf97", "#8d4a3b"], roofs: ["#5e9c86", "#5a6a74", "#a35a40"], trim: TRIM, hue: "#ad3a2c", tree: "rond", flowers: ["#d9695a", "#f5efe0"] },
  fundamenten: { walls: ["#cf9f63", "#b8764d", "#e2c48f", "#9a5d43"], roofs: ["#56626b", "#5e9c86", "#7a4a3c"], trim: "#f6eedd", hue: "#24425c", tree: "zuil", flowers: ["#f1c14e", "#fbf6ea"] },
  orgaanfunctie: { walls: ["#c56f52", "#e6b08e", "#a4523f", "#eedcc3"], roofs: ["#3f8f95", "#5e9c86", "#7d3b30"], trim: TRIM, hue: "#3f8f95", tree: "rond", flowers: ["#f2a48c", "#fbf6ea"] },
  ziekte: { walls: ["#7c5168", "#a77a83", "#d9c6bd", "#5f4358"], roofs: ["#6a9c8b", "#4b4a5c", "#b07a4a"], trim: "#f1e6dc", hue: "#80608c", tree: "bloesem", flowers: ["#a783b5", "#f3d3e0"] },
  klinisch: { walls: ["#f0eadd", "#d6e0dc", "#c9a27c", "#aebfc2"], roofs: ["#4c6b85", "#a8573f", "#5e9c86"], trim: "#5a7488", hue: "#2f6f9b", tree: "zuil", flowers: ["#7ea6cf", "#fbf6ea"] },
  intern: { walls: ["#e5c9a0", "#d3935f", "#f0e2c8", "#b3654a"], roofs: ["#a8492f", "#c06b45", "#5a6a74"], trim: "#fbf3e2", hue: "#b4472f", tree: "herfst", flowers: ["#e0823d", "#f1d27a"] },
  gedrag: { walls: ["#a9b79a", "#dfe0cb", "#7f927a", "#d8b98f"], roofs: ["#56714f", "#6b5a4a", "#a06a45"], trim: "#f6f3e4", hue: "#5f7f4a", tree: "rond", flowers: ["#c6a3d4", "#f7f0dd"] },
  operatie: { walls: ["#dfe6e6", "#8fa9b3", "#c7b8a2", "#5f7d8b"], roofs: ["#3c5a6b", "#7f9aa3", "#b5694c"], trim: "#f9fbf8", hue: "#1f5a6e", tree: "zuil", flowers: ["#5fb0b5", "#fbf6ea"], glass: "#3f6b7c" },
  levensloop: { walls: ["#efbfa0", "#f4dfc4", "#d98d74", "#cfd9bd"], roofs: ["#9c5a4a", "#5e9c86", "#c98f4c"], trim: "#fffaf0", hue: "#cf6a55", tree: "bloesem", flowers: ["#ef9a9a", "#ffe3a3"] },
  acuut: { walls: ["#f3ece0", "#d3d9d9", "#b9513f", "#8f9aa0"], roofs: ["#b13a2e", "#4b565e", "#d9a441"], trim: "#fffaf0", hue: "#b13a2e", tree: "rond", flowers: ["#d9483b", "#fbf6ea"], glass: "#33505e" },
  wetenschap: { walls: ["#9a4c3a", "#cbb58f", "#b98563", "#e8dcc4"], roofs: ["#5b6670", "#4a7d6c", "#86604a"], trim: "#f3ead7", hue: "#3b4f86", tree: "rond", flowers: ["#6f86c4", "#f1d27a"] },
  top: { walls: ["#456a80", "#d8cdb6", "#2f5063", "#8fb3b5"], roofs: ["#b9793e", "#5e9c86", "#35505f"], trim: "#f4ead2", hue: "#b9793e", tree: "zuil", flowers: ["#e0a526", "#fbf6ea"], glass: "#7fb3bd" },
};

const ROWS: Record<string, Row> = {
  zenuw: ["hal", "ton", 1, 0, "boog", "dak"], vaten: ["poort", "schild", 0, 2, "boog", "dak"], regio: ["trap", "plat", 2, 0, "raster", "tuin"],
  histo: ["kruis", "zadel", 0, 0, "hoog", "tuin"], bio: ["hal", "zaag", 1, 0, "raster", "tuin"], gen: ["toren", "tent", 2, 1, "hoog", "tuin"], emb: ["rond", "koepel", 2, 1, "boog", "tuin"], fysica: ["haak", "zadel", 3, 0, "paar", "dak"],
  darm: ["hof", "schild", 1, 1, "boog", "tuin"], hormoon: ["toren", "koepel", 3, 0, "boog", "tuin"], neuro: ["schijf", "plat", 1, 0, "band", "dak"], zintuig: ["acht", "tent", 0, 1, "hoog", "tuin"], bloed: ["blok", "mansarde", 3, 2, "hoog", "dak"], bewegen: ["hal", "ton", 0, 0, "raster", "tuin"],
  path: ["hof", "mansarde", 0, 1, "hoog", "tuin"], imm: ["acht", "plat", 3, 0, "boog", "dak"], micro: ["kruis", "zadel", 1, 0, "boog", "tuin"], farma: ["blok", "zadel", 2, 2, "paar", "dak"], tumor: ["schijf", "plat", 1, 0, "band", "dak"], infect: ["twee", "schild", 2, 0, "hoog", "tuin"], auto: ["toren", "tent", 3, 0, "hoog", "tuin"], recept: ["haak", "zadel", 0, 2, "paar", "tuin"],
  gesprek: ["blok", "zadel", 2, 1, "paar", "tuin"], onderzoek: ["hof", "schild", 0, 0, "hoog", "tuin"], reden: ["acht", "koepel", 1, 2, "boog", "tuin"], lab: ["hal", "zaag", 0, 1, "raster", "tuin"], beeld: ["schijf", "plat", 1, 0, "band", "dak"], ecg: ["toren", "schild", 0, 0, "paar", "dak"], gas: ["twee", "ton", 3, 0, "rond", "tuin"], echo: ["rond", "plat", 0, 2, "band", "dak"], weefsel: ["trap", "plat", 3, 0, "raster", "tuin"],
  cardio: ["twee", "schild", 2, 0, "boog", "dak"], pulmo: ["schijf", "plat", 0, 0, "band", "dak"], nefro: ["haak", "schild", 1, 0, "hoog", "tuin"], mdl: ["hof", "zadel", 0, 1, "boog", "tuin"], lever: ["kruis", "schild", 3, 2, "hoog", "tuin"], endo: ["toren", "koepel", 0, 0, "boog", "tuin"], hema: ["rond", "tent", 1, 1, "boog", "tuin"], reuma: ["blok", "mansarde", 2, 0, "hoog", "tuin"], allergie: ["acht", "tent", 2, 1, "paar", "tuin"],
  neurologie: ["trap", "plat", 0, 0, "raster", "dak"], psy: ["hof", "schild", 1, 0, "hoog", "tuin"], cognitie: ["acht", "tent", 3, 2, "boog", "dak"], verslaving: ["haak", "zadel", 2, 2, "paar", "tuin"], slaap: ["rond", "koepel", 1, 0, "rond", "tuin"], kinderpsy: ["kruis", "zadel", 3, 1, "paar", "tuin"],
  chir: ["schijf", "plat", 0, 0, "band", "dak"], ortho: ["hal", "zaag", 2, 0, "raster", "tuin"], uro: ["rond", "plat", 1, 1, "band", "dak"], vaat: ["poort", "ton", 3, 1, "raster", "dak"], plast: ["blok", "mansarde", 2, 0, "boog", "tuin"], neurochir: ["toren", "koepel", 0, 1, "hoog", "tuin"], thorax: ["twee", "ton", 1, 0, "band", "dak"], kno: ["trap", "plat", 1, 2, "band", "tuin"], oog: ["rond", "koepel", 0, 0, "raster", "tuin"], derma: ["haak", "schild", 2, 2, "paar", "tuin"], mond: ["kruis", "schild", 0, 1, "hoog", "dak"],
  gyn: ["hof", "zadel", 0, 0, "boog", "tuin"], verlos: ["kruis", "zadel", 1, 2, "paar", "tuin"], fert: ["rond", "koepel", 1, 1, "rond", "tuin"], kind: ["toren", "tent", 2, 1, "rond", "tuin"], neo: ["hal", "ton", 0, 1, "rond", "tuin"], ouder: ["haak", "mansarde", 3, 0, "hoog", "tuin"], pall: ["blok", "schild", 3, 2, "boog", "tuin"], seks: ["twee", "zadel", 2, 0, "hoog", "dak"], reva: ["trap", "plat", 1, 0, "raster", "tuin"], huis: ["blok", "zadel", 0, 0, "paar", "tuin"],
  seh: ["poort", "plat", 0, 0, "band", "dak"], anes: ["rond", "plat", 1, 1, "band", "tuin"], trauma: ["trap", "plat", 1, 0, "band", "dak"], ic: ["schijf", "plat", 0, 1, "raster", "dak"], tox: ["acht", "tent", 2, 1, "hoog", "tuin"], pijn: ["toren", "schild", 3, 0, "paar", "tuin"],
  epi: ["trap", "plat", 2, 1, "band", "tuin"], ebm: ["hof", "mansarde", 0, 0, "boog", "tuin"], ethiek: ["rond", "koepel", 3, 1, "boog", "tuin"], recht: ["blok", "schild", 3, 0, "hoog", "tuin"], publiek: ["poort", "zadel", 0, 0, "paar", "dak"], arbeid: ["hal", "zaag", 2, 0, "raster", "tuin"], wereld: ["acht", "koepel", 1, 1, "hoog", "tuin"], kwaliteit: ["toren", "mansarde", 1, 0, "hoog", "tuin"], voeding: ["haak", "ton", 2, 1, "boog", "tuin"], sport: ["hal", "ton", 1, 1, "raster", "dak"], forens: ["kruis", "schild", 0, 2, "hoog", "tuin"],
  ritme: ["toren", "tent", 1, 0, "hoog", "tuin"], interventie: ["poort", "ton", 1, 1, "raster", "dak"], tx: ["twee", "schild", 1, 1, "boog", "tuin"], molonco: ["schijf", "plat", 0, 0, "raster", "dak"], rad: ["trap", "plat", 2, 0, "band", "tuin"], bloedkanker: ["hof", "schild", 1, 2, "band", "tuin"], neuroimm: ["acht", "tent", 0, 0, "raster", "tuin"], erf: ["haak", "zadel", 1, 0, "hoog", "tuin"], foetus: ["rond", "koepel", 3, 0, "raster", "tuin"], nucleair: ["rond", "plat", 2, 0, "band", "dak"], imaging: ["hal", "ton", 3, 2, "raster", "tuin"], complex: ["acht", "koepel", 2, 0, "raster", "dak"],
};
export const parametricIds = Object.keys(ROWS);

type Phase = BuildingArtProps["phase"];
type Style = BuildingArtProps["style"];
export interface Spec { k: Kit; id: string; ph: Phase; style: Style; fam: Family; wall: string; wall2: string; roof: string; kind: RoofKind; win: WindowKind; seed: number; onRoof: boolean }

/* ---- Daken ---- */

/** Kleine dingen op een plat dak: lichtstraat, installatie, groen. */
function RoofDeck({ s, c, r, w, d, z }: { s: Spec; z: number } & Rect) {
  const { k } = s;
  return (
    <g>
      <Flat c={c + 0.06} r={r + 0.06} w={w - 0.12} d={d - 0.12} z={z + 0.6} fill={s.ph >= 2 ? "#9dbb7c" : "#cdc6b6"} />
      {w * d > 0.5 && <Block k={k} c={c + w * 0.12} r={r + d * 0.14} w={w * 0.24} d={d * 0.3} z={z + 0.6} h={7} wall={s.roof} win={null} cornice={null} />}
      {w * d > 1.2 && <path d={[0, 1, 2].map((i) => { const a = c + w * 0.5 + i * w * 0.14; return poly([a, r + d * 0.62, z + 2], [a + w * 0.1, r + d * 0.62, z + 5], [a + w * 0.1, r + d * 0.9, z + 5], [a, r + d * 0.9, z + 2]); }).join("")} fill="#2f5063" stroke="#a9c6cf" strokeWidth=".7" />}
    </g>
  );
}
/** Dak van de gekozen soort; geeft ook de hoogte van de nok terug. */
function roofOn(s: Spec, q: Rect, z: number, kind = s.kind, wall = s.wall): { el: ReactNode; top: number } {
  const { k, roof: hex } = s, m = Math.min(q.w, q.d), half = m / 2 + 0.09;
  if (kind === "zadel") { const h = 13 * m + 5; return { top: z + h, el: <Roof k={k} {...q} z={z} h={h} ic={q.w < q.d ? half : 0} ir={q.w < q.d ? 0 : half} hex={hex} end={wall} /> }; }
  if (kind === "schild") { const h = 12 * m + 4; return { top: z + h, el: <Roof k={k} {...q} z={z} h={h} ic={half * 0.96} ir={half * 0.96} hex={hex} /> }; }
  if (kind === "tent") { const h = 25 * m + 4; return { top: z + h, el: <Roof k={k} {...q} z={z} h={h} ic={q.w / 2 + 0.09} ir={q.d / 2 + 0.09} hex={hex} lines={7} /> }; }
  if (kind === "mansarde") {
    const i = 0.13 * m, u = { c: q.c + i, r: q.r + i, w: q.w - 2 * i, d: q.d - 2 * i }, o = noPanes(), n = Math.max(1, Math.round(q.w / 0.6));
    for (const [F, a, len] of [[onL(q.r + q.d + 0.02), q.c, q.w], [onR(q.c + q.w + 0.02), q.r, q.d]] as const) for (let j = 0; j < n; j++) { const v = a + (len * (j + 0.5)) / n; o.trim += rect(F, v - 0.1, v + 0.1, z + 1, z + 11); o.glass += rect(F, v - 0.06, v + 0.06, z + 2.4, z + 9.4); }
    return { top: z + 15 + 7 * m, el: <g><Roof k={k} {...q} z={z} h={15} ic={i} ir={i} hex={hex} lines={4} /><PanesView o={o} /><Roof k={k} {...u} z={z + 15} h={7 * m} ic={m / 2 - i} ir={m / 2 - i} over={0.02} hex={light(hex, 0.12)} lines={2} /></g> };
  }
  if (kind === "ton") { const h = 13 * q.d + 3; return { top: z + h, el: <Vault k={k} {...q} z={z} h={h} hex={hex} end={wall} /> }; }
  if (kind === "zaag") return { top: z + 13, el: <Saw k={k} {...q} z={z} h={13} hex={hex} end={wall} teeth={Math.max(2, Math.round(q.w / 0.5))} /> };
  if (kind === "koepel") {
    const c = q.c + q.w / 2, r = q.r + q.d / 2, a = m * 0.4;
    return { top: z + 6 + a * 40 + 9, el: <g><Drum k={k} c={c} r={r} rx={a + 0.03} z={z} h={6} hex={light(wall, 0.3)} /><Dome k={k} c={c} r={r} z={z + 6} rx={a} h={a * 40} hex={hex} /><Drum k={k} c={c} r={r} rx={0.07} z={z + 5 + a * 40} h={7} hex="#f3ecdd" /></g> };
  }
  return { top: z + 1, el: <RoofDeck s={s} {...q} z={z} /> };
}

/* ---- Bekroning in fase 5: drie stijlen ---- */

function crown(s: Spec, q: Rect, z: number): { el: ReactNode; top: number } {
  const { k, style, wall } = s, c = q.c + q.w / 2, r = q.r + q.d / 2, m = Math.min(q.w, q.d);
  if (style === "klassiek") {
    const a = m * 0.36, o = noPanes();
    addWindows(o, onO(c, r, a), -40, 130, z + 4, 1, 18, "boog", s.seed);
    return { top: z + 30 + a * 48 + 9, el: (
      <g>
        <Block k={k} c={c - m * 0.44} r={r - m * 0.44} w={m * 0.88} d={m * 0.88} z={z} h={5} wall="#e6dac2" win={null} cornice={null} />
        <Drum k={k} c={c} r={r} rx={a} z={z + 5} h={20} hex="#efe6d2" /><PanesView o={o} />
        <Drum k={k} c={c} r={r} rx={a + 0.05} z={z + 24} h={4} hex="#f6efe0" /><Dome k={k} c={c} r={r} z={z + 28} rx={a} h={a * 48} hex={s.kind === "plat" || s.kind === "zaag" ? "#5e9c86" : s.roof} ribs={8} />
        <Drum k={k} c={c} r={r} rx={0.08} z={z + 27 + a * 48} h={9} hex="#e0a526" />
      </g>
    ) };
  }
  if (style === "modern") {
    const w = m * 0.66, a = c - w / 2, b = r - w / 2, h = 46, t = z + h, g = sh(k, "#8fc0c6"), L = onL(b + w), R = onR(a + w), n = 5;
    const fins = (F: typeof L, u0: number) => Array.from({ length: n + 1 }, (_, i) => path(F(u0 + (w * i) / n, z), F(u0 + (w * i) / n, t))).join("");
    return { top: t + 9, el: (
      <g>
        <path d={rect(L, a, a + w, z, t)} fill={g.left} /><path d={poly([a + w, b + w, z], [a + w, b, z], [a + w, b, t + 14], [a + w, b + w, t])} fill={g.right} />
        <polygon points={`${[[a, b, t + 14], [a + w, b, t + 14], [a + w, b + w, t], [a, b + w, t]].map((p) => { const [x, y, v] = p; return `${((x - y) * 32).toFixed(1)},${((x + y) * 16 - v).toFixed(1)}`; }).join(" ")}`} fill="#dcefed" />
        <path d={[0.2, 0.4, 0.6, 0.8].map((v) => path(L(a, z + h * v), L(a + w, z + h * v), R(b, z + h * v))).join("")} stroke="#5d949c" strokeWidth="1.1" fill="none" />
        <path d={rect(L, a + w * 0.2, a + w * 0.4, z + h * 0.2, z + h * 0.4) + rect(L, a + w * 0.6, a + w * 0.8, z + h * 0.6, z + h * 0.8) + rect(R, b + w * 0.4, b + w * 0.6, z + h * 0.4, z + h * 0.6)} fill="#f6d98c" />
        <path d={fins(L, a) + fins(R, b)} stroke="#f4f7f2" strokeWidth="1.7" fill="none" /><path d={path([a, b + w, t], [a + w, b + w, t], [a + w, b, t + 14], [a, b, t + 14]) + "Z"} stroke="#fbf6ea" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
      </g>
    ) };
  }
  // tuin: twee groene terrassen en een kas
  const step = (e: number, zz: number, h: number, i: number) => {
    const b = { c: q.c + e, r: q.r + e, w: q.w - 2 * e, d: q.d - 2 * e };
    return <g key={i}><Block k={k} {...b} z={zz} h={h} wall={light(wall, 0.15)} floors={1} win={s.win} trim={s.fam.trim} seed={s.seed + i} plinth={false} /><Flat c={b.c + 0.05} r={b.r + 0.05} w={b.w - 0.1} d={b.d - 0.1} z={zz + h + 0.6} fill={GREEN.gras2} /></g>;
  };
  const e = m * 0.17, vines = [0.12, 0.34, 0.55, 0.8].map((v, i) => { const u = q.c + q.w * v; return `${path([u, q.r + q.d + 0.05, z + 1], [u, q.r + q.d + 0.05, z - 9 - (i % 3) * 5])}${path([q.c + q.w + 0.05, q.r + q.d * v, z + 1], [q.c + q.w + 0.05, q.r + q.d * v, z - 7 - ((i + 1) % 3) * 6])}`; }).join("");
  const g = { c: c - m * 0.17, r: r - m * 0.17, w: m * 0.34, d: m * 0.34 };
  return { top: z + 52, el: (
    <g>
      <Flat c={q.c + 0.05} r={q.r + 0.05} w={q.w - 0.1} d={q.d - 0.1} z={z + 0.6} fill={GREEN.gras2} /><path d={vines} stroke={GREEN.mid} strokeWidth="5" strokeLinecap="round" /><path d={vines} stroke={GREEN.licht} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 5" />
      <Tree k={k} p={[q.c + 0.14, q.r + 0.2, z]} s={0.6} kind={s.fam.tree} />{step(e, z, 17, 1)}
      <Tree k={k} p={[q.c + e + 0.12, q.r + q.d - e - 0.12, z + 17]} s={0.55} /><Tree k={k} p={[q.c + q.w - e - 0.12, q.r + e + 0.14, z + 17]} s={0.6} kind={s.fam.tree} />
      <Block k={k} {...g} z={z + 17} h={18} wall="#a9d2d2" win="raster" trim="#f4f7f2" glass="#cfe8e4" cornice="#f4f7f2" plinth={false} /><Roof k={k} {...g} z={z + 35} h={15} ic={g.w / 2} ir={g.d / 2} over={0} hex="#bfe0dc" lines={3} />
      <Tree k={k} p={[q.c + q.w - 0.14, q.r + q.d - 0.14, z]} s={0.55} kind="struik" /><Tree k={k} p={[q.c + 0.2, q.r + q.d - 0.1, z]} s={0.6} kind="struik" /><Tree k={k} p={[q.c + q.w - 0.1, q.r + 0.2, z]} s={0.6} kind="struik" />
    </g>
  ) };
}

/* ---- Grondvormen ---- */

interface Built { el: ReactNode; top: P3; door: { u: number; row: number }; porch?: number; courtyard?: ReactNode }
const floorsOf = (ph: Phase) => (ph >= 3 ? 2 : 1);
const HEIGHT: Record<Phase, number> = { 1: 24, 2: 26, 3: 41, 4: 42, 5: 46 };

function volume(s: Spec, q: Rect, o: { h: number; floors?: number; kind?: RoofKind; gap?: XY; main?: boolean; wall?: string; seed?: number; win?: WindowKind }) {
  const wall = o.wall ?? s.wall, fancy = s.ph >= 2;
  const t = o.main && s.ph === 5 ? crown(s, q, o.h) : roofOn(s, q, o.h, o.kind, wall);
  return { top: t.top, el: (
    <g>
      <Block k={s.k} {...q} h={o.h} wall={wall} floors={o.floors ?? floorsOf(s.ph)} win={o.win ?? s.win} trim={s.fam.trim} glass={s.fam.glass} gap={o.gap} seed={s.seed + (o.seed ?? 0)} cornice={fancy ? light(s.fam.trim, 0.2) : light(wall, 0.35)} />
      {fancy && <Quoins s={s} q={q} h={o.h} />}
      {t.el}
    </g>
  ) };
}
/** Hoekblokken en speklaag: de nieuwe gevel vanaf fase 2. */
function Quoins({ s, q, h }: { s: Spec; q: Rect; h: number }) {
  const L = onL(q.r + q.d), R = onR(q.c + q.w), e = 0.07;
  let d = "";
  for (let z = 4; z < h - 6; z += 8) d += rect(L, q.c, q.c + e, z, z + 4) + rect(L, q.c + q.w - e, q.c + q.w, z, z + 4) + rect(R, q.r, q.r + e, z, z + 4) + rect(R, q.r + q.d - e, q.r + q.d, z, z + 4);
  return <path d={d} fill={light(s.wall, 0.45)} opacity=".9" />;
}

const g = (u: number): XY => [u - 0.2, u + 0.2];
const FORMS: Record<Form, (s: Spec) => Built> = {
  blok(s) {
    const q = { c: 0.35, r: 0.45, w: 1.8, d: 1.6 }, v = volume(s, q, { h: HEIGHT[s.ph] + 2, gap: g(1.22), main: true });
    return { el: v.el, top: [1.25, 1.25, v.top], door: { u: 1.22, row: 2.05 } };
  },
  haak(s) {
    const h = HEIGHT[s.ph], a = volume(s, { c: 0.3, r: 0.35, w: 1.85, d: 0.95 }, { h, gap: [1.3, 1.7], main: true }), b = volume(s, { c: 0.35, r: 1.32, w: 0.78, d: 0.85 }, { h: h * 0.72, floors: 1, wall: s.wall2, seed: 9, kind: s.kind === "ton" ? "zadel" : undefined });
    return { el: <>{a.el}{b.el}</>, top: [1.22, 0.82, a.top], door: { u: 1.5, row: 1.3 }, porch: 0.24 };
  },
  toren(s) {
    const h = HEIGHT[s.ph], t = volume(s, { c: 0.4, r: 0.4, w: 0.95, d: 0.95 }, { h: h + 24 + (s.ph >= 3 ? 6 : 0), floors: floorsOf(s.ph) + 2, main: true });
    const hall = volume(s, { c: 0.4, r: 1.35, w: 1.7, d: 0.72 }, { h: h * 0.8, gap: g(1.25), wall: s.wall2, seed: 5, kind: "schild", floors: s.ph >= 3 ? 2 : 1 }), side = volume(s, { c: 1.35, r: 0.55, w: 0.72, d: 0.8 }, { h: h * 0.62, wall: s.wall2, seed: 7, kind: "plat", floors: 1 });
    return { el: <>{t.el}{side.el}{hall.el}</>, top: [0.875, 0.875, t.top], door: { u: 1.25, row: 2.07 } };
  },
  rond(s) {
    const c = 1.2, r = 1.12, a = 0.9, h = HEIGHT[s.ph], o = noPanes(), { k } = s;
    addWindows(o, onO(c, r, a), -42, 132, 4, floorsOf(s.ph), (h - 7) / floorsOf(s.ph), s.win, s.seed);
    const box = { c: c - a, r: r - a, w: 2 * a, d: 2 * a };
    const t = s.ph === 5 ? crown(s, { c: c - 0.75, r: r - 0.75, w: 1.5, d: 1.5 }, h) : s.kind === "tent" ? { top: h + 34, el: <Cone k={k} shape={ring(c, r, a + 0.1, a + 0.1, 24)} z={h} h={34} hex={s.roof} /> } : s.kind === "koepel" ? roofOn(s, box, h) : { top: h + 1, el: <><Drum k={k} c={c} r={r} rx={0.55} z={h} h={9} hex={s.roof} /><Prism k={k} shape={ring(c, r, 0.42)} z={h + 9} h={5} hex="#a9d2d2" top="#dcefed" /></> };
    if (s.kind === "plat" && s.ph < 5) t.top = h + 14;
    const porch = { c: c - 0.27, r: r + 0.72, w: 0.54, d: 0.34 };
    return { top: [c, r, t.top], door: { u: c, row: porch.r + porch.d }, el: (
      <g>
        <Drum k={k} c={c} r={r} rx={a} h={h} hex={s.wall} /><PanesView o={o} trim={s.fam.trim} glass={s.fam.glass} />
        {s.ph >= 2 && <Prism k={k} shape={ring(c, r, a + 0.012)} z={0} h={3.6} hex={dark(s.wall, 0.25)} top={null} />}
        <Drum k={k} c={c} r={r} rx={a + 0.05} z={h - 3} h={4} hex={light(s.fam.trim, 0.1)} />{t.el}
        <Block k={k} {...porch} h={21} wall={s.wall2} win={null} trim={s.fam.trim} /><Roof k={k} {...porch} z={21} h={10} ic={0.33} ir={0} over={0.06} hex={s.roof} end={s.wall2} lines={3} />
      </g>
    ) };
  },
  hof(s) {
    const h = HEIGHT[s.ph], k2 = { kind: s.kind, floors: floorsOf(s.ph) };
    const a = volume(s, { c: 0.3, r: 0.3, w: 1.9, d: 0.7 }, { h: h + 4, main: true, gap: g(1.25), ...k2 }), b = volume(s, { c: 0.3, r: 1.02, w: 0.6, d: 1.1 }, { h: h * 0.8, wall: s.wall2, seed: 4, ...k2 }), c = volume(s, { c: 1.6, r: 1.02, w: 0.6, d: 0.62 }, { h: h * 0.66, wall: s.wall2, seed: 8, ...k2 });
    return { top: [1.25, 0.65, a.top], door: { u: 1.25, row: 1.0 }, porch: 0, el: <>{a.el}{b.el}<Water k={s.k} shape={ring(1.25, 1.62, 0.17, 0.17, 16)} />{s.ph >= 2 && <Anim k={s.k} name="ca-puls" origin="-11.8px 45px"><path d="M-11.8 43v-8M-14.8 42.500q0-6 3-6.600q3 .6 3 6.600" stroke="#e4f3f3" strokeWidth="1.6" fill="none" strokeLinecap="round" /></Anim>}{c.el}</> };
  },
  hal(s) {
    const q = { c: 0.3, r: 0.6, w: 1.9, d: 1.4 }, h = HEIGHT[s.ph], v = volume(s, q, { h, gap: g(1.25), main: true });
    const back = s.ph >= 3 && s.ph < 5;
    return { top: [back ? 0.55 : 1.25, back ? 0.6 : 1.3, back ? h + 34 : v.top], door: { u: 1.25, row: 2 }, el: <>{back && <><Drum k={s.k} c={0.5} r={0.52} rx={0.19} h={h + 32} hex={s.wall2} /><Drum k={s.k} c={0.5} r={0.52} rx={0.23} z={h + 28} h={5} hex={s.fam.trim} /></>}{v.el}</> };
  },
  trap(s) {
    const h = HEIGHT[s.ph], n = s.ph >= 3 ? 3 : 2, step = h / n + 4;
    const lay: Rect[] = [{ c: 0.35, r: 0.4, w: 1.8, d: 1.7 }, { c: 0.35, r: 0.4, w: 1.35, d: 1.2 }, { c: 0.35, r: 0.4, w: 0.95, d: 0.8 }];
    const last = lay[n - 1], z = step * n, cr = s.ph === 5 ? crown(s, last, z) : null;
    return { top: [last.c + last.w / 2, last.r + last.d / 2, cr ? cr.top : z + 1], door: { u: 1.25, row: 2.1 }, el: (
      <g>
        {lay.slice(0, n).map((q, i) => <g key={i}><Block k={s.k} {...q} z={i * step} h={step} wall={i % 2 ? s.wall2 : s.wall} win={s.win} trim={s.fam.trim} glass={s.fam.glass} seed={s.seed + i} gap={i ? undefined : g(1.25)} cornice="#f6f1e4" /><Flat c={q.c + 0.06} r={q.r + 0.06} w={q.w - 0.12} d={q.d - 0.12} z={(i + 1) * step + 0.6} fill={i < n - 1 || s.ph >= 2 ? GREEN.gras2 : "#cdc6b6"} />{i < n - 1 && <><Tree k={s.k} p={[q.c + q.w - 0.18, q.r + 0.4, (i + 1) * step]} kind="struik" s={0.8} /><Tree k={s.k} p={[q.c + 0.3, q.r + q.d - 0.18, (i + 1) * step]} kind="struik" s={0.8} />{s.ph >= 2 && <Parasol k={s.k} p={[q.c + q.w - 0.24, q.r + q.d - 0.24, (i + 1) * step]} hue={s.fam.hue} />}</>}</g>)}
        {cr?.el}
      </g>
    ) };
  },
  kruis(s) {
    const h = HEIGHT[s.ph], a = volume(s, { c: 0.3, r: 0.72, w: 1.9, d: 0.95 }, { h, seed: 2 });
    const q = { c: 0.78, r: 0.4, w: 0.94, d: 1.7 }, b = volume(s, q, { h: h + 5, main: true, gap: g(1.25), wall: s.wall2 });
    return { top: [1.25, 1.25, b.top], door: { u: 1.25, row: 2.1 }, el: <>{a.el}{b.el}</> };
  },
  twee(s) {
    const h = HEIGHT[s.ph], a = volume(s, { c: 0.28, r: 1.16, w: 0.94, d: 0.94 }, { h: h - 1, seed: 3, wall: s.wall2 }), b = volume(s, { c: 1.24, r: 0.32, w: 0.86, d: 0.94 }, { h: h + 7, seed: 1, main: true, gap: [1.47, 1.87] });
    return { top: [1.67, 0.79, b.top], door: { u: 1.67, row: 1.26 }, el: <><Block k={s.k} c={0.6} r={0.58} w={0.66} d={0.6} h={19} wall="#8fbfc4" win="raster" trim="#f4f7f2" glass="#c9e4e2" cornice="#f4f7f2" />{b.el}{a.el}</> };
  },
  acht(s) {
    const c = 1.22, r = 1.2, a = 0.95, h = HEIGHT[s.ph], shape = ring(c, r, a, a, 8, 0.5), o = noPanes(), { k } = s;
    const edge = (i: number) => { const [p, q] = [shape[i % 8], shape[(i + 1) % 8]]; return (u: number, z: number): P3 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, z]; };
    for (const i of [7, 0, 1, 2]) addWindows(o, edge(i), 0.06, 0.94, 4, floorsOf(s.ph), (h - 7) / floorsOf(s.ph), s.win, s.seed + i, i === 1 ? [0.3, 0.7] : undefined, 0.36);
    const row = r + a * Math.cos(Math.PI / 8);
    const t = s.ph === 5 ? crown(s, { c: c - 0.75, r: r - 0.75, w: 1.5, d: 1.5 }, h) : s.kind === "tent" ? { top: h + 36, el: <Cone k={k} shape={ring(c, r, a + 0.1, a + 0.1, 8, 0.5)} z={h} h={36} hex={s.roof} /> } : s.kind === "koepel" ? roofOn(s, { c: c - a, r: r - a, w: 2 * a, d: 2 * a }, h) : { top: h + 9, el: <><path d={battlements(shape, h)} fill={light(s.wall, 0.3)} stroke={dark(s.wall, 0.2)} strokeWidth=".7" /><Prism k={k} shape={ring(c, r, 0.5, 0.5, 8, 0.5)} z={h} h={9} hex={s.roof} /></> };
    return { top: [c, r, t.top], door: { u: c, row }, el: (
      <g>
        <Prism k={k} shape={shape} h={h} hex={s.wall} /><PanesView o={o} trim={s.fam.trim} glass={s.fam.glass} />
        <Prism k={k} shape={ring(c, r, a + 0.05, a + 0.05, 8, 0.5)} z={h - 3} h={4} hex={light(s.fam.trim, 0.1)} />{t.el}
      </g>
    ) };
  },
  schijf(s) {
    const c = 1.25, r = 1.2, a = 1, b = 0.72, h = HEIGHT[s.ph] + 4, { k } = s, o = noPanes(), n = floorsOf(s.ph) + (s.ph >= 3 ? 1 : 0), fh = (h - 5) / n;
    const shape = ring(c, r, a, b, 36);
    for (let i = 0; i < n; i++) { const lo = 5 + i * fh, F = onO(c, r, a, b); if (i) o.glass += rect(F, -42, 45, lo, lo + fh * 0.62) + rect(F, 45, 134, lo, lo + fh * 0.62); else o.glass += rect(F, -42, 62, lo, lo + fh * 0.62) + rect(F, 112, 134, lo, lo + fh * 0.62); for (let u = -36; u < 134; u += 12) if (i || u < 62 || u > 112) o.bars += path(F(u, lo), F(u, lo + fh * 0.62)); o.lit += rect(F, -12 + i * 36, i * 36, lo, lo + fh * 0.62); }
    const t = s.ph === 5 ? crown(s, { c: c - 0.6, r: r - 0.6, w: 1.2, d: 1.2 }, h + 1) : { top: h + 9, el: <><Prism k={k} shape={ring(c, r, a * 0.86, b * 0.84, 32)} z={h} h={0.6} hex={GREEN.gras2} /><Prism k={k} shape={ring(c, r, a * 0.5, b * 0.5, 28)} z={h} h={8} hex={s.roof} /></> };
    return { top: [c, r, t.top], door: { u: c, row: r + b }, el: (
      <g>
        <Prism k={k} shape={shape} h={h} hex={s.wall} /><PanesView o={o} trim={s.fam.trim} glass={s.fam.glass} />
        {Array.from({ length: n }, (_, i) => <Prism key={i} k={k} shape={ring(c, r, a + 0.06, b + 0.06, 36)} z={3 + (i + 1) * fh} h={3} hex={light(s.fam.trim, 0.1)} top={i === n - 1 ? undefined : null} />)}{t.el}
      </g>
    ) };
  },
  poort(s) {
    const h = HEIGHT[s.ph], q = { c: 0.3, r: 0.5, w: 1.9, d: 1.1 }, main = { c: 0.62, r: 0.42, w: 1.26, d: 1.26 };
    const a = volume(s, q, { h: h + 2, gap: [0.6, 1.9], kind: s.kind === "plat" ? "plat" : "schild", seed: 6 }), b = volume(s, main, { h: h + 14, gap: [0.7, 1.8], main: true, wall: s.wall2 }), F = onL(main.r + main.d);
    const L2 = onL(main.r + main.d + 0.01);
    return { top: [1.25, 1.05, b.top], door: { u: 1.25, row: main.r + main.d }, porch: 0, el: (
      <g>{a.el}{b.el}<path d={rect(F, 0.78, 1.72, 0, 3)} fill={GREEN.plein} /><path d={poly(...archPts(0.76, 1.74, 28).map(([u, z]) => L2(u, z)))} fill={light(s.fam.trim, 0.2)} /><path d={poly(...archPts(0.83, 1.67, 25).map(([u, z]) => L2(u, z)))} fill={dark(s.wall2, 0.45)} /></g>
    ) };
  },
};
const archPts = (a: number, b: number, h: number): XY[] => [[a, 0], [b, 0], ...[0, 30, 60, 90, 120, 150, 180].map((v): XY => { const t = (v * Math.PI) / 180; return [(a + b) / 2 + ((b - a) / 2) * Math.cos(t), h * 0.55 + h * 0.45 * Math.sin(t)]; })];
const battlements = (shape: XY[], h: number) => [7, 0, 1, 2].map((i) => { const p = shape[i], q = shape[(i + 1) % 8]; return [0.02, 0.36, 0.7].map((v) => { const at = (u: number, z: number): P3 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, z]; return poly(at(v, h), at(v + 0.26, h), at(v + 0.26, h + 7), at(v, h + 7)); }).join(""); }).join("");

/* ---- Tuin en campus ---- */

export function Wing({ s, q, seed, h = 24 }: { s: Spec; q: Rect; seed: number; h?: number }) {
  const { k } = s;
  return <g><Shadow k={k} {...q} h={h * 0.7} /><Block k={k} {...q} h={h} wall={s.wall2} win={s.win} trim={s.fam.trim} glass={s.fam.glass} seed={s.seed + seed} cornice={light(s.fam.trim, 0.1)} /><Roof k={k} {...q} z={h} h={10} ic={q.w < q.d ? q.w / 2 + 0.06 : 0} ir={q.w < q.d ? 0 : q.d / 2 + 0.06} over={0.06} hex={s.roof} end={s.wall2} lines={3} /></g>;
}

const MOVES = ["ca-dein", "ca-puls", "ca-wieg"];

export function ParametricBuilding({ k, id, districtId, phase: ph, style, level }: { k: Kit; id: string; districtId: string; phase: Phase; style: Style; level: number }) {
  const row = ROWS[id], fam = FAMILIES[districtId], [form, kind, wi, ri, win, spot] = row, seed = 1 + parametricIds.indexOf(id) * 3;
  const s: Spec = { k, id, ph, style, fam, wall: fam.walls[wi], wall2: fam.walls[(wi + 1 + (seed % 2)) % 4], roof: fam.roofs[ri], kind, win, seed, onRoof: spot === "dak" };
  const b = FORMS[form](s), { u, row: dr } = b.door;
  const marks = { id, level, hue: fam.hue, door: b.door }, move = MOVES[seed % 3], classic = ph === 5 && style === "klassiek" && form !== "poort" && form !== "hof";
  const front = dr + (classic ? 0.34 : 0.1);
  const badge = (sc: number) => <Anim k={{ ...k, a: k.a && ph >= 3 }} name={move} origin="0px 0px" style={{ animationDelay: `${-(seed % 7)}s` }}><Emblem k={k} id={id} s={sc} /></Anim>;
  const roofBadge = s.onRoof || ph === 5;
  return (
    <g>
      <Lawn paths={[{ c: u - 0.19, r: dr, w: 0.38, d: 2.92 - dr }, ...(ph >= 2 ? [{ c: 2.24, r: 1.72, w: 0.68, d: 0.62 }] : []), ...(ph >= 4 ? [{ c: u, r: 2.34, w: 2.92 - u, d: 0.2 }] : [])]} fill={districtId === "top" || districtId === "acuut" ? "#adc78f" : undefined} />
      <Shadow k={k} c={0.35} r={0.4} w={1.8} d={1.7} h={HEIGHT[ph] + 10} />
      <MarksBack k={k} {...marks} />
      <Tree k={k} p={[2.62, 0.42, 0]} kind={fam.tree} s={ph >= 4 ? 0.8 : 1} />
      {b.el}
      {roofBadge && <g transform={at(b.top)}><path d="M-9 1L0 5L9 1L0-3Z" fill="#efe7d8" /><path d="M-9 1V4L0 8V5ZM9 1V4L0 8V5Z" fill="#bdb09b" />{badge(ph === 5 ? 0.72 : 0.86)}</g>}
      {ph >= 4 && <Wing s={s} q={{ c: 2.1, r: 0.55, w: 0.56, d: 0.72 }} seed={21} />}
      {!roofBadge && <g><Prism k={k} shape={ring(2.56, ph >= 4 ? 1.52 : 1.3, 0.2, 0.2, 16)} h={5} hex="#d9cdb8" /><g transform={at([2.56, ph >= 4 ? 1.52 : 1.3, 6])}>{badge(0.92)}</g></g>}
      {ph >= 2 && <><Parasol k={k} p={[2.42, 1.9, 0]} hue={fam.hue} />{ph < 5 && <Parasol k={k} p={[2.7, 2.14, 0]} hue={light(fam.hue, 0.25)} />}</>}
      {classic ? <Portico k={k} u={u} row={dr} h={HEIGHT[5] * 0.62} w={form === "twee" ? 0.78 : 0.9} roof={s.roof} /> : null}
      {form === "poort" ? null : <Door row={classic ? dr + 0.01 : dr} u={u} hex={dark(fam.hue, 0.1)} trim={fam.trim} />}
      {ph >= 4 && <Wing s={s} q={{ c: 0.12, r: 2.12, w: 0.72, d: 0.5 }} seed={31} />}
      {ph >= 2 ? <><Flowers c={u + 0.3} r={Math.max(dr, 2.05) + 0.12} w={0.5} d={0.14} hue={fam.flowers} /><Flowers c={u - 0.75} r={Math.max(dr, 2.05) + (ph >= 4 ? 0.62 : 0.12)} w={0.5} d={0.12} hue={fam.flowers} /><Hedge k={k} c={2.84} r={0.5} w={0.09} d={1.1} /></> : <Tree k={k} p={[2.5, 2.2, 0]} kind="struik" />}
      {ph < 4 && <Tree k={k} p={[0.3, 2.5, 0]} kind={ph === 1 ? "struik" : fam.tree} s={ph === 1 ? 1.1 : 0.85} />}
      {ph >= 3 && <><Lamp p={[u - 0.3, 2.62, 0]} /><Hedge k={k} c={u + 0.62} r={2.84} w={Math.max(0.3, 2.36 - u - 0.62)} d={0.09} /></>}
      {level < 6 && <Tree k={k} p={[2.68, 2.68, 0]} kind={ph >= 3 ? fam.tree : "struik"} s={0.85} />}
      <MarksFront k={k} {...marks} door={{ u, row: classic ? front : dr }} />
    </g>
  );
}

