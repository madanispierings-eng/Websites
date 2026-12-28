import type { Media, MediaRegion } from "./types";

/** Compacte opslag: coördinaten als gehele getallen op een schaal van 0..2000. */
export interface PackedMedia { id: string; file: string; w: number; h: number; title: string; orientation: string; r: [string, number, number[][]][] }

export const BODYPARTS_SOURCE = {
  id: "bodyparts3d", title: "BodyParts3D 4.0, The Database Center for Life Science", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/", edition: "4.0", license: "CC BY 4.0",
};
export const BODYPARTS_ATTRIBUTION = "BodyParts3D, © The Database Center for Life Science, gelicentieerd onder CC BY 4.0. Eigen weergave vanuit de 3D-modellen.";

const pairs = (flat: number[]): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i] / 2000, flat[i + 1] / 2000]);
  return out;
};

export function unpackMedia(list: PackedMedia[]): Media[] {
  return list.map((m) => ({
    id: m.id, src: `/images/stad/anatomie/${m.file}`, width: m.w, height: m.h, title: m.title, view: m.title, orientation: m.orientation,
    altText: `${m.title}. ${m.orientation}`, source: BODYPARTS_SOURCE.url, license: BODYPARTS_SOURCE.license, attribution: BODYPARTS_ATTRIBUTION,
    // Technisch gecontroleerd, nog niet door een anatoom beoordeeld.
    reviewedAt: null,
    regions: m.r.map(([id, area, polygons]): MediaRegion => ({ id, area, polygons: polygons.map(pairs) })),
  }));
}

/** Is een vlak groot genoeg om eerlijk naar te vragen? Maten in beeldpixels. */
export function regionSize(m: Media, id: string) {
  const r = m.regions.find((x) => x.id === id);
  if (!r) return { area: 0, shortest: 0 };
  const xs = r.polygons.flat().map((p) => p[0] * m.width);
  const ys = r.polygons.flat().map((p) => p[1] * m.height);
  return { area: r.area * m.width * m.height, shortest: Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) };
}

const inside = (x: number, y: number, poly: [number, number][]) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

/** Regio onder een genormaliseerd punt; bij overlap wint het kleinste vlak. Lege ruimte geeft null. */
export function regionAt(m: Media, x: number, y: number): MediaRegion | null {
  return m.regions.filter((r) => r.polygons.some((p) => inside(x, y, p))).sort((a, b) => a.area - b.area)[0] ?? null;
}

/** Afstand in beeldpixels van een punt tot de rand van een vlak. */
function edgeDistance(m: Media, r: MediaRegion, x: number, y: number): number {
  let best = Infinity;
  for (const poly of r.polygons) for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay, bx, by] = [(poly[j][0] - x) * m.width, (poly[j][1] - y) * m.height, (poly[i][0] - x) * m.width, (poly[i][1] - y) * m.height];
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

/** Vlak onder een tik. Net ernaast, zoals in de naad tussen twee botten, telt het dichtstbijzijnde vlak binnen `slack` beeldpixels. */
export function regionNear(m: Media, x: number, y: number, slack: number): MediaRegion | null {
  const hit = regionAt(m, x, y);
  if (hit || slack <= 0) return hit;
  const near = m.regions.map((r) => ({ r, d: edgeDistance(m, r, x, y) })).filter((c) => c.d <= slack).sort((a, b) => a.d - b.d || a.r.area - b.r.area);
  return near[0]?.r ?? null;
}
