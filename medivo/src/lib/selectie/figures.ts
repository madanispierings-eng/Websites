import { Rng, mix } from "./rng";
import type { Figure, Level, Mark, SelQuestion } from "./types";

type P = [number, number];
type Poly = P[];

const r1 = (n: number) => Math.round(n * 10) / 10;
const line = (ps: P[], close = false) => `M${ps.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}${close ? "Z" : ""}`;
const rot = ([x, y]: P, a: number): P => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const move = (ps: P[], dx: number, dy: number): P[] => ps.map(([x, y]) => [x + dx, y + dy]);
const deg = Math.PI / 180;
const regular = (n: number, r: number, a = 0): Poly => Array.from({ length: n }, (_, i) => [r * Math.cos(a + (i * 2 * Math.PI) / n), r * Math.sin(a + (i * 2 * Math.PI) / n)]);
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const area = (p: Poly) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
const perimeter = (p: Poly) => p.reduce((s, a, i) => s + dist(a, p[(i + 1) % p.length]), 0);
const dot = (x: number, y: number, r: number, fill = true): Mark => ({ d: `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, fill });
const S = 100;
const fig = (marks: Mark[], w = S, h = S): Figure => ({ w, h, marks });

/** Angles that differ clearly from each other, so no two options are the same picture. */
function angles(rng: Rng, n: number, gap: number, min = 0) {
  for (;;) {
    const out: number[] = [];
    for (let t = 0; out.length < n && t < 200; t++) {
      const a = rng.int(min, 360 - min);
      if (out.every((b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) >= gap; })) out.push(a);
    }
    if (out.length === n) return out.map((a) => a * deg);
  }
}

/* ---------- Componenten ---------- */

const outlines: { name: string; make: () => Poly }[] = [
  { name: "vierkant", make: () => regular(4, 38, 45 * deg) },
  { name: "vijfhoek", make: () => regular(5, 37) },
  { name: "zeshoek", make: () => regular(6, 36) },
  { name: "achthoek", make: () => regular(8, 36, 22.5 * deg) },
  { name: "rechthoek", make: () => [[-36, -23], [36, -23], [36, 23], [-36, 23]] },
  { name: "trapezium", make: () => [[-20, -24], [20, -24], [36, 24], [-36, 24]] },
];

type Cut = { from: number; to: number; tf: number; tt: number };

/** Cuts a convex shape along a straight line between two points on its edge (t = 0 is the corner itself). */
function split(p: Poly, c: Cut): [Poly, Poly] | null {
  const n = p.length, i = c.from % n, j = c.to % n;
  if (i === j) return null;
  const at = (k: number, t: number): P => [p[k][0] + (p[(k + 1) % n][0] - p[k][0]) * t, p[k][1] + (p[(k + 1) % n][1] - p[k][1]) * t];
  const a = at(i, c.tf), b = at(j, c.tt);
  const walk = (s: number, e: number, start: P, end: P) => {
    const out: P[] = [start];
    for (let k = (s + 1) % n; ; k = (k + 1) % n) { out.push(p[k]); if (k === e) break; }
    out.push(end);
    return out.filter((q, x) => dist(q, out[(x + 1) % out.length]) > 0.5);
  };
  const one = walk(i, j, a, b), two = walk(j, i, b, a);
  return one.length < 3 || two.length < 3 ? null : [one, two];
}

function cutUp(outer: Poly, cuts: Cut[]): Poly[] | null {
  let pieces: Poly[] = [outer];
  for (const c of cuts) {
    pieces = [...pieces].sort((a, b) => area(b) - area(a));
    const s = split(pieces[0], c);
    if (!s) return null;
    pieces = [...s, ...pieces.slice(1)];
  }
  const total = area(outer);
  // Slivers are impossible to judge by eye.
  const ok = pieces.every((q) => area(q) > total * 0.09 && area(q) / perimeter(q) ** 2 > 0.026 && q.every((v, i) => dist(v, q[(i + 1) % q.length]) > 6));
  return ok ? pieces : null;
}

/** A polygon inside a polygon, with the ring around it cut in two or three. */
function ring(outer: Poly, inner: Poly, starts: number[]): Poly[] | null {
  const n = outer.length, m = inner.length;
  const link = starts.map((i) => ({ i, o: outer.map((q, k) => [dist(q, inner[i]), k] as const).sort((a, b) => a[0] - b[0])[0][1] })).sort((a, b) => a.i - b.i);
  if (new Set(link.map((l) => l.o)).size < link.length) return null;
  const pieces: Poly[] = [inner];
  let turned = 0;
  link.forEach((l, k) => {
    const e = link[(k + 1) % link.length];
    const out: P[] = [];
    const steps = (e.o - l.o + n) % n;
    turned += steps;
    for (let s = 0; s <= steps; s++) out.push(outer[(l.o + s) % n]);
    for (let s = (e.i - l.i + m) % m; s >= 0; s--) out.push(inner[(l.i + s) % m]);
    pieces.push(out);
  });
  // Corners must follow the same order around, or the pieces would overlap.
  if (turned !== n) return null;
  const total = area(outer);
  if (Math.abs(pieces.reduce((s, q) => s + area(q), 0) - total) > 1) return null;
  return pieces.every((q) => area(q) > total * 0.08) ? pieces : null;
}

/** How different two sets of pieces are: 0 = the same set (also when mirrored), larger = easier to see. */
export function pieceGap(a: Poly[], b: Poly[]) {
  if (a.length !== b.length) return 1;
  const total = a.reduce((s, q) => s + area(q), 0);
  const key = (ps: Poly[]) => ps.map((q) => [area(q) / total, perimeter(q) / Math.sqrt(total) / 6]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const ka = key(a), kb = key(b);
  return Math.max(...ka.map((x, i) => Math.max(Math.abs(x[0] - kb[i][0]), Math.abs(x[1] - kb[i][1]))));
}

function pack(rng: Rng, pieces: Poly[]): Figure {
  const turned = pieces.map((q) => {
    const a = rng.float(0, 2 * Math.PI);
    const t = q.map((v) => rot(v, a));
    const x0 = Math.min(...t.map((v) => v[0])), y0 = Math.min(...t.map((v) => v[1]));
    const m = move(t, -x0, -y0);
    return { m, w: Math.max(...m.map((v) => v[0])), h: Math.max(...m.map((v) => v[1])) };
  }).sort((a, b) => b.w * b.h - a.w * a.h);
  for (let size = 112; ; size += 6) {
    for (let t = 0; t < 60; t++) {
      const placed: { x: number; y: number; w: number; h: number; m: Poly }[] = [];
      for (const p of turned) {
        for (let k = 0; k < 40; k++) {
          const x = rng.float(5, size - 5 - p.w), y = rng.float(5, size - 5 - p.h);
          if (x < 5 || y < 5) break;
          if (placed.every((q) => x > q.x + q.w + 4 || q.x > x + p.w + 4 || y > q.y + q.h + 4 || q.y > y + p.h + 4)) { placed.push({ x, y, ...p }); break; }
        }
      }
      if (placed.length === turned.length) return fig(rng.shuffle(placed).map((p) => ({ d: line(move(p.m, p.x, p.y), true) })), size, size);
    }
  }
}

export function components(rng: Rng, level: Level, opts?: { cuts: number; gap: number; ring: number }): SelQuestion & { check: { target: Poly[]; options: Poly[][] } } {
  const minGap = opts ? opts.gap : level === 1 ? 0.1 : level === 2 ? 0.07 : 0.05;
  for (let tries = 0; ; tries++) {
    const variants: Poly[][] = [];
    const ringed = opts ? rng.bool(opts.ring) : level > 1 && rng.bool(0.45);
    if (ringed) {
      const n = rng.pick([5, 6, 7, 8]);
      const outer = regular(n, 37);
      const draw = () => {
        const m = rng.pick([3, 4, 5]);
        const inner = move(regular(m, rng.pick([17, 21, 24]), rng.pick([0, 15, 30, 45]) * deg), rng.int(-5, 5), rng.int(-5, 5));
        return ring(outer, inner, rng.sample([...Array(m).keys()], (opts ? opts.cuts === 3 : level === 3) ? 3 : 2));
      };
      for (let k = 0; k < 160 && variants.length < 14; k++) { const v = draw(); if (v) variants.push(v); }
    } else {
      const outer = rng.pick(outlines).make();
      const nCuts = opts ? opts.cuts : level === 1 ? 1 : level === 2 ? 2 : 3;
      const t = () => rng.pick([0, 0, 0.25, 0.33, 0.5, 0.5, 0.67, 0.75]);
      const cut = (): Cut => ({ from: rng.int(0, 7), to: rng.int(0, 7), tf: t(), tt: t() });
      for (let k = 0; k < 300 && variants.length < 14; k++) { const v = cutUp(outer, Array.from({ length: nCuts }, cut)); if (v) variants.push(v); }
    }
    const target = variants[0];
    if (!target) continue;
    // Close enough to be tempting, different enough to be wrong beyond doubt.
    const wrong = variants.slice(1).map((v) => ({ v, g: pieceGap(target, v) })).filter((x) => x.g >= minGap).sort((a, b) => a.g - b.g).slice(0, 4).map((x) => x.v);
    if (wrong.length < 4) continue;
    const { options, answer } = mix(rng, [target, target], wrong);
    const as = angles(rng, 6, 28);
    // Two quarter turns of a square look alike: keep the two right figures visibly different.
    return {
      part: "componenten", level,
      figure: pack(rng, target),
      options: options.map((ps, i) => ({ fig: fig(ps.map((q) => ({ d: line(move(q.map((v) => rot(v, as[i])), 50, 50), true) }))) })),
      answer,
      explain: `In figuur ${answer.map((a) => "abcdef"[a]).join(" en ")} zitten precies dezelfde ${target.length} stukken als in het voorbeeld. Bij de andere figuren heeft minstens één stuk een andere vorm of grootte.`,
      check: { target, options },
    };
  }
}

/* ---------- Spiegelbeelden ---------- */

type Stroke = { ps: P[]; close?: boolean };

function samplePoints(strokes: Stroke[]): P[] {
  const out: P[] = [];
  for (const s of strokes) {
    const ps = s.close ? [...s.ps, s.ps[0]] : s.ps;
    for (let i = 0; i + 1 < ps.length; i++) {
      const n = Math.max(1, Math.round(dist(ps[i], ps[i + 1]) / 4));
      for (let k = 0; k <= n; k++) out.push([ps[i][0] + ((ps[i + 1][0] - ps[i][0]) * k) / n, ps[i][1] + ((ps[i + 1][1] - ps[i][1]) * k) / n]);
    }
  }
  return out;
}

/** How far a figure is from being its own mirror image, over every rotation. 0 = symmetric. */
export function chirality(strokes: Stroke[]) {
  const a = samplePoints(strokes);
  const m = a.map(([x, y]): P => [-x, y]);
  // Largest distance from any point to the other figure; stops as soon as it cannot beat the best angle.
  const worst = (from: P[], to: P[], limit: number) => {
    let far = 0;
    for (const p of from) {
      let near = Infinity;
      for (const q of to) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < near) { near = d; if (near <= far) break; } }
      if (near > far) { far = near; if (far >= limit) return far; }
    }
    return far;
  };
  let best = Infinity;
  for (let t = 0; t < 360; t += 6) {
    const r = m.map((p) => rot(p, t * deg));
    const one = worst(r, a, best);
    if (one >= best) continue;
    best = Math.min(best, Math.max(one, worst(a, r, best)));
  }
  best = Math.sqrt(best);
  return best;
}

function centre(strokes: Stroke[], r: number): Stroke[] {
  const all = strokes.flatMap((s) => s.ps);
  const cx = (Math.min(...all.map((p) => p[0])) + Math.max(...all.map((p) => p[0]))) / 2;
  const cy = (Math.min(...all.map((p) => p[1])) + Math.max(...all.map((p) => p[1]))) / 2;
  const far = Math.max(...all.map((p) => dist(p, [cx, cy])));
  return strokes.map((s) => ({ ...s, ps: s.ps.map(([x, y]): P => [((x - cx) * r) / far, ((y - cy) * r) / far]) }));
}

function chiralFigure(rng: Rng, level: Level, kinds: number[] = [0, 1, 2]): Stroke[] {
  const crosses = (a: P, b: P, c: P, d: P) => {
    const o = (p: P, q: P, r: P) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
  };
  for (;;) {
    let s: Stroke[];
    const kind = rng.pick(kinds);
    if (kind === 0) {
      // A folded line on a grid.
      const n = level === 1 ? 3 : level === 2 ? 4 : 5;
      const ps: P[] = [[0, 0]];
      let dir = 0;
      for (let i = 0; i < n; i++) {
        if (i) dir += rng.pick([-1, 1]) * (level === 3 ? rng.pick([1, 2]) : 1) * (level === 1 ? 90 : rng.pick([45, 90]));
        const l = rng.pick([1, 1.5, 2, 2.5]) * 12, p = ps[ps.length - 1];
        ps.push([p[0] + l * Math.cos(dir * deg), p[1] + l * Math.sin(dir * deg)]);
      }
      let bad = false;
      for (let i = 0; i + 1 < ps.length; i++) for (let j = i + 2; j + 1 < ps.length; j++) if (crosses(ps[i], ps[i + 1], ps[j], ps[j + 1])) bad = true;
      if (ps.some((p, i) => ps.some((q, j) => j > i + 1 && dist(p, q) < 9)) || bad) continue;
      s = [{ ps }];
    } else if (kind === 1) {
      // Shapes on a base line.
      const shape = (x: number, side: number, k: number): Stroke => {
        const h = rng.pick([10, 14, 18]) * side;
        if (k === 0) return { ps: [[x - 9, 0], [x + rng.pick([-6, 0, 6]), h], [x + 9, 0]] };
        if (k === 1) return { ps: [[x - 6, 0], [x - 6, h], [x + 6, h], [x + 6, 0]] };
        return { ps: [[x, 0], [x + 5, h], [x + 14, h]] };
      };
      const ks = rng.shuffle([0, 1, 2]);
      s = [{ ps: [[-38, 0], [38, 0]] }, shape(-24, 1, ks[0]), shape(rng.pick([4, 18, 26]), level === 1 ? 1 : rng.pick([1, -1]), ks[1])];
      if (level === 3) s.push(shape(-4, -1, ks[2]));
    } else {
      // A closed shape with a pointer and a small mark inside.
      const body = regular(rng.pick([4, 5, 6, 24]), 20).map(([x, y]): P => [x * 0.75, y]);
      s = [{ ps: body, close: true }, { ps: [[14, -8], [36, rng.pick([-14, 0, 4])], [14, 2]] }];
      if (level > 1) s.push({ ps: regular(12, 3.2).map(([x, y]): P => [x + 5, y - 12]), close: true });
      s.push({ ps: level === 3 ? [[-8, 8], [0, 12], [2, 5]] : [[-8, 9], [3, 9]] });
    }
    const c = centre(s, 40);
    if (chirality(c) >= (level === 1 ? 13 : level === 2 ? 10 : 8)) return c;
  }
}

export const drawStrokes = (s: Stroke[], a: number, flip: boolean): Figure =>
  fig(s.map((x) => ({ d: line(move(x.ps.map(([u, v]) => rot([flip ? -u : u, v], a)), 50, 50), x.close) })));

/** Kinds: 0 a folded line, 1 shapes on a line, 2 a closed shape with a pointer. */
export function mirrors(rng: Rng, level: Level, kinds?: number[]): SelQuestion {
  const shape = chiralFigure(rng, level, kinds);
  const { options, answer } = mix(rng, [true, true], [false, false, false, false]);
  const as = angles(rng, 6, 30, 20);
  return {
    part: "spiegelbeelden", level,
    figure: drawStrokes(shape, 0, false),
    options: options.map((flip, i) => ({ fig: drawStrokes(shape, as[i], flip) })),
    answer,
    explain: `Figuur ${answer.map((a) => "abcdef"[a]).join(" en ")} zijn omgeklapt en gedraaid. De andere vier krijg je door het voorbeeld alleen te draaien.`,
  };
}

/* ---------- Exclusie ---------- */

type Five = { figs: Figure[]; odd: number; explain: string };

const shapeAt = (n: number, x: number, y: number, r: number, a = -90, fill = false): Mark =>
  n === 0 ? dot(x, y, r * 0.9, fill) : { d: line(move(regular(n, r, a * deg), x, y), true), fill };

/** Random spots that keep their distance, inside the frame. */
function spots(rng: Rng, n: number, gap: number, lo = 14, hi = 86): P[] {
  for (;;) {
    const out: P[] = [];
    for (let t = 0; out.length < n && t < 400; t++) {
      const p: P = [rng.int(lo, hi), rng.int(lo, hi)];
      if (out.every((q) => dist(p, q) >= gap)) out.push(p);
    }
    if (out.length === n) return out;
  }
}

/** Builds five figures, four following the rule and one breaking it. */
function five(rng: Rng, make: (ok: boolean, i: number) => Figure, explain: string): Five {
  const odd = rng.int(0, 4);
  return { figs: [0, 1, 2, 3, 4].map((i) => make(i !== odd, i)), odd, explain };
}

type FigRule = (rng: Rng) => Five;
export const exclusionRules: Record<Level, FigRule[]> = {
  1: [
    (rng) => {
      const n = rng.int(3, 6), other = n + rng.pick([-1, 1]);
      return five(rng, (ok) => fig(spots(rng, ok ? n : other, 20).map(([x, y]) => dot(x, y, 6))), `In vier figuren staan ${n} stippen, in deze ${other}.`);
    },
    (rng) => {
      const inner = rng.shuffle([0, 3, 4, 5, 6]);
      return five(rng, (ok, i) => {
        const big = inner[i], small = ok ? big : inner[(i + 1) % 5];
        const a = rng.int(0, 71);
        return fig([shapeAt(big, 50, 50, 38, a), shapeAt(small, 50, 50, rng.int(11, 16), a)]);
      }, "In vier figuren hebben de grote en de kleine vorm dezelfde vorm, hier niet.");
    },
    (rng) => {
      const big = rng.shuffle([0, 3, 4, 5, 6]);
      return five(rng, (ok, i) => {
        const [x, y] = ok ? [rng.int(44, 56), rng.int(46, 58)] : [82, 22];
        return fig([shapeAt(big[i], ok ? 50 : 42, ok ? 50 : 58, ok ? 36 : 32, rng.int(0, 71)), dot(x, y, 7)]);
      }, "In vier figuren ligt de stip binnen de vorm, hier erbuiten.");
    },
    (rng) => {
      const turn = rng.int(0, 71), start = rng.shuffle([0, 72, 144, 216, 288]).map((x) => x + turn);
      const a = rng.int(40, 95), b = a + rng.int(48, 70);
      return five(rng, (ok, i) => {
        const arms = [0, ok ? a : b].map((t): P => rot([38, 0], (start[i] + t) * deg));
        return fig(arms.map((v) => ({ d: line([[50, 50], [50 + v[0], 50 + v[1]]]) })));
      }, "In vier figuren maken de lijnen dezelfde hoek, hier is de hoek groter.");
    },
  ],
  2: [
    (rng) => {
      // The two shapes always lie diagonally opposite each other, except once.
      const cells: P[] = [[32, 32], [68, 32], [68, 68], [32, 68]];
      const starts = rng.shuffle([0, 1, 2, 3]);
      let used = 0;
      const gridMarks: Mark[] = [{ d: "M14 14H86V86H14Z" }, { d: "M50 14V86M14 50H86" }];
      const step = rng.pick([1, 3]), [one, two] = rng.sample([0, 3, 4, 5, 6], 2), [f1, f2] = rng.pick([[true, true], [true, false], [false, true], [false, false]]);
      return five(rng, (ok) => {
        const at = ok ? starts[used++] : rng.int(0, 3);
        const s = cells[at], c = cells[(at + (ok ? 2 : step)) % 4];
        return fig([...gridMarks, shapeAt(one, s[0], s[1], 13, -90, f1), shapeAt(two, c[0], c[1], 13, -90, f2)]);
      }, "In vier figuren liggen de twee vormen schuin tegenover elkaar, hier naast elkaar.");
    },
    (rng) => {
      const total = rng.pick([6, 7]), whites = rng.sample([1, 2, 3, 4, 5], 5), other = total + rng.pick([-1, 1]);
      return five(rng, (ok, i) => {
        const n = ok ? total : other;
        return fig(spots(rng, n, 21).map(([x, y], k) => dot(x, y, 7, k >= whites[i])));
      }, `In vier figuren staan samen ${total} rondjes, hier ${other}. Hoeveel er zwart zijn, maakt niet uit.`);
    },
    (rng) => {
      const gap = rng.pick([2, 3]), n = gap === 3 ? 8 : rng.pick([6, 8]), wrongGap = gap - 1;
      const starts = rng.sample([...Array(n).keys()], 5), turn = rng.int(0, 359);
      return five(rng, (ok, i) => {
        const on = [starts[i], (starts[i] + (ok ? gap : wrongGap)) % n];
        const seg = (k: number): Mark => {
          const a = rot([38, 0], ((k * 360) / n + turn) * deg), b = rot([38, 0], (((k + 1) * 360) / n + turn) * deg);
          return { d: `M50 50L${r1(50 + a[0])} ${r1(50 + a[1])}A38 38 0 0 1 ${r1(50 + b[0])} ${r1(50 + b[1])}Z`, fill: on.includes(k) };
        };
        return fig([...Array(n).keys()].map(seg));
      }, `In vier figuren ${gap === 2 ? "zit er één leeg vak" : "zitten er twee lege vakken"} tussen de zwarte vakken aan de korte kant, hier niet.`);
    },
    (rng) => {
      const s = chiralFigure(rng, 1), as = angles(rng, 5, 35);
      return five(rng, (ok, i) => drawStrokes(s, as[i], !ok), "Vier figuren zijn gedraaide versies van elkaar. Deze is gespiegeld.");
    },
  ],
  3: [
    (rng) => {
      const sides = rng.shuffle([3, 4, 5, 6, 7]), delta = rng.pick([-1, 1]);
      return five(rng, (ok, i) => {
        const n = sides[i], k = ok ? n : n + delta;
        const inside = k === 1 ? [[50, 50] as P] : regular(k, 13, rng.int(0, 90) * deg).map((p): P => [p[0] + 50, p[1] + 50]);
        return fig([{ d: line(move(regular(n, 39, rng.int(0, 60) * deg), 50, 50), true) }, ...inside.map((p) => dot(p[0], p[1], 3.6))]);
      }, "In vier figuren is het aantal stippen gelijk aan het aantal hoeken, hier niet.");
    },
    (rng) => {
      const white = rng.shuffle([1, 2, 3, 4]), extra = rng.pick([1, 2]);
      const w5 = [...white, rng.int(1, 3)];
      return five(rng, (ok, i) => {
        const w = w5[i], b = w + (ok ? extra : extra === 1 ? 2 : 1);
        return fig(spots(rng, w + b, 18, 11, 89).map(([x, y], k) => dot(x, y, 6, k >= w)));
      }, `In vier figuren ${extra === 1 ? "is er één zwart rondje" : "zijn er twee zwarte rondjes"} meer dan er witte zijn, hier niet.`);
    },
    (rng) => {
      const want = rng.pick([1, 2, 3]), other = want === 1 ? 2 : want - 1;
      const draw = (k: number) => {
        for (;;) {
          const ls = Array.from({ length: 4 }, (): [P, P] => { const c: P = [rng.int(25, 75), rng.int(25, 75)], v = rot([rng.int(22, 34), 0], rng.float(0, Math.PI)); return [[c[0] - v[0], c[1] - v[1]], [c[0] + v[0], c[1] + v[1]]]; });
          if (ls.flat().some((p) => p.some((q) => q < 8 || q > 92))) continue;
          const xs: P[] = [];
          let near = false;
          for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
            const [a, b] = ls[i], [c, d] = ls[j];
            const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
            if (Math.abs(den) < 1200) { near = true; continue; }
            const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
            const u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
            const cut = (z: number, m: number) => z > m && z < 1 - m;
            if (cut(t, 0.12) && cut(u, 0.12)) xs.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
            // Lines that only just touch or miss would be a matter of opinion.
            else if (cut(t, -0.14) && cut(u, -0.14)) near = true;
          }
          if (near || xs.length !== k || xs.some((p, i) => xs.some((q, j) => j > i && dist(p, q) < 9))) continue;
          return fig(ls.map((l) => ({ d: line(l) })));
        }
      };
      return five(rng, (ok) => draw(ok ? want : other), `In vier figuren ${want === 1 ? "is er één snijpunt" : `zijn er ${want} snijpunten`} van lijnen, hier ${other === 1 ? "één" : other}.`);
    },
    (rng) => {
      // Two hands on a dial: the filled dot sits a fixed step clockwise from the open one.
      const n = 8, step = rng.pick([2, 3]), starts = rng.sample([...Array(n).keys()], 5), turn = rng.int(0, 44);
      const at = (k: number): P => { const p = rot([30, 0], ((k * 360) / n + turn) * deg); return [50 + p[0], 50 + p[1]]; };
      return five(rng, (ok, i) => {
        const o = at(starts[i]), f = at((starts[i] + (ok ? step : n - step)) % n);
        return fig([dot(50, 50, 42, false), dot(o[0], o[1], 7, false), dot(f[0], f[1], 7, true)]);
      }, "In vier figuren vind je de zwarte stip als je vanaf de open stip met de klok mee gaat. Hier moet je tegen de klok in.");
    },
    (rng) => {
      const s = chiralFigure(rng, 3), as = angles(rng, 5, 35);
      return five(rng, (ok, i) => drawStrokes(s, as[i], !ok), "Vier figuren zijn gedraaide versies van elkaar. Deze is gespiegeld.");
    },
  ],
};

const apart = (a: P, b: P, gap: number) => dist(a, b) >= gap;

/** More rules, only used in the steps. */
export const extraRules: Record<"overlap" | "middle" | "arrow" | "corners" | "total" | "between", FigRule> = {
  overlap: (rng) => {
    const a = rng.shuffle([0, 3, 4, 5, 6]), b = rng.shuffle([0, 3, 4, 5, 6]), at = angles(rng, 5, 30);
    return five(rng, (ok, i) => {
      const d = ok ? 13 : 25, v = rot([d, 0], at[i]);
      return fig([shapeAt(a[i], 50 - v[0], 50 - v[1], 20), shapeAt(b[i], 50 + v[0], 50 + v[1], 20)]);
    }, "In vier figuren overlappen de vormen elkaar, hier liggen ze los.");
  },
  middle: (rng) => {
    const n = rng.shuffle([0, 3, 4, 5, 6]), at = angles(rng, 5, 25);
    return five(rng, (ok, i) => {
      const sizes = ok ? [8, 15, 8] : rng.shuffle([15, 8, 8]).sort((x, y) => (rng.bool() ? x - y : y - x));
      return fig(sizes.map((r, k) => { const v = rot([(k - 1) * 30, 0], at[i]); return shapeAt(n[i], 50 + v[0], 50 + v[1], r); }));
    }, "In vier figuren staat de grootste vorm in het midden, hier aan het uiteinde.");
  },
  arrow: (rng) => {
    const at = angles(rng, 5, 40);
    return five(rng, (ok, i) => {
      const p = (x: number, y: number): P => { const v = rot([x, y], at[i]); return [50 + v[0], 50 + v[1]]; };
      const s = ok ? 1 : -1, spot = p(34, 0);
      return fig([{ d: line([p(-28, 0), p(18, 0)]) }, { d: line(s === 1 ? [p(8, -9), p(18, 0), p(8, 9)] : [p(-18, -9), p(-28, 0), p(-18, 9)]) }, dot(spot[0], spot[1], 6)]);
    }, "In vier figuren wijst de pijl naar de stip, hier van de stip af.");
  },
  corners: (rng) => {
    const low = rng.shuffle([3, 4, 5, 6, rng.pick([3, 4, 5, 6])]);
    return five(rng, (ok, i) => {
      const n = low[i], black = ok ? n : n + 1, white = ok ? n + 1 : n, side = rng.bool() ? 1 : -1;
      return fig([shapeAt(black, 50 - 23 * side, 50, 19, rng.int(0, 60), true), shapeAt(white, 50 + 23 * side, 50, 19, rng.int(0, 60))]);
    }, "In vier figuren heeft de zwarte vorm één hoek minder dan de witte, hier één hoek meer.");
  },
  total: (rng) => {
    const sum = rng.pick([9, 10]), firsts = rng.shuffle(sum === 9 ? [3, 4, 5, 6] : [3, 4, 6, 7]);
    firsts.push(4);
    const off = rng.pick([-1, 1]);
    return five(rng, (ok, i) => {
      const a = firsts[i], b = sum - a + (ok ? 0 : off), side = rng.bool() ? 1 : -1;
      return fig([shapeAt(a, 50 - 23 * side, 50, 20, rng.int(0, 60), true), shapeAt(b, 50 + 23 * side, 50, 20, rng.int(0, 60))]);
    }, `In vier figuren hebben de twee vormen samen ${sum} hoeken, hier ${sum + off}.`);
  },
  between: (rng) => five(rng, (ok) => {
    for (;;) {
      const a: P = [rng.int(14, 86), rng.int(14, 86)], b: P = [rng.int(14, 86), rng.int(14, 86)];
      if (!apart(a, b, 48)) continue;
      const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v = rot([ok ? 0 : 26, 0], Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2);
      const c: P = [mid[0] + v[0], mid[1] + v[1]];
      if (c.some((z) => z < 12 || z > 88)) continue;
      return fig([dot(a[0], a[1], 7, false), dot(b[0], b[1], 7, false), dot(c[0], c[1], 6)]);
    }
  }, "In vier figuren ligt de zwarte stip precies tussen de twee open stippen, hier ernaast."),
};

export function exclusion(rng: Rng, level: Level, only?: FigRule[]): SelQuestion {
  const f = rng.pick(only ?? exclusionRules[level])(rng);
  return { part: "exclusie", level, options: f.figs.map((x) => ({ fig: x })), answer: [f.odd], explain: `Figuur ${"abcde"[f.odd]} hoort er niet bij. ${f.explain}` };
}
