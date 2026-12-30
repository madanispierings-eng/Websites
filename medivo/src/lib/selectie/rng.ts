/** Small seeded generator (mulberry32): the same seed always gives the same questions. */
export class Rng {
  private s: number;
  constructor(seed: number) { this.s = seed >>> 0; }
  next() {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Whole number from a up to and including b. */
  int(a: number, b: number) { return a + Math.floor(this.next() * (b - a + 1)); }
  float(a: number, b: number) { return a + this.next() * (b - a); }
  bool(p = 0.5) { return this.next() < p; }
  pick<T>(xs: readonly T[]): T { return xs[Math.floor(this.next() * xs.length)]; }
  shuffle<T>(xs: readonly T[]): T[] {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  sample<T>(xs: readonly T[], n: number): T[] { return this.shuffle(xs).slice(0, n); }
}

/** Places the right content between the wrong ones and returns where it ended up. */
export function mix<T>(rng: Rng, right: T[], wrong: T[]) {
  const all = rng.shuffle([...right.map((v) => ({ v, ok: true })), ...wrong.map((v) => ({ v, ok: false }))]);
  return { options: all.map((x) => x.v), answer: all.flatMap((x, i) => (x.ok ? [i] : [])) };
}
