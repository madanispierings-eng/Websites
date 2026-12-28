import { project } from "@/lib/city/map";

/**
 * Groen en straatmeubilair dat honderden keren terugkomt, als vectorbeeld in een data-URI.
 * Een <image> zonder transform kost de browser per beeldje veel minder dan losse vormen.
 */
type Blob = [x: number, y: number, r: number];
const crown = ([dark, mid, light]: [string, string, string], trunk: number, blobs: Blob[]) => `
  <ellipse cx="9" cy="2" rx="19" ry="8" fill="#12263a" opacity=".15"/>
  <path d="M-2.6 1L-1.8 ${-trunk}H1.8L2.8 1Q0 2.6-2.6 1Z" fill="#8d7a63"/><path d="M.4 1.8L.6 ${-trunk}H1.8L2.8 1Z" fill="#6c5b48"/>
  ${blobs.map(([x, y, s]) => `<circle cx="${x + 1.6}" cy="${y + 2.6}" r="${s}" fill="${dark}"/>`).join("")}
  ${blobs.map(([x, y, s]) => `<circle cx="${x - 0.6}" cy="${y - 0.6}" r="${s * 0.9}" fill="${mid}"/>`).join("")}
  ${blobs.map(([x, y, s]) => `<circle cx="${x - s * 0.3}" cy="${y - s * 0.36}" r="${s * 0.48}" fill="${light}"/>`).join("")}
  <path d="${blobs.map(([x, y, s]) => `M${x + s * 0.3} ${y + s * 0.2}h0M${x + s * 0.6} ${y - s * 0.2}h0M${x} ${y + s * 0.6}h0`).join("")}" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>`;
const plane: Blob[] = [[-9, -27, 9.5], [9, -26, 9], [0, -22, 9], [-5, -37, 9.5], [6, -37, 8.5], [0, -44, 6.5]];
const bush = `<ellipse cx="4" cy="1" rx="13" ry="5.6" fill="#12263a" opacity=".14"/><circle cx="-5" cy="-4" r="6" fill="#5a874a"/><circle cx="5" cy="-4" r="6.4" fill="#5a874a"/><circle cy="-8" r="6.6" fill="#73a15b"/><circle cx="-6" cy="-5.4" r="4.6" fill="#73a15b"/><circle cx="-2" cy="-10" r="3" fill="#8fb970"/>`;

const MARKUP = {
  plataan: crown(["#5a874a", "#73a15b", "#8fb970"], 24, plane),
  linde: crown(["#4c7d55", "#639766", "#80b07d"], 20, [[-7, -21, 8], [7, -20, 7.6], [0, -29, 9.4]]),
  iep: crown(["#76913f", "#91ac52", "#adc46c"], 24, plane.slice(0, 5)),
  populier: `<ellipse cx="6" cy="1.6" rx="11" ry="5" fill="#12263a" opacity=".15"/><rect x="-1.5" y="-10" width="3" height="11" fill="#7b6955"/><path d="M0-62C10-46 11-20 6-9Q0-4-6-9C-11-20-10-46 0-62Z" fill="#4c7d55"/><path d="M-1-60C5-44 6-22 1-9Q-3-6-6-9C-11-20-9-46-1-60Z" fill="#639766"/><path d="M-3-48C0-38 0-26-3-16Q-8-26-3-48Z" fill="#80b07d"/>`,
  struik: bush,
  bloesem: `${bush}<path d="M-7-7h0M-2-11h0M3-7h0M7-5h0M0-4h0M-5-3h0" stroke="#f0d7d2" stroke-width="3.4" stroke-linecap="round"/>`,
  lantaarn: `<ellipse cx="3" cy=".6" rx="6" ry="2.4" fill="#12263a" opacity=".16"/><path d="M-1.8 0L-1-5H1L1.8 0ZM-.8-5V-27H.8V-5Z" fill="#24424a"/><path d="M-4.4-36H4.4L2.8-27H-2.8Z" fill="#f8e3a2"/><path d="M0-36H4.4L2.8-27H0Z" fill="#eccb74"/><path d="M-5.4-36L0-41.5L5.4-36Z" fill="#24424a"/><path d="M-3.4-27H3.4" stroke="#24424a" stroke-width="1.6"/>`,
  bolder: `<ellipse cx="1.5" cy=".5" rx="5" ry="2.2" fill="#12263a" opacity=".18"/><path d="M-2.6 0V-6.5H2.6V0Q0 1.6-2.6 0Z" fill="#2c3e47"/><ellipse cy="-7" rx="3.8" ry="2" fill="#4a5b63"/>`,
};
export type SpriteName = keyof typeof MARKUP;

const X = -34, Y = -66, W = 68, H = 80;
const URI = Object.fromEntries(Object.entries(MARKUP).map(([k, body]) => [k, `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X} ${Y} ${W} ${H}" width="${W * 4}" height="${H * 4}">${body}</svg>`)}`])) as Record<SpriteName, string>;

/** Zet een beeldje met zijn voet op kolom c, rij r. */
export function Sprite({ name, c, r, scale = 1 }: { name: SpriteName; c: number; r: number; scale?: number }) {
  const p = project(c, r);
  return <image href={URI[name]} x={(p.x + X * scale).toFixed(1)} y={(p.y + Y * scale).toFixed(1)} width={(W * scale).toFixed(1)} height={(H * scale).toFixed(1)} />;
}
