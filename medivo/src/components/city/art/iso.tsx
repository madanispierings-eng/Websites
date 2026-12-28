import { project } from "@/lib/city/map";

/** Isometrische bouwstenen. Licht komt van linksboven: top licht, linkervlak midden, rechtervlak donker. */
export type P3 = [col: number, row: number, height: number];

export const pt = ([c, r, h]: P3) => { const p = project(c, r, h); return `${+p.x.toFixed(1)},${+p.y.toFixed(1)}`; };
export const pts = (...ps: P3[]) => ps.map(pt).join(" ");

export interface Shades { top: string; left: string; right: string }

export function Poly({ p, fill, opacity, className }: { p: P3[]; fill: string; opacity?: number; className?: string }) {
  return <polygon points={pts(...p)} fill={fill} fillOpacity={opacity} className={className} />;
}

/** Blok met noordhoek (c, r), breedte w langs de kolommen, diepte d langs de rijen, van hoogte z tot z + h. */
export function Box({ c, r, w, d, z = 0, h, shades }: { c: number; r: number; w: number; d: number; z?: number; h: number; shades: Shades }) {
  const t = z + h;
  return (
    <g>
      <Poly p={[[c, r + d, z], [c + w, r + d, z], [c + w, r + d, t], [c, r + d, t]]} fill={shades.left} />
      <Poly p={[[c + w, r + d, z], [c + w, r, z], [c + w, r, t], [c + w, r + d, t]]} fill={shades.right} />
      <Poly p={[[c, r, t], [c + w, r, t], [c + w, r + d, t], [c, r + d, t]]} fill={shades.top} />
    </g>
  );
}

/** Zadeldak op een blok; nok langs de kolommen ("c") of rijen ("r"). */
export function Gable({ c, r, w, d, z, h, shades, along = "c", over = 0.08 }: { c: number; r: number; w: number; d: number; z: number; h: number; shades: Shades; along?: "c" | "r"; over?: number }) {
  const a = c - over, b = c + w + over, e = r - over, f = r + d + over;
  const t = z + h;
  if (along === "c") {
    const m = (e + f) / 2;
    return (
      <g>
        <Poly p={[[a, e, z], [b, e, z], [b, m, t], [a, m, t]]} fill={shades.top} />
        <Poly p={[[a, f, z], [b, f, z], [b, m, t], [a, m, t]]} fill={shades.left} />
        <Poly p={[[b, e, z], [b, f, z], [b, m, t]]} fill={shades.right} />
      </g>
    );
  }
  const m = (a + b) / 2;
  return (
    <g>
      <Poly p={[[a, e, z], [a, f, z], [m, f, t], [m, e, t]]} fill={shades.top} />
      <Poly p={[[b, e, z], [b, f, z], [m, f, t], [m, e, t]]} fill={shades.right} />
      <Poly p={[[a, f, z], [b, f, z], [m, f, t]]} fill={shades.left} />
    </g>
  );
}

/** Verticale cilinder; rx in tegels. */
export function Cylinder({ c, r, rx, z = 0, h, shades }: { c: number; r: number; rx: number; z?: number; h: number; shades: Shades }) {
  const base = project(c, r, z), top = project(c, r, z + h);
  const x = rx * 45.25, y = rx * 22.6;
  return (
    <g>
      <path d={`M${base.x - x},${base.y} A${x},${y} 0 0 0 ${base.x},${base.y + y} L${top.x},${top.y + y} L${top.x - x},${top.y} Z`} fill={shades.left} />
      <path d={`M${base.x},${base.y + y} A${x},${y} 0 0 0 ${base.x + x},${base.y} L${top.x + x},${top.y} L${top.x},${top.y + y} Z`} fill={shades.right} />
      <ellipse cx={top.x} cy={top.y} rx={x} ry={y} fill={shades.top} />
    </g>
  );
}

/** Raam- of deurvlak op het linkervlak (rij = vast) of rechtervlak (kolom = vast). u0..u1 loopt langs de gevel. */
export function OnLeft({ row, u0, u1, z0, z1, fill, className }: { row: number; u0: number; u1: number; z0: number; z1: number; fill: string; className?: string }) {
  return <Poly className={className} fill={fill} p={[[u0, row, z0], [u1, row, z0], [u1, row, z1], [u0, row, z1]]} />;
}
export function OnRight({ col, u0, u1, z0, z1, fill, className }: { col: number; u0: number; u1: number; z0: number; z1: number; fill: string; className?: string }) {
  return <Poly className={className} fill={fill} p={[[col, u0, z0], [col, u1, z0], [col, u1, z1], [col, u0, z1]]} />;
}
/** Slagschaduw op de grond, naar rechts-onder. */
export function GroundShadow({ c, r, w, d, h }: { c: number; r: number; w: number; d: number; h: number }) {
  const s = Math.min(1.2, h / 70);
  return <Poly opacity={0.14} fill="#12263a" p={[[c + w, r, 0], [c + w + s, r + s * 0.15, 0], [c + w + s, r + d + s * 0.15, 0], [c + w, r + d, 0]]} />;
}
