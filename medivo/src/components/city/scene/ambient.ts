import { layoutOf, project, type Camera, type Tile } from "@/lib/city/map";
import { bridgesOf, deckDepth, deckHeight, entrance, hash, type Pt } from "./geometry";

/** Water en alles wat door de stad beweegt. Werkt rechtstreeks op canvas en DOM, nooit via React. */

export function drawWater(ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, cam: Camera, mid: { x: number; y: number }, t: number) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#5fa9b5";
  ctx.fillRect(0, 0, w, h);
  const lod = cam.zoom < 0.3 ? 4 : cam.zoom < 0.6 ? 2 : 1, sx = 118 * lod, sy = 46 * lod;
  const x0 = cam.x - mid.x / cam.zoom, y0 = cam.y - mid.y / cam.zoom;
  const i0 = Math.floor(x0 / sx) - 1, i1 = Math.ceil((x0 + w / cam.zoom) / sx) + 1, j0 = Math.floor(y0 / sy) - 1, j1 = Math.ceil((y0 + h / cam.zoom) / sy) + 1;
  ctx.setTransform(dpr * cam.zoom, 0, 0, dpr * cam.zoom, dpr * (mid.x - cam.x * cam.zoom), dpr * (mid.y - cam.y * cam.zoom));
  ctx.lineCap = "round";
  // Vier helderheidsgroepen, zodat er maar een handvol streken per beeldje nodig is.
  const paths = Array.from({ length: 4 }, () => new Path2D());
  const deep = new Path2D();
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const a = hash(i, j, lod), b = hash(j, i, lod + 9);
    const x = (i + a) * sx, y = (j + b) * sy, wave = Math.sin(t * (0.5 + a * 0.5) + b * 6.28);
    const len = (12 + a * 20) * lod * (0.72 + 0.28 * wave), slide = wave * 5 * lod;
    if (a > 0.8 && lod < 4) { deep.ellipse(x, y, 46 * lod, 13 * lod, 0, 0, 6.283); deep.closePath(); }
    const p = paths[Math.min(3, Math.floor((wave + 1) * 2))], u = x + slide;
    p.moveTo(u - len / 2, y); p.quadraticCurveTo(u - len / 4, y - 3.2 * lod, u, y); p.quadraticCurveTo(u + len / 4, y + 3.2 * lod, u + len / 2, y);
    if (b > 0.55) { p.moveTo(u + len * 0.2, y + 7 * lod); p.lineTo(u + len * 0.62, y + 7 * lod); }
  }
  ctx.fillStyle = "rgba(75,149,163,.3)";
  ctx.fill(deep);
  ctx.lineWidth = 1.9 * lod;
  paths.forEach((p, i) => { ctx.strokeStyle = `rgba(222,243,241,${0.12 + i * 0.13})`; ctx.stroke(p); });
}

/** Zoveel ms werk per stap mag de omgeving kosten; daarboven beweegt alleen het water nog. */
const TOO_MUCH = 40;
/** Hoe vaak de omgeving mag bewegen. Een stap herordent een grote tekening, dus de rust groeit mee met de gemeten kosten (ongeveer een kwart van de rekentijd). */
export const tempo = (cost: number) => ({ pace: Math.min(120, Math.max(32, cost * 4)), traffic: cost <= TOO_MUCH, details: cost <= 10 });
/** Zonder bediening komt de stad na een tijdje tot rust; een zware stad eerder. */
export const restAfter = (details: boolean) => (details ? 60_000 : 10_000);

interface Pose { c: number; r: number; z?: number; depth?: number; /** Spiegeling en helling, zodat een fiets in het vlak van de straat staat. */ face?: Pt; opacity?: number }
interface Actor { key: string; district: string; el: SVGGElement; pose: (t: number, dt: number) => Pose; depth: number; until?: number }

