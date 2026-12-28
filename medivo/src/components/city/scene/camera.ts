import type { Camera } from "@/lib/city/map";

export const MAX_ZOOM = 2.4;
/** Onder deze zoom verdwijnen gebouwnamen en verschijnen wijknamen. */
export const FAR_ZOOM = 0.52;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - (1 - t) ** 3;

export interface Bounds { x0: number; y0: number; x1: number; y1: number }

/** Camera los van React: slepen, traagheid, zoomen en vluchten naar een plek komen allemaal uit op één transform. */
export class CameraRig {
  cam: Camera = { x: 0, y: 0, zoom: 1 };
  width = 0;
  height = 0;
  inset = { right: 0, bottom: 0 };
  bounds: Bounds = { x0: -1, y0: -1, x1: 1, y1: 1 };
  minZoom = 0.2;
  instant = false;
  private insetTo = { right: 0, bottom: 0 };
  private flight: { from: Camera; to: Camera; start: number; time: number } | null = null;
  private speed = { x: 0, y: 0 };
  private wheel: { zoom: number; x: number; y: number } | null = null;

  constructor(private wake: () => void) {}

  get center() { return { x: (this.width - this.inset.right) / 2, y: (this.height - this.inset.bottom) / 2 }; }
  toWorld(x: number, y: number) { const m = this.center; return { x: (x - m.x) / this.cam.zoom + this.cam.x, y: (y - m.y) / this.cam.zoom + this.cam.y }; }
  toScreen(x: number, y: number) { const m = this.center; return { x: (x - this.cam.x) * this.cam.zoom + m.x, y: (y - this.cam.y) * this.cam.zoom + m.y }; }

  private limit(c: Camera): Camera {
    return { zoom: clamp(c.zoom, this.minZoom, MAX_ZOOM), x: clamp(c.x, this.bounds.x0, this.bounds.x1), y: clamp(c.y, this.bounds.y0, this.bounds.y1) };
  }
  private set(c: Camera) { this.cam = this.limit(c); this.wake(); }

  stop() { this.flight = null; this.wheel = null; this.speed = { x: 0, y: 0 }; }
  setSize(width: number, height: number) { this.width = width; this.height = height; this.set(this.cam); }
  setInset(right: number, bottom: number, now: boolean) {
    this.insetTo = { right, bottom };
    if (now || this.instant) this.inset = { right, bottom };
    this.wake();
  }
  drag(dx: number, dy: number) { this.set({ ...this.cam, x: this.cam.x - dx / this.cam.zoom, y: this.cam.y - dy / this.cam.zoom }); }
  /** Zoomt rond een schermpunt, zodat dat punt op zijn plaats blijft. */
  zoomAt(zoom: number, x: number, y: number) {
    const z = clamp(zoom, this.minZoom, MAX_ZOOM), w = this.toWorld(x, y), m = this.center;
    this.set({ zoom: z, x: w.x - (x - m.x) / z, y: w.y - (y - m.y) / z });
  }
  wheelBy(factor: number, x: number, y: number) {
    this.flight = null;
    const zoom = clamp((this.wheel?.zoom ?? this.cam.zoom) * factor, this.minZoom, MAX_ZOOM);
    if (this.instant) return this.zoomAt(zoom, x, y);
    this.wheel = { zoom, x, y };
    this.wake();
  }
  fling(vx: number, vy: number) { if (!this.instant && Math.hypot(vx, vy) > 0.08) { this.speed = { x: vx, y: vy }; this.wake(); } }
  fly(to: Partial<Camera>, time?: number) {
    this.stop();
    const goal = this.limit({ ...this.cam, ...to });
    const distance = Math.hypot(goal.x - this.cam.x, goal.y - this.cam.y) * this.cam.zoom;
    if (this.instant || !this.width) return this.set(goal);
    this.flight = { from: this.cam, to: goal, start: performance.now(), time: time ?? clamp(260 + distance * 0.35, 280, 760) };
    this.wake();
  }
  target() { return this.flight?.to ?? this.cam; }

  /** Eén beeldje verder; true zolang er nog beweging is. */
  step(now: number, dt: number): boolean {
    let active = false;
    const gapR = this.insetTo.right - this.inset.right, gapB = this.insetTo.bottom - this.inset.bottom;
    if (gapR || gapB) {
      const k = 1 - Math.exp(-dt / 70), done = Math.abs(gapR) + Math.abs(gapB) < 1;
      this.inset = done ? { ...this.insetTo } : { right: this.inset.right + gapR * k, bottom: this.inset.bottom + gapB * k };
      active = !done;
    }
    if (this.flight) {
      const { from, to, start, time } = this.flight, t = clamp((now - start) / time, 0, 1), k = ease(t);
      const zoom = from.zoom * (to.zoom / from.zoom) ** k;
      this.cam = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, zoom };
      if (t >= 1) this.flight = null; else active = true;
    } else if (this.wheel) {
      const { zoom, x, y } = this.wheel, gap = Math.log(zoom / this.cam.zoom);
      if (Math.abs(gap) < 0.002) { this.zoomAt(zoom, x, y); this.wheel = null; }
      else { this.zoomAt(this.cam.zoom * Math.exp(gap * (1 - Math.exp(-dt / 55))), x, y); active = true; }
    } else if (this.speed.x || this.speed.y) {
      this.drag(this.speed.x * dt, this.speed.y * dt);
      const k = Math.exp(-dt / 260);
      this.speed = { x: this.speed.x * k, y: this.speed.y * k };
      if (Math.hypot(this.speed.x, this.speed.y) < 0.02) this.speed = { x: 0, y: 0 }; else active = true;
    }
    return active;
  }
}
