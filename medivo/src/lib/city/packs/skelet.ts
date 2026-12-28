import skeletMedia from "../data/media/skelet.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { ContentPack } from "../types";
import { makeQuestions, targets } from "./skelet/generate";

export { withLanguage, fillLanguage } from "./skelet/language";

/** Twee beeldtitels noemen het tongbeen of de halswervels; die naam is hier een antwoord. */
const TITLES: Record<string, string> = { "tongbeen.schuin": "Hals zonder onderkaak, schuin van voren", "tongbeen.hals": "Hals zonder onderkaak, vooraanzicht" };
const media = unpackMedia((skeletMedia as unknown as PackedMedia[]).map((m) => ({ ...m, title: TITLES[m.id] ?? m.title })));

export const pack: ContentPack = {
  buildingId: "skelet", edition: "2027-01-concept", targets, questions: makeQuestions(media), media,
  sources: [
    { id: "openstax-ap2e", title: "OpenStax, Anatomy and Physiology", edition: "2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", license: "CC BY 4.0" },
    { id: "terminologia-anatomica", title: "Terminologia Anatomica (FIPAT)", edition: "2e editie, 2019" },
    BODYPARTS_SOURCE,
  ],
};