/** Loper of fietser: volgt straten, houdt rechts en keert om bij een doodlopend eind. */
function wanderer(districtId: string, seed: number, speed: number, side: number, ground: string, tilt: number): Actor["pose"] {
  const { grid, museum } = layoutOf(districtId);
  const open = (c: number, r: number) => {
    const k = grid[r]?.[c];
    if (!k || !ground.includes(k)) return false;
    // Trambaan, halte en tuin op het startplein blijven vrij.
    return !(museum && (r === 20 || (r === 19 && c >= 11 && c <= 14) || (r >= 12 && r <= 14 && c >= 15)));
  };
  const all: Pt[] = [];
  grid.forEach((line, r) => [...line].forEach((_, c) => { if (open(c, r) && (open(c + 1, r) || open(c, r + 1))) all.push([c, r]); }));
  let n = 0;
  const roll = () => hash(seed, ++n);
  let at = all[Math.floor(roll() * all.length)], dir: Pt = open(at[0] + 1, at[1]) ? [1, 0] : [0, 1];
  const normal = (d: Pt): Pt => [-d[1] * side, d[0] * side];
  const spot = (a: Pt, b: Pt): Pt => {
    const p = normal(a), q = normal(b), same = a[0] === b[0] && a[1] === b[1];
    return [at[0] + 0.5 + p[0] + (same ? 0 : q[0]), at[1] + 0.5 + p[1] + (same ? 0 : q[1])];
  };
  let from = spot(dir, dir), to = from, heading = dir;
  const queue: { p: Pt; d: Pt }[] = [];
  const plan = () => {
    const ahead = ([[1, 0], [0, 1], [-1, 0], [0, -1]] as Pt[]).filter((d) => open(at[0] + d[0], at[1] + d[1]) && !(d[0] === -dir[0] && d[1] === -dir[1]));
    const straight = ahead.find((d) => d[0] === dir[0] && d[1] === dir[1]);
    const next = straight && roll() > 0.3 ? straight : ahead.length ? ahead[Math.floor(roll() * ahead.length)] : ([-dir[0], -dir[1]] as Pt);
    if (next[0] === -dir[0] && next[1] === -dir[1]) {
      const a = normal(dir), b = normal(next);
      queue.push({ p: [at[0] + 0.5 + a[0], at[1] + 0.5 + a[1]], d: dir }, { p: [at[0] + 0.5 + b[0], at[1] + 0.5 + b[1]], d: [-b[0] || 0, -b[1] || 0] });
    } else queue.push({ p: spot(dir, next), d: dir });
    dir = next;
    at = [at[0] + next[0], at[1] + next[1]];
  };
  let walked = 0;
  return (_, dt) => {
    walked += dt * speed;
    let len = Math.max(0.001, Math.hypot(to[0] - from[0], to[1] - from[1]));
    while (walked >= len) {
      walked -= len;
      from = to;
      if (!queue.length) plan();
      const q = queue.shift()!;
      to = q.p; heading = q.d;
      len = Math.max(0.001, Math.hypot(to[0] - from[0], to[1] - from[1]));
    }
    const k = walked / len, c = from[0] + (to[0] - from[0]) * k, r = from[1] + (to[1] - from[1]) * k;
    const right = heading[0] > 0 || heading[1] < 0;
    return { c, r, z: deckHeight(districtId, c, r), face: [right ? 1 : -1, heading[0] + heading[1] > 0 ? tilt : -tilt] };
  };
}

/** Heen en weer langs haltes, met rust op elke halte. */
function shuttle(stops: number[], rest: number[], speed: number) {
  const legs: { from: number; to: number; start: number; move: number }[] = [];
  let t = 0;
  const order = [...stops.keys(), ...[...stops.keys()].slice(1, -1).reverse()];
  order.forEach((i, k) => {
    const j = order[(k + 1) % order.length], move = Math.abs(stops[j] - stops[i]) / speed;
    legs.push({ from: stops[i], to: stops[j], start: t + rest[i], move });
    t += rest[i] + move;
  });
  return (time: number) => {
    const now = time % t, leg = [...legs].reverse().find((l) => now >= l.start - 0.0001) ?? legs[0];
    const k = Math.min(1, Math.max(0, (now - leg.start) / leg.move)), s = k * k * (3 - 2 * k);
    return leg.from + (leg.to - leg.from) * s;
  };
}

/** Vaarroute per wijk: door het midden van de gracht, heen en weer. */
function boatPose(districtId: string, phase: number): { along: "c" | "r"; pose: Actor["pose"] } {
  const [b] = bridgesOf(districtId), along = b.along === "c" ? "r" : "c";
  const lane = (along === "c" ? b.r : b.c) + b.len / 2 - 0.25, run = shuttle([1.4, layoutOf(districtId).museum ? 22.6 : 20.6], [3, 4], 0.75);
  return {
    along,
    pose: (t) => {
      const s = run(t + phase), c = along === "c" ? s : lane, r = along === "c" ? lane : s;
      const under = bridgesOf(districtId).find((x) => Math.abs(s - (along === "c" ? x.c : x.r) - 0.5) < 2.2);
      return { c, r, depth: under ? deckDepth(under) - 0.1 : c + r };
    },
  };
}

export class Ambience {
  private actors: Actor[] = [];
  private time = 40;
  constructor(private root: HTMLElement) {}

