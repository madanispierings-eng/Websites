import type { ReactNode } from "react";
import { Emblem } from "./emblems";
import { Anim, anim, arch, at, Block, dark, Drum, INK, light, onL, path, poly, rect, ring, Roof, sh, Prism, TRIM, type Kit } from "./kit";
import { Box, type P3 } from "./iso";

/** Deur op een linkergevel (rij vast). Vanaf niveau 1 staat hij open. */
export function Door({ row, u, z = 0, hex = "#1f5a4d", w = 0.24, h = 15, trim = TRIM }: { row: number; u: number; z?: number; hex?: string; w?: number; h?: number; trim?: string }) {
  const L = onL(row), a = u - w / 2, b = u + w / 2;
  return (
    <g>
      <path d={poly([a - 0.1, row, z], [b + 0.1, row, z], [b + 0.1, row + 0.13, z], [a - 0.1, row + 0.13, z])} fill="#efe7d8" />
      <path d={arch(L, a - 0.05, b + 0.05, z, z + h + 2.4, 0.3)} fill={trim} /><path d={arch(L, a, b, z, z + h, 0.3)} fill="#5a4334" />
      <path d={rect(L, a + w * 0.5, b, z, z + h * 0.72)} fill="#f1c877" /><path d={poly([a, row, z], [a - 0.05, row + 0.17, z], [a - 0.05, row + 0.17, z + h * 0.78], [a, row, z + h * 0.78])} fill={hex} />
    </g>
  );
}

/** Vlaggenmast met wapperende vlag. */
export function Flag({ k, p, hue, h = 50, d = 0 }: { k: Kit; p: P3; hue: string; h?: number; d?: number }) {
  return (
    <g transform={at(p)}>
      <path d={`M0 0V${-h}`} stroke="#e9e3d4" strokeWidth="2.2" /><circle cy={-h - 1.4} r="1.9" fill="#e0a526" />
      <Anim k={k} name="ca-vlag" origin={`0px ${-h + 6}px`} style={{ animationDelay: `${d}s` }}>
        <path d={`M1 ${-h + 1}C7 ${-h - 2} 12 ${-h + 4} 21 ${-h + 1}V${-h + 14}C12 ${-h + 17} 7 ${-h + 11} 1 ${-h + 14}Z`} fill={hue} />
        <path d={`M1 ${-h + 5.4}C7 ${-h + 2.4} 12 ${-h + 8.4} 21 ${-h + 5.4}V${-h + 9.6}C12 ${-h + 12.6} 7 ${-h + 6.6} 1 ${-h + 9.6}Z`} fill="#fbf6ea" />
      </Anim>
    </g>
  );
}

const BRONZE = "#a9763f";
/** Bronzen figuur met opgeheven hand op een sokkel. */
export function Statue({ k, p, children, metal = BRONZE, s = 1 }: { k: Kit; p: P3; children?: ReactNode; metal?: string; s?: number }) {
  const [c, r] = p;
  return (
    <g>
      <Box c={c - 0.15} r={r - 0.15} w={0.3} d={0.3} h={9} shades={sh(k, "#dfd3bd")} />
      <g transform={`${at([c, r, 9.4])} scale(${k.m ? -s : s} ${s})`}>{children ?? <>
        <path d="M-2.2 0V-11M2.4 0V-11" stroke={dark(metal, 0.25)} strokeWidth="3" strokeLinecap="round" /><path d="M-3.4-18.5L-6.5-10.5M3.4-18.5L9-26" stroke={dark(metal, 0.1)} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-4.2-18.5Q0-21.5 4.2-18.5L3.6-7H-3.6Z" fill={metal} /><path d="M-3.4-18.3L-.6-19.6V-7.5H-3Z" fill={light(metal, 0.4)} /><circle cy="-23.6" r="3.3" fill={light(metal, 0.25)} /><path d="M6.5-31L11.5-29.5V-25L6.5-26.5Z" fill={light(metal, 0.6)} />
      </>}</g>
    </g>
  );
}

/** Eigen monument bij niveau 6: zuil met het vakbeeldmerk in goud. */
function Monument({ k, p: [c, r], id }: { k: Kit; p: P3; id: string }) {
  return (
    <g>
      <Prism k={k} shape={ring(c, r, 0.3, 0.3, 24)} h={3} hex="#cfc2ad" top="#e9dfcd" /><Prism k={k} shape={ring(c, r, 0.2, 0.2, 20)} z={3} h={4} hex="#e6dccb" />
      <Drum k={k} c={c} r={r} rx={0.1} z={7} h={24} hex="#f3ecdd" /><Drum k={k} c={c} r={r} rx={0.16} z={30} h={3} hex="#e0a526" />
      <g transform={at([c, r, 33])}><Emblem k={k} id={id} s={0.62} metal="#e0a526" /></g>
    </g>
  );
}

