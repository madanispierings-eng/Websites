/**
 * Rekenmodellen van de Fysiologiecentrale. Alle grafiekpunten en uitkomsten komen hieruit.
 * De snelheidsconstanten zijn gekozen voor het onderwijs: ze zijn geen metingen aan een persoon.
 *
 * Geldigheid per model:
 * - regelkring: lineaire terugkoppeling, alleen kleine afwijkingen (hier hooguit 1,5 °C), constante k.
 * - verdeelWater: water passeert vrij, toegevoegd zout blijft buiten de cel, evenwicht is direct, geen uitscheiding.
 * - fick / tweeRuimten: passieve diffusie, stationaire gradiënt, goed gemengde ruimten van gelijk volume.
 * - cel: water passeert snel, vaste deeltjes in de cel blijven gelijk, ideale oplossingen.
 * - nernst / membraan: 37 °C, constante concentraties, geen spanningsafhankelijke kanalen.
 */
export type Punt = [number, number];

const rond = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

/** Punten van een functie, voor een grafiekreeks. */
export const reeks = (f: (x: number) => number, van: number, tot: number, stappen = 120): Punt[] =>
  Array.from({ length: stappen + 1 }, (_, i) => van + ((tot - van) * i) / stappen).map((x) => [rond(x), rond(f(x))]);

/** Nulpunt van een monotone functie op [a, b]. */
export function snijpunt(f: (x: number) => number, a: number, b: number): number {
  const stijgend = f(b) > f(a);
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (f(m) > 0 === stijgend) b = m; else a = m;
  }
  return (a + b) / 2;
}

/** Vierde-orde Runge-Kutta met vaste stap; geeft de toestand op elk tijdstip t = i·dt. */
export function integreer(afgeleide: (y: number[], t: number) => number[], start: number[], tot: number, dt: number): { t: number; y: number[] }[] {
  const uit = [{ t: 0, y: start }];
  const plus = (y: number[], k: number[], h: number) => y.map((v, i) => v + h * k[i]);
  for (let n = 0; n < Math.round(tot / dt); n++) {
    const { t, y } = uit[n];
    const k1 = afgeleide(y, t);
    const k2 = afgeleide(plus(y, k1, dt / 2), t + dt / 2);
    const k3 = afgeleide(plus(y, k2, dt / 2), t + dt / 2);
    const k4 = afgeleide(plus(y, k3, dt), t + dt);
    uit.push({ t: (n + 1) * dt, y: y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) });
  }
  return uit;
}

// --- Negatieve terugkoppeling ----------------------------------------------

/** dT/dt = -k (T - T0) + q, met q alleen tussen `aan` en `uit`. */
export interface Regelkring { T0: number; k: number; q: number; aan: number; uit: number }

/** Exacte oplossing, gestart in de ingestelde waarde. Een verschoven ingestelde waarde Δ is hetzelfde als q = k·Δ. */
export function regelkring({ T0, k, q, aan, uit }: Regelkring, t: number): number {
  if (t <= aan) return T0;
  const top = (q / k) * (1 - Math.exp(-k * (Math.min(t, uit) - aan)));
  return T0 + (t <= uit ? top : top * Math.exp(-k * (t - uit)));
}
/** Afwijking die overblijft zolang de verstoring aanhoudt. */
export const blijvendeAfwijking = (q: number, k: number) => q / k;
export const halveringstijd = (k: number) => Math.LN2 / k;

/** dx/dt = -k·x(t - τ), met x = 0 vóór t = 0 en een sprong naar x0 op t = 0 (methode van stappen, exact). */
export function vertraagd(k: number, tau: number, x0: number, t: number): number {
  let som = 0;
  let faculteit = 1;
  for (let n = 0; n * tau <= t; n++) {
    if (n) faculteit *= n;
    som += (-k * (t - n * tau)) ** n / faculteit;
  }
  return x0 * som;
}
/** Tijdstippen van de toppen na de sprong, op het tijdraster bepaald. */
export function toppen(k: number, tau: number, tot: number, stap = 0.005): number[] {
  const f = (t: number) => vertraagd(k, tau, 1, t);
  const uit: number[] = [];
  for (let t = tau + stap; t < tot; t += stap) if (f(t) > f(t - stap) && f(t) >= f(t + stap)) uit.push(t);
  return uit;
}

