import type { DecorationKind } from "@/lib/city/types";
import type { P3 } from "./iso";
import { addWindows, Anim, at, Block, disc, Dome, dot, Drum, Flat, Flowers, GREEN, Hedge, INK, light, noPanes, onL, onO, onR, PanesView, path, poly, Prism, rect, ring, Roof, sh, Shadow, Tree, Water, type Kit, type Rect } from "./kit";
import { Door, Flag, Portico, Statue } from "./marks";

const BRICK = "#a8573f", IVORY = "#efe6d2", COPPER = "#5e9c86", GOLD = "#e0a526", STONE = "#d9cdb8";

/** De Anatomieacademie: hoofdgebouw aan het plein. Met `level` (1..5) krijgt de voorhof meer ereplekken. */
export function AcademyArt({ level = 1, animate }: { level?: number; animate: boolean }) {
  const k: Kit = { m: false, a: animate }, o = noPanes();
  const wing = (q: Rect, seed: number) => <><Block k={k} {...q} h={41} floors={3} wall={BRICK} seed={seed} cornice="#f6efe0" /><Roof k={k} {...q} z={42} h={19} ic={q.w / 2 + 0.09} ir={0} hex={COPPER} end={BRICK} /></>;
  addWindows(o, onO(1.5, 1.24, 0.27), -40, 130, 104, 1, 15, "boog", 2);
  const clock = [disc(onL(1.55), 1.5, 82, 0.19, 8.4), disc(onR(1.81), 1.24, 82, 0.19, 8.4)].join("");
  const quoin = (F: typeof onL extends (r: number) => infer G ? G : never, u: number, h: number) => Array.from({ length: Math.floor(h / 9) }, (_, i) => rect(F, u, u + 0.07, 4 + i * 9, 8 + i * 9)).join("");
  return (
    <g>
      <Shadow k={k} c={0.2} r={0.3} w={2.6} d={2} h={62} />
      <Block k={k} c={0.1} r={0.12} w={2.8} d={2.4} h={3} wall={STONE} win={null} cornice={null} plinth={false} top="#e9dfcd" />
      {level >= 2 && <Flag k={k} p={[2.84, 0.2, 3]} hue="#24425c" h={64} />}
      <Block k={k} c={0.2} r={0.24} w={2.6} d={0.98} h={48} floors={3} wall={BRICK} seed={4} cornice="#f6efe0" /><Roof k={k} c={0.2} r={0.24} w={2.6} d={0.98} z={49} h={20} ic={0.56} ir={0.56} hex={COPPER} />
      <Block k={k} c={1.19} r={0.93} w={0.62} d={0.62} h={96} floors={6} wall={BRICK} unit={0.3} seed={9} cornice="#f6efe0" />
      <path d={[1.19, 1.74].map((u) => quoin(onL(1.555), u, 90)).join("") + [0.93, 1.48].map((u) => quoin(onR(1.815), u, 90)).join("")} fill="#f0d9c4" />
      <path d={rect(onL(1.555), 1.22, 1.78, 71, 93) + rect(onR(1.815), 0.96, 1.52, 71, 93)} fill={BRICK} /><path d={rect(onR(1.816), 0.96, 1.52, 71, 93)} fill={sh(k, BRICK).right} /><path d={clock} fill="#fffaf0" stroke={GOLD} strokeWidth="2.2" /><path d={path([1.44, 1.56, 86], [1.5, 1.56, 82], [1.5, 1.56, 88]) + path([1.82, 1.3, 84], [1.82, 1.24, 82], [1.82, 1.24, 88])} stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <Drum k={k} c={1.5} r={1.24} rx={0.33} z={97} h={5} hex="#f6efe0" /><Drum k={k} c={1.5} r={1.24} rx={0.27} z={102} h={18} hex={IVORY} /><PanesView o={o} trim="#cbb78f" />
      <Drum k={k} c={1.5} r={1.24} rx={0.32} z={120} h={3} hex="#f6efe0" /><Dome k={k} c={1.5} r={1.24} z={123} rx={0.29} h={18} hex={COPPER} ribs={6} />
      <g transform={at([1.5, 1.24, 140])}><path d="M0 2V-14" stroke={GOLD} strokeWidth="2.6" /><circle cy="-7" r="3.2" fill={GOLD} />{level >= 5 && <path d="M0-25L2.2-19.6L8-19.2L3.6-15.5L5-10L0-13L-5-10L-3.6-15.5L-8-19.2L-2.2-19.6Z" fill="#f1c14e" stroke={GOLD} strokeWidth="1" />}</g>
      {wing({ c: 0.22, r: 1.24, w: 0.76, d: 0.72 }, 12)}
      <Portico k={k} u={1.5} row={1.56} z={3} h={30} w={0.92} d={0.32} hex={IVORY} roof={COPPER} n={4} /><Door row={1.57} u={1.5} z={5} hex="#24425c" h={17} w={0.26} />
      <Flat c={1.28} r={1.94} w={0.44} d={0.58} z={3.2} fill="#f6efe0" /><path d={[1.98, 2.08, 2.18, 2.28, 2.38, 2.48].map((r) => path([1.28, r, 3.2], [1.72, r, 3.2])).join("")} stroke="#cfc2ad" strokeWidth="1" />
      {wing({ c: 2.02, r: 1.24, w: 0.76, d: 0.72 }, 15)}
      <g transform="translate(0 -3)">{[0.62, 2.38].map((c) => <g key={c}><Flat c={c - 0.4} r={2.06} w={0.8} d={0.38} fill={GREEN.gras2} /><Tree k={k} p={[c - 0.22, 2.24, 0]} s={0.72} /><Tree k={k} p={[c + 0.24, 2.3, 0]} kind="struik" s={0.8} /></g>)}</g><Hedge k={k} c={0.24} r={2.56} w={0.9} d={0.12} h={6} /><Hedge k={k} c={1.86} r={2.56} w={0.9} d={0.12} h={6} /><Flowers c={0.24} r={2.7} w={0.9} d={0.14} hue={["#d9695a", "#fbf6ea"]} /><Flowers c={1.86} r={2.7} w={0.9} d={0.14} hue={["#f1c14e", "#fbf6ea"]} />
      {level >= 2 && <Flag k={k} p={[0.14, 2.88, 0]} hue="#24425c" h={48} d={-1.2} />}
      {level >= 3 && <Statue k={k} p={[1.16, 2.78, 0]} />}
      {level >= 4 && <Statue k={k} p={[1.9, 2.82, 0]} />}
      {level >= 5 && <path d={[0.22, 2.02].map((c) => path([c - 0.02, 2.02, 40], [c + 0.19, 2.02, 36], [c + 0.38, 2.02, 39], [c + 0.57, 2.02, 36], [c + 0.78, 2.02, 40])).join("")} stroke={GOLD} strokeWidth="2.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  );
}

/** Versiering op één tegel; oorsprong = noordhoek van de tegel. */
export function DecorationArt({ kind, animate }: { kind: DecorationKind; animate: boolean }) {
  const k: Kit = { m: false, a: animate }, mid: P3 = [0.5, 0.5, 0];
  if (kind === "boom") return <g><path d={poly(...ring(0.5, 0.5, 0.3, 0.3, 20).map(([c, r]): P3 => [c, r, 0]))} fill="#8a9d63" /><path d="M-6 21h0M8 20h0M1 25h0M-10 17h0" stroke="#fbf6ea" strokeWidth="2.8" strokeLinecap="round" /><Tree k={k} p={mid} s={1.35} /></g>;
  if (kind === "bank") {
    const wood = "#b07f52", iron = "#33444d";
    return <g><Shadow k={k} c={0.12} r={0.34} w={0.76} d={0.32} h={12} />{[0.16, 0.76].map((c) => <Block key={c} k={k} c={c} r={0.36} w={0.08} d={0.3} h={7} wall={iron} win={null} cornice={null} plinth={false} />)}<Block k={k} c={0.1} r={0.32} w={0.8} d={0.05} z={7} h={11} wall={wood} win={null} cornice={null} /><Block k={k} c={0.1} r={0.36} w={0.8} d={0.32} z={6.5} h={2.6} wall={wood} win={null} cornice={null} /><path d={path([0.1, 0.47, 9.2], [0.9, 0.47, 9.2]) + path([0.1, 0.58, 9.2], [0.9, 0.58, 9.2]) + path([0.1, 0.37, 13.5], [0.9, 0.37, 13.5])} stroke="#7d5836" strokeWidth="1" /></g>;
  }
  if (kind === "lantaarn") return (
    <g transform={at(mid)}><ellipse cx="4" cy="1" rx="10" ry="4" fill={INK} opacity=".15" /><ellipse cy="0" rx="13" ry="6.5" fill="#ffe7a3" opacity=".5" /><path d="M-4 1H4L2-6H-2Z" fill="#24424a" /><path d="M0-4V-36" stroke="#24424a" strokeWidth="3" /><path d="M-8-30Q0-36 8-30" stroke="#24424a" strokeWidth="2" fill="none" /><path d="M-5-47H5L3.5-36H-3.5Z" fill="#f8e3a2" /><path d="M0-47H5L3.5-36H0Z" fill="#eccb74" /><path d="M-6.5-47L0-53L6.5-47Z" fill="#24424a" /><path d={dot(-8.5, -26, 3) + dot(8.5, -26, 3)} fill="#d9695a" /><path d={dot(-9.5, -24, 2.2) + dot(9.5, -24, 2.2)} fill={GREEN.mid} /></g>
  );
  if (kind === "fontein") return (
    <g>
      <Shadow k={k} c={0.15} r={0.15} w={0.72} d={0.72} h={12} /><Prism k={k} shape={ring(0.5, 0.5, 0.45, 0.45, 8, 0.5)} h={3} hex={STONE} /><Water k={k} shape={ring(0.5, 0.5, 0.38)} z={3} /><Drum k={k} c={0.5} r={0.5} rx={0.06} z={5} h={14} hex={IVORY} /><Drum k={k} c={0.5} r={0.5} rx={0.18} z={18} h={3} hex={IVORY} top="#7cc0c9" />
      <Anim k={k} name="ca-puls" origin="0px -5px"><path d="M0-5V-20M0-18Q-6-20-8-6M0-18Q6-20 8-6M-7-4Q-13-2-13 8M7-4Q13-2 13 8M0-2Q-1 4 0 14" stroke="#e4f5f5" strokeWidth="1.9" fill="none" strokeLinecap="round" /></Anim>
    </g>
  );
  if (kind === "plein") return (
    <g><Flat c={0} r={0} w={1} d={1} fill="#cfc2ad" /><Flat c={0.03} r={0.03} w={0.94} d={0.94} fill={GREEN.plein} /><path d={[0.25, 0.5, 0.75].map((v) => path([v, 0.03, 0], [v, 0.97, 0]) + path([0.03, v, 0], [0.97, v, 0])).join("")} stroke="#cfc2ad" strokeWidth="1" /><path d={poly(...ring(0.5, 0.5, 0.34).map(([c, r]): P3 => [c, r, 0]))} fill="#b9765c" /><path d={poly(...ring(0.5, 0.5, 0.26).map(([c, r]): P3 => [c, r, 0]))} fill="#efe6d2" /><path d={poly(...Array.from({ length: 16 }, (_, i): P3 => { const t = (i * Math.PI) / 8, a = i % 2 ? 0.09 : 0.24; return [0.5 + a * Math.cos(t), 0.5 + a * Math.sin(t), 0]; }))} fill="#5e9c86" /></g>
  );
  if (kind === "brug") {
    const deck = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [u, 3 + 13 * Math.sin(Math.PI * u)] as const; }), side = (r: number, dz: number) => deck.map(([u, z]): P3 => [u, r, z + dz]);
    return <g><path d={poly([0.24, 0, 0], [0.76, 0, 0], [0.76, 1, 0], [0.24, 1, 0])} fill="#cfc2ad" /><path d={poly([0.29, 0, 0], [0.71, 0, 0], [0.71, 1, 0], [0.29, 1, 0])} fill="#5fa9b5" /><path d={path([0.4, 0.1, 0], [0.4, 0.24, 0]) + path([0.58, 0.8, 0], [0.58, 0.95, 0])} stroke="#b8e0e2" strokeWidth="1.6" strokeLinecap="round" />
      <path d={poly(...side(0.22, 0), ...side(0.78, 0).reverse())} fill="#e9dfcd" /><path d={deck.slice(1, -1).map(([u, z]) => path([u, 0.22, z], [u, 0.78, z])).join("")} stroke="#cfc2ad" strokeWidth="1" /><path d={path(...side(0.24, 11)) + deck.filter((_, i) => i % 2 === 0).map(([u, z]) => path([u, 0.24, z], [u, 0.24, z + 11])).join("")} stroke="#e2d8c4" strokeWidth="1.8" fill="none" strokeLinecap="round" /><path d={poly(...side(0.78, 0), [1, 0.78, 0], ...Array.from({ length: 9 }, (_, i): P3 => { const t = (i * Math.PI) / 8; return [0.5 + 0.3 * Math.cos(t), 0.78, 9 * Math.sin(t)]; }), [0, 0.78, 0])} fill="#a8573f" />
      <path d={path(...side(0.78, 11)) + deck.filter((_, i) => i % 2 === 0).map(([u, z]) => path([u, 0.78, z], [u, 0.78, z + 11])).join("")} stroke="#fbf6ea" strokeWidth="2" fill="none" strokeLinecap="round" /></g>;
  }
  return <g><Block k={k} c={0.1} r={0.1} w={0.8} d={0.8} h={5} wall="#b9765c" win={null} cornice={null} plinth={false} /><Flowers c={0.15} r={0.15} w={0.7} d={0.7} z={5} hue={["#d9695a", "#f1c14e", "#fbf6ea", "#a783b5"]} /><g transform="translate(0 -5)"><Tree k={k} p={mid} kind="struik" s={0.9} /></g><path d="M-5 4h0M3 2h0M0-2h0M7 6h0" stroke={light("#d9695a", 0.35)} strokeWidth="3.6" strokeLinecap="round" /></g>;
}
