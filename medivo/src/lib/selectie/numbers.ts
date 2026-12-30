import { Rng, mix } from "./rng";
import type { Level, SelQuestion } from "./types";

const nl = (n: number) => {
  const s = String(Number(n.toFixed(6)));
  return s.replace(".", ",").replace("-", "−");
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
type Frac = [number, number];
const simp = ([n, d]: Frac): Frac => { const g = gcd(n, d); return [n / g, d / g]; };
const fr = (f: Frac) => { const [n, d] = simp(f); return d === 1 ? String(n) : `${n}/${d}`; };

/** Four different wrong answers from the likely mistakes first, topped up with near values. */
function wrongs(rng: Rng, right: string, likely: string[], near: () => string) {
  const out: string[] = [];
  for (const x of rng.shuffle(likely)) if (x !== right && !out.includes(x) && out.length < 3) out.push(x);
  for (let i = 0; out.length < 4 && i < 500; i++) { const x = near(); if (x !== right && !out.includes(x)) out.push(x); }
  return out;
}

export type SumKind = "add" | "sub" | "mul" | "div" | "decAdd" | "gapSub" | "decSub" | "decMul" | "decDiv" | "fracAdd" | "bigMul" | "fracGap" | "fracMul" | "fracDiv" | "decGap" | "decDivGap" | "order";

export function arithmetic(rng: Rng, level: Level, only?: SumKind[]): SelQuestion {
  const make = (prompt: string, right: string, likely: string[], near: () => string, explain: string): SelQuestion => {
    const { options, answer } = mix(rng, [right], wrongs(rng, right, likely, near));
    return { part: "rekenvaardigheid", level, prompt, options: options.map((text) => ({ text })), answer, explain };
  };
  const nearInt = (x: number, spread: number) => () => nl(Math.max(1, x + rng.pick([-1, 1]) * rng.pick([1, 2, 3, 10, spread])));

  const kinds = only ?? {
    1: ["add", "sub", "mul", "div", "decAdd"],
    2: ["gapSub", "decSub", "decMul", "decDiv", "fracAdd", "bigMul"],
    3: ["fracGap", "fracMul", "fracDiv", "decGap", "decDivGap", "order"],
  }[level];
  const kind = rng.pick(kinds);

  switch (kind) {
    case "add": {
      const a = rng.int(17, 89), x = rng.int(14, 78), s = a + x;
      return make(`${a} + … = ${s}`, nl(x), [nl(x + 10), nl(x - 10), nl(x + 1), nl(x - 1)], nearInt(x, 9), `${s} − ${a} = ${x}.`);
    }
    case "sub": {
      const x = rng.int(45, 160), a = rng.int(13, 39);
      return make(`… − ${a} = ${x - a}`, nl(x), [nl(Math.abs(x - 2 * a)), nl(x + 10), nl(x - 10)], nearInt(x, 9), `Reken terug: ${x - a} + ${a} = ${x}.`);
    }
    case "mul": {
      const a = rng.int(6, 14), x = rng.int(6, 19);
      return make(`${a} × … = ${a * x}`, nl(x), [nl(x + 1), nl(x - 1), nl(x + 2)], nearInt(x, 4), `${a * x} : ${a} = ${x}.`);
    }
    case "div": {
      const a = rng.int(6, 15), x = rng.int(12, 29);
      return make(`${a * x} : ${a} = …`, nl(x), [nl(x + 1), nl(x - 1), nl(x + 10)], nearInt(x, 4), `${a} × ${x} = ${a * x}, dus het antwoord is ${x}.`);
    }
    case "decAdd": {
      const a = rng.int(11, 89) / 10, b = rng.int(11, 95) / 100;
      const x = a + b;
      return make(`${nl(a)} + ${nl(b)} = …`, nl(x), [nl((a * 10 + b * 100) / 100), nl((a * 10 + b * 100) / 10), nl(x + 0.1), nl(x - 0.1)], () => nl(x + rng.pick([-0.2, 0.2, 0.01, -0.01, 1])), `Zet de komma's onder elkaar: ${a.toFixed(2).replace(".", ",")} + ${b.toFixed(2).replace(".", ",")} = ${nl(x)}.`);
    }
    case "gapSub": {
      const a = rng.int(310, 940), x = rng.int(118, a - 120);
      return make(`${a} − … = ${a - x}`, nl(x), [nl(x + 10), nl(x - 10), nl(x + 100), nl(2 * a - x)], nearInt(x, 20), `${a} − ${a - x} = ${x}.`);
    }
    case "decSub": {
      const a = rng.int(3, 9) / 10, b = rng.int(2, 9) / 100, x = a - b;
      return make(`${nl(a)} − ${nl(b)} = …`, nl(x), [nl((a * 10 - b * 100) / 10 > 0 ? (a * 10 - b * 100) / 10 : a + b), nl(x / 10), nl(a + b), nl(x + 0.1)], () => nl(Math.abs(x + rng.pick([-0.02, 0.02, 0.1, -0.1, 0.01]))), `Maak er honderdsten van: ${Math.round(a * 100)} − ${Math.round(b * 100)} = ${Math.round(x * 100)} honderdsten, dus ${nl(x)}.`);
    }
    case "decMul": {
      const a = rng.int(2, 9), b = rng.int(12, 35), x = (a * b) / 1000;
      return make(`${nl(a / 10)} × ${nl(b / 100)} = …`, nl(x), [nl(x * 10), nl(x / 10), nl(x * 100), nl(((a + 1) * b) / 1000)], () => nl(x + (rng.pick([-1, 1]) * rng.int(1, 6) * a) / 1000), `${a} × ${b} = ${a * b}. Er staan samen drie cijfers achter de komma, dus ${nl(x)}.`);
    }
    case "decDiv": {
      const d = rng.int(2, 9), x = rng.int(12, 39);
      return make(`${nl((d * x) / 100)} : ${nl(d / 100)} = …`, nl(x), [nl(x / 10), nl(x * 10), nl(x + 1), nl(x - 1)], nearInt(x, 5), `Doe beide getallen keer 100: ${d * x} : ${d} = ${x}.`);
    }
    case "fracAdd":
    case "fracGap": {
      const [d1, d2] = rng.pick([[3, 6], [2, 5], [3, 4], [4, 6], [2, 7], [3, 8], [5, 10], [4, 5], [6, 9]] as const);
      const n1 = rng.int(1, d1 - 1), n2 = rng.int(1, d2 - 1);
      const x = simp([n2, d2]), a = simp([n1, d1]);
      const sum = simp([a[0] * x[1] + x[0] * a[1], a[1] * x[1]]);
      const near = () => fr([Math.max(1, rng.int(1, 11)), rng.pick([d1, d2, d1 * d2])]);
      if (kind === "fracAdd") return make(`${fr(a)} + ${fr(x)} = …`, fr(sum), [fr([a[0] + x[0], a[1] + x[1]]), fr([a[0] + x[0], a[1] * x[1]])], near, `Maak gelijknamig: ${a[0] * x[1]}/${a[1] * x[1]} + ${x[0] * a[1]}/${a[1] * x[1]} = ${a[0] * x[1] + x[0] * a[1]}/${a[1] * x[1]}${sum[1] === a[1] * x[1] ? "" : `, vereenvoudigd ${fr(sum)}`}.`);
      const common = sum[1] * a[1] / gcd(sum[1], a[1]);
      return make(`… + ${fr(a)} = ${fr(sum)}`, fr(x), [fr([Math.max(1, Math.abs(sum[0] - a[0])), Math.max(2, Math.abs(sum[1] - a[1]))]), fr([sum[0] * a[1] + a[0] * sum[1], sum[1] * a[1]])], near, `Reken terug en maak gelijknamig: ${(sum[0] * common) / sum[1]}/${common} − ${(a[0] * common) / a[1]}/${common} = ${(sum[0] * common) / sum[1] - (a[0] * common) / a[1]}/${common}, dus ${fr(x)}.`);
    }
    case "bigMul": {
      const a = rng.pick([15, 25, 35, 45, 125]), b = rng.int(12, 28), x = a * b;
      return make(`${a} × ${b} = …`, nl(x), [nl(x + a), nl(x - a), nl(x + 100), nl(x - 10)], () => nl(x + rng.pick([-1, 1]) * rng.pick([5, 20, 50, 2 * a])), `Splits: ${a} × ${b - (b % 10)} + ${a} × ${b % 10} = ${a * (b - (b % 10))} + ${a * (b % 10)} = ${x}.`);
    }
    case "fracMul": {
      const a: Frac = simp([rng.int(2, 5), rng.int(6, 9)]), b: Frac = simp([rng.int(2, 7), rng.int(8, 11)]);
      const x = simp([a[0] * b[0], a[1] * b[1]]);
      return make(`${fr(a)} × ${fr(b)} = …`, fr(x), [fr([a[0] * b[1], a[1] * b[0]]), fr([a[0] + b[0], a[1] + b[1]]), fr([a[0] * b[0], a[1] + b[1]])], () => fr([x[0] + rng.int(1, 5), x[1]]), `Teller × teller en noemer × noemer: ${a[0] * b[0]}/${a[1] * b[1]}${x[1] === a[1] * b[1] ? "" : `, vereenvoudigd ${fr(x)}`}.`);
    }
    case "fracDiv": {
      const a: Frac = simp([rng.int(2, 7), rng.int(8, 11)]), b: Frac = simp([rng.int(2, 4), 5]);
      const x = simp([a[0] * b[1], a[1] * b[0]]);
      return make(`${fr(a)} : ${fr(b)} = …`, fr(x), [fr([a[0] * b[0], a[1] * b[1]]), fr([a[1] * b[0], a[0] * b[1]])], () => fr([x[0] + rng.int(1, 6), x[1]]), `Delen door een breuk is vermenigvuldigen met het omgekeerde: ${fr(a)} × ${b[1]}/${b[0]} = ${fr(x)}.`);
    }
    case "decGap": {
      const a = rng.int(12, 48), x = rng.int(3, 9);
      return make(`${nl(a / 100)} × … = ${nl((a * x) / 1000)}`, nl(x / 10), [nl(x), nl(x / 100), nl((x + 1) / 10), nl((x - 1) / 10)], () => nl(rng.int(2, 99) / 100), `${a * x} : ${a} = ${x}. Zet de komma goed: ${nl(a / 100)} × ${nl(x / 10)} = ${nl((a * x) / 1000)}.`);
    }
    case "decDivGap": {
      const x = rng.int(12, 48), q = rng.int(3, 9);
      return make(`… : ${nl(q / 10)} = ${nl(x / 10)}`, nl((x * q) / 100), [nl((x * q) / 10), nl((x * q) / 1000), nl(x * q), nl(((x + 1) * q) / 100)], () => nl(((x + rng.int(-4, 4)) * q) / 100), `Reken terug: ${nl(x / 10)} × ${nl(q / 10)} = ${nl((x * q) / 100)}.`);
    }
    default: {
      const a = rng.int(24, 96), b = rng.int(3, 9), c = rng.int(4, 12), sum = a + b * c;
      return make(`… + ${b} × ${c} = ${sum}`, nl(a), [nl(Math.round(sum / c) - b), nl(a + b), nl(a - c), nl(a + 10)], nearInt(a, 7), `Vermenigvuldigen gaat voor: ${b} × ${c} = ${b * c}. Dan is ${sum} − ${b * c} = ${a}.`);
    }
  }
}

type Row = { row: number[]; next: number; rule: string; likely: number[] };

export type SeriesRule = (r: Rng) => Row;
/** Dividing instead of multiplying; only used in the steps. */
export const halving: SeriesRule = (r) => { const e = r.int(2, 15), k = r.pick([2, 2, 3]), n = k === 3 ? 4 : 5; const f = (i: number) => e * k ** (n - i); return { row: Array.from({ length: n }, (_, i) => f(i)), next: f(n), rule: `elk getal is het vorige gedeeld door ${k}`, likely: [f(n) + 1, f(n) * 2 - 1, f(n) + k] }; };
export const seriesKinds: Record<Level, SeriesRule[]> = {
  1: [
    (r) => { const s = r.int(2, 40), d = r.pick([3, 4, 6, 7, 8, 9, 11, 12]); const f = (i: number) => s + i * d; return { row: [0, 1, 2, 3, 4].map(f), next: f(5), rule: `er komt steeds ${d} bij`, likely: [f(5) + 1, f(5) - 1, f(5) + d] }; },
    (r) => { const s = r.int(70, 140), d = r.pick([4, 6, 7, 8, 9, 11]); const f = (i: number) => s - i * d; return { row: [0, 1, 2, 3, 4].map(f), next: f(5), rule: `er gaat steeds ${d} af`, likely: [f(5) + 1, f(5) - 1, f(5) - d] }; },
    (r) => { const s = r.int(2, 15), k = r.pick([2, 3]); const f = (i: number) => s * k ** i; return { row: [0, 1, 2, 3, 4].slice(0, k === 3 ? 4 : 5).map(f), next: f(k === 3 ? 4 : 5), rule: `elk getal is ${k} keer het vorige`, likely: [f(k === 3 ? 3 : 4) + s, f(k === 3 ? 4 : 5) - s, f(k === 3 ? 4 : 5) + k] }; },
    (r) => alt(r.int(5, 30), [r.int(4, 9), -r.int(1, 3)], 6),
  ],
  2: [
    (r) => { const s = r.int(2, 20), d = r.int(1, 5), g = r.int(1, 4); const row = [s]; for (let i = 0; i < 5; i++) row.push(row[i] + d + i * g); const next = row[5] + d + 5 * g; return { row, next, rule: `het verschil wordt elke stap ${g} groter (${row.slice(1).map((x, i) => x - row[i]).join(", ")}, dan ${d + 5 * g})`, likely: [row[5] + d + 4 * g, next + g, next + 1] }; },
    (r) => { const s = r.int(2, 6), k = r.pick([2, 3]), c = r.pick([-1, 1, 2, 3]); const row = [s]; const n = k === 3 ? 4 : 5; while (row.length < n) row.push(row[row.length - 1] * k + c); const next = row[n - 1] * k + c; return { row, next, rule: `elk getal is ${k} keer het vorige, ${c > 0 ? `plus ${c}` : `min ${-c}`}`, likely: [row[n - 1] * k, next + c, row[n - 1] * k - c] }; },
    (r) => { const a = r.int(2, 20), da = r.int(2, 6), b = r.int(40, 70), db = -r.int(2, 6); const row = Array.from({ length: 7 }, (_, i) => (i % 2 ? b + ((i - 1) / 2) * db : a + (i / 2) * da)); const next = b + 3 * db; return { row, next, rule: `er lopen twee reeksen door elkaar: de ene gaat steeds +${da}, de andere steeds ${db}`.replace(/-(\d+)$/, "−$1"), likely: [a + 4 * da, row[6] + da, next + db] }; },
    (r) => mulAdd(r.int(3, 9), 2, r.pick([-3, -2, -1, 3, 4]), 6),
  ],
  3: [
    (r) => { const row = [r.int(1, 6), r.int(3, 9)]; while (row.length < 6) row.push(row[row.length - 1] + row[row.length - 2]); const next = row[5] + row[4]; return { row, next, rule: "elk getal is de som van de twee getallen ervoor", likely: [next + 1, row[5] + row[3], row[5] * 2] }; },
    (r) => { const s = r.int(2, 6), k = r.pick([-3, -2, -1, 1, 2, 3, 4]); const f = (i: number) => (s + i) ** 2 + k; return { row: [0, 1, 2, 3, 4].map(f), next: f(5), rule: `het zijn kwadraten ${k > 0 ? `plus ${k}` : `min ${-k}`} (${s}², ${s + 1}², ${s + 2}² …)`, likely: [f(5) - k, f(5) + 2, f(5) - 2] }; },
    (r) => { const s = r.int(3, 12), g = r.pick([2, 3]); const row = [s]; let d = r.int(1, 3); const n = g === 3 ? 5 : 6; const ds: number[] = []; while (row.length < n) { ds.push(d); row.push(row[row.length - 1] + d); d *= g; } return { row, next: row[n - 1] + d, rule: `het verschil wordt elke stap ${g} keer zo groot (${ds.join(", ")}, dan ${d})`, likely: [row[n - 1] + d / g, row[n - 1] + d + g, row[n - 1] + d - 1] }; },
    (r) => { const s = r.int(1, 4); const row = [s]; for (let i = 1; i <= 4; i++) row.push(row[i - 1] * (i + 1)); return { row, next: row[4] * 6, rule: "de factor wordt steeds 1 groter (×2, ×3, ×4, ×5, dan ×6)", likely: [row[4] * 5, row[4] * 7, row[4] * 6 + row[4] / 5] }; },
    (r) => { const p = [r.int(5, 12), -r.int(2, 4), r.pick([1, 3])]; return alt(r.int(4, 20), p, 7); },
    (r) => mulAdd(r.int(3, 8), 3, -r.int(4, 8), 6),
  ],
};

const sign = (d: number) => (d < 0 ? `−${-d}` : `+${d}`);
function alt(start: number, steps: number[], n: number): Row {
  const row = [start];
  while (row.length < n) row.push(row[row.length - 1] + steps[(row.length - 1) % steps.length]);
  const d = steps[(n - 1) % steps.length], last = row[n - 1];
  return { row, next: last + d, rule: `de stappen herhalen zich: ${steps.map(sign).join(", ")}`, likely: [...steps.map((x) => last + x), last - d, last + d + 1] };
}
function mulAdd(start: number, k: number, c: number, n: number): Row {
  const row = [start];
  while (row.length < n) { const l = row[row.length - 1]; row.push(row.length % 2 ? l * k : l + c); }
  const l = row[n - 1], next = n % 2 ? l * k : l + c;
  return { row, next, rule: `de bewerkingen wisselen elkaar af: ×${k} en ${sign(c)}`, likely: [l * k, l + c, l - c, next + 1] };
}

export function series(rng: Rng, level: Level, only?: SeriesRule[]): SelQuestion {
  for (;;) {
    const s = rng.pick(only ?? seriesKinds[level])(rng);
    // A row that stalls or drops below zero is either ambiguous or a different skill.
    if (s.row.some((x) => x <= 0) || s.next <= 0 || new Set(s.row).size < s.row.length - 1) continue;
    const right = nl(s.next);
    const wrong = wrongs(rng, right, s.likely.filter((x) => x > 0).map(nl), () => nl(Math.max(1, s.next + rng.pick([-1, 1]) * rng.int(1, 9))));
    const { options, answer } = mix(rng, [right], wrong);
    return {
      part: "cijferreeksen", level, prompt: `${s.row.map(nl).join("   ")}   ?`,
      options: options.map((text) => ({ text })), answer,
      explain: `De regel: ${s.rule}. Het volgende getal is dus ${right}.`,
    };
  }
}

const confusable: Record<string, string> = { "8": "3", "3": "8", "6": "9", "9": "6", "1": "7", "7": "1", "5": "2", "2": "5", O: "Q", Q: "O", E: "F", F: "E", M: "N", N: "M", B: "R", R: "B", V: "W", W: "V", P: "R", C: "G", G: "C", K: "X", X: "K" };

export function checking(rng: Rng, level: Level, opts?: { n: number; mixed: boolean }): SelQuestion {
  const digits = rng.bool();
  const alphabet = opts?.mixed ? "23456789ABCDEFGHKLMNPQRSTVWXZ" : digits ? "0123456789" : "ABCDEFGHKLMNPQRSTVWXZ";
  const n = opts ? opts.n : level === 1 ? rng.int(5, 6) : level === 2 ? rng.int(6, 8) : rng.int(8, 10);
  const left: string[] = [];
  while (left.length < n) { const c = rng.pick([...alphabet]); if (c !== left[left.length - 1]) left.push(c); }
  const right = [...left];
  const same = rng.bool();
  let explain = "De rijen zijn gelijk.";
  if (!same) {
    const i = rng.int(1, n - 2);
    if (rng.bool(0.4)) {
      [right[i], right[i + 1]] = [right[i + 1], right[i]];
      explain = `Niet gelijk: teken ${i + 1} en ${i + 2} zijn verwisseld (${left[i]}${left[i + 1]} en ${right[i]}${right[i + 1]}).`;
    } else {
      const at = rng.int(0, n - 1);
      const alike = level > 1 ? confusable[left[at]] : undefined;
      let c = alike ?? rng.pick([...alphabet]);
      while (c === left[at]) c = rng.pick([...alphabet]);
      right[at] = c;
      explain = `Niet gelijk: teken ${at + 1} is links ${left[at]} en rechts ${c}.`;
    }
  }
  return { part: "controleren", level, prompt: `${left.join("")} - ${right.join("")}`, options: [{ text: "gelijk" }, { text: "niet gelijk" }], answer: [same ? 0 : 1], explain };
}