/** Zelfversterking met een bovengrens: dx/dt = a·x (1 - x/max). */
export const zelfversterking = (x0: number, a: number, max: number, t: number) => max / (1 + (max / x0 - 1) * Math.exp(-a * t));

// --- Compartimenten ---------------------------------------------------------

export interface Water { ecv: number; icv: number; osm: number }
/** Voegt `liter` vocht met `mosmol` niet-doordringende deeltjes toe aan het ECV (negatief = verlies). */
export function verdeelWater({ ecv, icv, osm }: Water, liter: number, mosmol: number): Water {
  const buiten = ecv * osm + mosmol;
  const binnen = icv * osm;
  const nieuw = (buiten + binnen) / (ecv + icv + liter);
  return { ecv: buiten / nieuw, icv: binnen / nieuw, osm: nieuw };
}
/** Concentratie van een teststof: C = (dosis / V) e^(-k t). */
export const teststof = (dosis: number, V: number, k: number, t: number) => (dosis / V) * Math.exp(-k * t);

// --- Diffusie ----------------------------------------------------------------

/** Wet van Fick: J = D·A·Δc / Δx. */
export const fick = (D: number, A: number, dc: number, dx: number) => (D * A * dc) / dx;
/** Twee gelijke ruimten; het verschil dooft uit met snelheid k. */
export function tweeRuimten(c1: number, c2: number, k: number, t: number): [number, number] {
  const m = (c1 + c2) / 2;
  const d = ((c1 - c2) / 2) * Math.exp(-k * t);
  return [m + d, m - d];
}
/** Kenmerkende diffusietijd in één richting: t = x² / (2D). */
export const diffusietijd = (x: number, D: number) => (x * x) / (2 * D);

// --- Osmose ------------------------------------------------------------------

/** Boyle-van 't Hoff: volume in procent van de start; `vast` is het deel dat geen vrij water is. */
export const celvolume = (osmStart: number, osmBuiten: number, vast: number) => vast + (100 - vast) * (osmStart / osmBuiten);

/** Cel in een oplossing met zout (dringt niet door) en ureum (dringt langzaam door). Volume in %, tijd in s. */
export interface CelBad { osmStart: number; zout: number; ureum: number; vast: number; Lp: number; Pu: number }
export function celverloop({ osmStart, zout, ureum, vast, Lp, Pu }: CelBad, tot: number, dt = 0.1): Punt[] {
  const N = osmStart * (100 - vast);
  return integreer(([V, u]) => {
    const w = V - vast;
    return [Lp * ((N + u) / w - zout - ureum), Pu * (ureum - u / w)];
  }, [100, 0], tot, dt).map(({ t, y }) => [rond(t), rond(y[0])]);
}

// --- Membraanpotentiaal --------------------------------------------------------

/** 61,5 mV = RT·ln(10)/F bij 37 °C. */
export const NERNST = 61.5;
export const nernst = (buiten: number, binnen: number, z: number) => (NERNST / z) * Math.log10(buiten / binnen);

export interface Geleiding { g: number; E: number }
/** Gewogen gemiddelde van de evenwichtspotentialen: Vm = Σ(g·E) / Σg. */
export const rustpotentiaal = (ionen: Geleiding[]) => ionen.reduce((s, i) => s + i.g * i.E, 0) / ionen.reduce((s, i) => s + i.g, 0);
/** Verloop na een sprong in geleiding: C·dV/dt = -Σ g (V - E); met C in µF/cm² en g in mS/cm² is de tijd in ms. */
export function membraan(V0: number, ionen: Geleiding[], C: number, t: number): number {
  const eind = rustpotentiaal(ionen);
  return t <= 0 ? V0 : eind + (V0 - eind) * Math.exp((-ionen.reduce((s, i) => s + i.g, 0) / C) * t);
}
