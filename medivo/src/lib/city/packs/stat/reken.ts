import type { MultiStep } from "../../types";

/** Rekenregels en grafiekvormen van het Statistiekatelier. Alle uitkomsten volgen uit de fictieve datasets. */
type Punt = [number, number];

export const som = (x: number[]) => x.reduce((a, b) => a + b, 0);
export const gemiddelde = (x: number[]) => som(x) / x.length;
export function mediaan(x: number[]): number {
  const s = [...x].sort((a, b) => a - b);
  const m = s.length / 2;
  return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
}
/** Kwartielen als mediaan van de onderste en bovenste helft; bij een oneven aantal doet de mediaan niet mee. */
export function kwartielen(x: number[]): [number, number] {
  const s = [...x].sort((a, b) => a - b);
  const h = Math.floor(s.length / 2);
  return [mediaan(s.slice(0, h)), mediaan(s.slice(-h))];
}
const kruis = (x: number[], y: number[]) => { const [mx, my] = [gemiddelde(x), gemiddelde(y)]; return som(x.map((v, i) => (v - mx) * (y[i] - my))); };
/** Standaarddeviatie van een steekproef (n − 1). */
export const sd = (x: number[]) => Math.sqrt(kruis(x, x) / (x.length - 1));
export const correlatie = (x: number[], y: number[]) => kruis(x, y) / Math.sqrt(kruis(x, x) * kruis(y, y));
export function regressie(x: number[], y: number[]) {
  const helling = kruis(x, y) / kruis(x, x);
  return { helling, start: gemiddelde(y) - helling * gemiddelde(x) };
}

export const dichtheid = (z: number) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
/** Verdelingsfunctie van de normale verdeling, met de reeks van Taylor (nauwkeurig voor |z| < 6). */
export function phi(z: number): number {
  let term = z;
  let s = z;
  for (let n = 1; n < 120; n++) { term *= (-z * z) / (2 * n) * ((2 * n - 1) / (2 * n + 1)); s += term; }
  return 0.5 + s / Math.sqrt(2 * Math.PI);
}
export const tweezijdig = (z: number) => 2 * (1 - phi(Math.abs(z)));
/** Onderscheidingsvermogen van een tweezijdige z-toets (5%) op het verschil tussen twee even grote groepen. */
export const power = (n: number, verschil: number, sigma: number) => phi(verschil / (sigma * Math.sqrt(2 / n)) - 1.96);

/** Histogram als omtrek van aaneengesloten staven. Een grens telt mee in de hogere klasse. */
export function klassen(x: number[], van: number, breedte: number, aantal: number): { van: number; n: number }[] {
  return Array.from({ length: aantal }, (_, i) => van + i * breedte).map((g) => ({ van: g, n: x.filter((v) => v >= g && v < g + breedte).length }));
}
export const staven = (k: { van: number; n: number }[], breedte: number): Punt[] =>
  k.flatMap(({ van, n }): Punt[] => [[van, 0], [van, n], [van + breedte, n], [van + breedte, 0]]);
/** Losse waarnemingen als steel vanaf de onderrand: de top van elke steel is één waarneming. */
export const stelen = (x: number[], y: number[], bodem: number): Punt[] =>
  x.map((v, i): Punt => [v, y[i]]).sort((a, b) => a[0] - b[0]).flatMap(([v, w]): Punt[] => [[v, bodem], [v, w], [v, bodem]]);
/** Boxplot als één doorgetrokken lijn op hoogte h. */
export function boxplot(x: number[], h: number, d: number): Punt[] {
  const [q1, q3] = kwartielen(x);
  const m = mediaan(x);
  const [lo, hi] = [Math.min(...x), Math.max(...x)];
  return [[lo, h - d / 2], [lo, h + d / 2], [lo, h], [q1, h], [q1, h + d], [m, h + d], [m, h - d], [m, h + d], [q3, h + d], [q3, h], [hi, h], [hi, h + d / 2], [hi, h - d / 2], [hi, h], [q3, h], [q3, h - d], [q1, h - d], [q1, h]];
}
/** Interval als liggende lijn met eindstreepjes en een streepje bij de schatting. */
export const interval = (van: number, midden: number, tot: number, h: number): Punt[] =>
  [[van, h - 0.15], [van, h + 0.15], [van, h], [midden, h], [midden, h + 0.25], [midden, h - 0.25], [midden, h], [tot, h], [tot, h + 0.15], [tot, h - 0.15]];

/** Relevante gegevens uit de tabel kiezen: alleen de volledige juiste set telt. */
export function gegevens(prompt: string, goed: string[], extra: [label: string, uitleg: string][]): MultiStep {
  // Alfabetisch, zodat de plaats niets verraadt.
  const options = [...goed, ...extra.map(([l]) => l)].sort((a, b) => a.localeCompare(b, "nl")).map((label, i) => ({ id: "abcdefgh"[i], label }));
  const id = (label: string) => options.find((o) => o.label === label)!.id;
  return {
    id: "gegevens", kind: "multi", prompt, options, accepted: [goed.map(id)],
    errors: { ...Object.fromEntries(extra.map(([l, uitleg]) => [id(l), uitleg])), "*": `Je mist een gegeven. Nodig zijn: ${goed.join(" en ")}.` },
  };
}
