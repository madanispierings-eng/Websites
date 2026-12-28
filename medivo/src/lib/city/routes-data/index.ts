import brein from "../data/media/brein.json";
import organen from "../data/media/organen.json";
import skelet from "../data/media/skelet.json";
import spieren from "../data/media/spieren.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import { routeFor, type RouteDefinition } from "../routes";
import type { Media, Source } from "../types";
import { belly, bellyCompact } from "./belly";
import { introductions } from "./introductions";
import { alex, sam } from "./start";

/** Alles is concept: geen enkele route is medisch beoordeeld. */
export const routes: RouteDefinition[] = [sam, alex, ...introductions, belly, bellyCompact];

const used = new Set(routes.flatMap((r) => r.variants.flatMap((v) => Object.values(routeFor(r, v.variantId).nodes))).flatMap((n) => (n.kind === "opdracht" ? [n.task, n.remediation.task] : []))
  .flatMap((t) => [t.mediaId, ...t.steps.map((s) => (s.kind === "hotspot" ? s.mediaId : undefined))]));

/** Alleen de beelden die een route echt gebruikt. */
export const routeMedia: Media[] = unpackMedia(([skelet, spieren, brein, organen] as unknown as PackedMedia[][]).flat().filter((m) => used.has(m.id)));

export const routeSources: Source[] = [
  BODYPARTS_SOURCE,
  { id: "openstax-ap2e", title: "OpenStax, Anatomy and Physiology 2e", edition: "2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", license: "CC BY 4.0" },
  { id: "terminologia-anatomica", title: "Terminologia Anatomica, FIPAT", edition: "2e editie, 2019" },
  { id: "eigen-berekening", title: "Eigen fictief rekenvoorbeeld" },
  { id: "eigen-casus", title: "Eigen fictieve casus, nog niet medisch beoordeeld" },
];