export interface MarkSpots { id: string; level: number; hue: string; door: { u: number; row: number }; h?: number }
/** Kennistekens achter en vóór het gebouw, op vaste plekken op het perceel. */
export function MarksBack({ k, level, hue }: MarkSpots & { k: Kit }) {
  return level >= 3 ? <Flag k={k} p={[2.86, 0.14, 0]} hue={hue} d={-1.3} /> : null;
}
export function MarksFront({ k, id, level, hue, door: { u, row }, h = 21.5, statue }: MarkSpots & { k: Kit; statue?: ReactNode }) {
  const s = sh(k, "#d9cdb8"), L = onL(row + 0.01);
  return (
    <g>
      {level >= 2 && <g>
        <path d={path(...[-0.62, -0.42, -0.2, 0, 0.2, 0.42, 0.62].map((o, i) => L(u + o, h - (i % 2) * 2.4)))} stroke="#4a4038" strokeWidth=".8" fill="none" /><path className={anim(k, "ca-licht")} d={[-0.52, -0.31, -0.1, 0.1, 0.31, 0.52].map((o) => path(L(u + o, h - 2.6), L(u + o, h - 2.7))).join("")} stroke="#ffe08a" strokeWidth="3.6" strokeLinecap="round" />
        <path d={poly([u - 0.24, row + 0.02, 0], [u + 0.24, row + 0.02, 0], [u + 0.4, row + 0.5, 0], [u - 0.4, row + 0.5, 0])} fill="#ffe7a3" opacity=".6" />
        <path d={[-0.24, 0.24].map((o) => rect(L, u + o - 0.035, u + o + 0.035, 10, 15)).join("")} fill="#fff2c4" stroke="#24424a" strokeWidth="1.2" />
      </g>}
      {level >= 4 && <g>
        <path d={rect(onL(2.82), 0.36, 0.86, 0, 15)} fill={s.left} /><path d={poly([0.86, 2.72, 0], [0.86, 2.82, 0], [0.86, 2.82, 15], [0.86, 2.72, 15])} fill={s.right} /><path d={poly([0.36, 2.72, 15], [0.86, 2.72, 15], [0.86, 2.82, 15], [0.36, 2.82, 15])} fill="#f6efe0" />
        <path d={rect(onL(2.82), 0.4, 0.82, 2, 13)} fill={k.m ? "#cbbd9f" : "#b8a98d"} />
        <path d={[0.48, 0.61, 0.74].map((v) => path([v - 0.03, 2.82, 3], [v, 2.82, 8], [v + 0.03, 2.82, 3]) + path([v, 2.82, 10], [v, 2.82, 10.4])).join("")} stroke="#f6efe0" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>}
      {level >= 4 && <Flag k={k} p={[0.14, 2.86, 0]} hue={hue} h={46} />}
      {level >= 5 && <Statue k={k} p={[u > 1.55 ? 1.12 : 1.9, 2.66, 0]}>{statue}</Statue>}
      {level >= 6 && <Monument k={k} p={[2.62, 2.62, 0]} id={id} />}
      <g transform={at([u + 0.36, 2.84, 0])}><path d="M-6 0V-13M6 3V-10" stroke="#6c5b48" strokeWidth="1.8" /><path d="M-8.4-18.4L8.4-10V-2L-8.4-10.4Z" fill={INK} transform="translate(1.2 .6)" opacity=".5" /><path d="M-8.4-18.4L8.4-10V-2L-8.4-10.4Z" fill={hue} /><path d="M-5.6-13.8L5.6-8.2M-5.6-11L2-7.2" stroke="#fbf6ea" strokeWidth="1.5" /></g>
    </g>
  );
}

/** Zuilenportiek met fronton vóór de deur. */
export function Portico({ k, u, row, z = 0, h = 30, w = 0.9, d = 0.3, hex = "#efe6d2", roof = "#5e9c86", n = 4 }: { k: Kit; u: number; row: number; z?: number; h?: number; w?: number; d?: number; hex?: string; roof?: string; n?: number }) {
  const c = u - w / 2, f = row + d;
  const col = (cc: number, rr: number) => <Drum key={`${cc}${rr}`} k={k} c={cc} r={rr} rx={0.05} z={z + 3} h={h - 3} hex={hex} top={null} />;
  return (
    <g>
      <Block k={k} c={c - 0.05} r={row} w={w + 0.1} d={d + 0.07} z={z} h={3} wall="#d9cdb8" win={null} cornice={null} plinth={false} />
      {Array.from({ length: n }, (_, i) => col(c + 0.06 + ((w - 0.12) * i) / (n - 1), f - 0.05))}
      <Block k={k} c={c} r={row} w={w} d={d} z={z + h} h={5} wall={hex} win={null} cornice={null} plinth={false} />
      <Roof k={k} c={c} r={row} w={w} d={d} z={z + h + 5} h={13} ic={w / 2 + 0.05} ir={0} over={0.05} hex={roof} end={hex} lines={3} />
    </g>
  );
}