  private spawn(key: string, district: string, template: string, pose: Actor["pose"], life?: number) {
    const source = this.root.querySelector(`[data-sjabloon="${template}"]`);
    if (!source) return;
    const el = source.cloneNode(true) as SVGGElement;
    el.removeAttribute("data-sjabloon");
    this.actors.push({ key, district, el, pose, depth: NaN, until: life === undefined ? undefined : this.time + life });
  }

  /** Bezetting voor de wijken in beeld; wat al rondloopt blijft rondlopen. */
  populate(districts: string[], tram: boolean) {
    const wanted = new Set<string>();
    const want = (key: string, make: () => void) => { wanted.add(key); if (!this.actors.some((a) => a.key === key)) make(); };
    const crowd = districts.length > 4 ? 1 : 2;
    districts.forEach((d, i) => {
      for (let k = 0; k < crowd; k++) {
        want(`fiets-${d}-${k}`, () => this.spawn(`fiets-${d}-${k}`, d, `fiets-${(i + k * 2) % 5}`, wanderer(d, i * 31 + k * 7 + 3, 1.5 + k * 0.25, 0.2, "rbp", 0.5)));
        want(`loper-${d}-${k}`, () => this.spawn(`loper-${d}-${k}`, d, `loper-${(i + k * 2 + 1) % 5}`, wanderer(d, i * 17 + k * 13 + 5, 0.42 + k * 0.1, 0.4, "rbpq", 0)));
      }
      if (i < 4) want(`boot-${d}`, () => { const { along, pose } = boatPose(d, i * 9); this.spawn(`boot-${d}`, d, `boot-${along}`, pose); });
    });
    if (tram && districts.includes("anatomie")) {
      const run = shuttle([2.6, 12.6, 21.2], [5, 6, 5], 1.9);
      ([-1, 0, 1] as const).forEach((end) => want(`tram-${end}`, () => this.spawn(`tram-${end}`, "anatomie", `tram-${end}`, (t) => { const c = run(t) + end * 1.44; return { c, r: 20.52, depth: c + 20.55 }; })));
    }
    this.actors = this.actors.filter((a) => { if (wanted.has(a.key) || a.until) return true; a.el.remove(); return false; });
  }

  /** De eerste bezoeker van een nieuw gebouw: van de straat naar de deur. */
  visit(districtId: string, spot: Tile) {
    const { at, street } = entrance(districtId, spot);
    const start: Pt = [street[0] + (at[0] === street[0] ? 2.4 : 0), street[1] + (at[1] === street[1] ? 2.4 : 0)];
    const inside: Pt = [at[0] + (at[0] - street[0]) * 0.7, at[1] + (at[1] - street[1]) * 0.7];
    const legs: [Pt, Pt][] = [[start, street], [street, inside]], born = this.time, speed = 0.9;
    this.spawn(`bezoek-${born}`, districtId, "loper-3", (t) => {
      let d = (t - born) * speed;
      for (const [a, b] of legs) {
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d <= len || b === inside) {
          const k = Math.min(1, d / len), east = b[0] - a[0], south = b[1] - a[1];
          return { c: a[0] + east * k, r: a[1] + south * k, depth: spot.col + spot.row + 6.4, face: [east - south > 0 ? 1 : -1, 0], opacity: b === inside ? Math.min(1, (1 - k) * 3) : 1 };
        }
        d -= len;
      }
      return { c: inside[0], r: inside[1], opacity: 0 };
    }, 6);
  }

  clear() { for (const a of this.actors) a.el.remove(); this.actors = []; }

  step(dt: number) {
    this.time += dt;
    for (const a of this.actors) {
      const p = a.pose(this.time, dt), depth = p.depth ?? p.c + p.r;
      if (!a.el.isConnected || Math.abs(depth - a.depth) > 0.4) {
        const host = this.root.querySelector(`[data-objecten="${a.district}"]`);
        if (!host) continue;
        a.el.dataset.d = depth.toFixed(2);
        let before: Element | null = host.firstElementChild;
        while (before && (before === a.el || Number((before as SVGGElement).dataset.d) <= depth)) before = before.nextElementSibling;
        if (before !== a.el.nextElementSibling || !a.el.isConnected) host.insertBefore(a.el, before);
        a.depth = depth;
      }
      const { x, y } = project(p.c, p.r, p.z ?? 0), [flip, tilt] = p.face ?? [1, 0];
      a.el.setAttribute("transform", `matrix(${flip} ${tilt} 0 1 ${x.toFixed(2)} ${y.toFixed(2)})`);
      if (p.opacity !== undefined) a.el.setAttribute("opacity", p.opacity.toFixed(2));
    }
    this.actors = this.actors.filter((a) => { if (!a.until || a.until > this.time) return true; a.el.remove(); return false; });
  }
}
