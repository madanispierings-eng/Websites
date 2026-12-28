import skelet from "../data/media/skelet.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { ContentPack, LearningTarget } from "../types";
import { bewegingVragen } from "./taal/beweging";
import { richtingVragen, vlakVragen } from "./taal/richting-vlak";
import { ACHTERVOEGSELS, achtervoegselVragen, STAMMEN, stamVragen, VOORVOEGSELS, voorvoegselVragen, type Woorddeel } from "./taal/woorddelen";

/** [id, gebied, onderdeel, titel van het onderdeel, naam, Latijn, schrijfwijzen] */
type Rij = [string, number, string, string, string, string, string[]];
const woord = (gebied: number, part: string, partTitle: string) => (d: Woorddeel): Rij => [d.id, gebied, part, partTitle, d.vorm, d.vorm, [d.vorm.replaceAll("-", "")]];

const rijen: Rij[] = [
  ["proximaal", 1, "ledematen", "Armen en benen", "Proximaal", "Proximalis", []],
  ["distaal", 1, "ledematen", "Armen en benen", "Distaal", "Distalis", []],
  ["mediaal", 1, "middellijn", "Ten opzichte van de middellijn", "Mediaal", "Medialis", []],
  ["lateraal", 1, "middellijn", "Ten opzichte van de middellijn", "Lateraal", "Lateralis", []],
  ["craniaal", 1, "romp", "Romp", "Craniaal", "Cranialis", []],
  ["caudaal", 1, "romp", "Romp", "Caudaal", "Caudalis", []],
  ["ventraal", 1, "romp", "Romp", "Ventraal", "Ventralis", []],
  ["dorsaal", 1, "romp", "Romp", "Dorsaal", "Dorsalis", []],
  ["mediaan", 2, "links-rechts", "Vlakken tussen links en rechts", "Mediaan vlak", "Planum medianum", ["midsagittaal vlak", "mediaanvlak"]],
  ["sagittaal", 2, "links-rechts", "Vlakken tussen links en rechts", "Sagittaal vlak", "Planum sagittale", ["paramediaan vlak"]],
  ["frontaal", 2, "dwars", "Frontaal en transversaal", "Frontaal vlak", "Planum frontale", ["coronaal vlak", "planum coronale"]],
  ["transversaal", 2, "dwars", "Frontaal en transversaal", "Transversaal vlak", "Planum transversum", ["axiaal vlak", "horizontaal vlak"]],
  ["flexie", 3, "buigen", "Buigen en strekken", "Flexie", "Flexio", ["buiging", "buigen"]],
  ["extensie", 3, "buigen", "Buigen en strekken", "Extensie", "Extensio", ["strekking", "strekken"]],
  ["abductie", 3, "zijwaarts", "Zijwaarts bewegen", "Abductie", "Abductio", []],
  ["adductie", 3, "zijwaarts", "Zijwaarts bewegen", "Adductie", "Adductio", []],
  ["endorotatie", 3, "draaien", "Draaien", "Endorotatie", "Rotatio medialis", ["interne rotatie", "mediale rotatie"]],
  ["exorotatie", 3, "draaien", "Draaien", "Exorotatie", "Rotatio lateralis", ["externe rotatie", "laterale rotatie"]],
  ["pronatie", 3, "draaien", "Draaien", "Pronatie", "Pronatio", []],
  ["supinatie", 3, "draaien", "Draaien", "Supinatie", "Supinatio", []],
  ...STAMMEN.map((d) => woord(4, ["artr", "oste", "cost"].includes(d.id) ? "bewegingsapparaat" : "organen", ["artr", "oste", "cost"].includes(d.id) ? "Stammen van het bewegingsapparaat" : "Stammen van organen")(d)),
  ...VOORVOEGSELS.map((d) => (["hyper", "hypo", "tachy", "brady"].includes(d.id) ? woord(5, "maat", "Hoeveelheid en snelheid") : woord(5, "plaats", "Plaats"))(d)),
  ...ACHTERVOEGSELS.map((d) => (["ectomie", "tomie", "scopie"].includes(d.id) ? woord(6, "ingreep", "Ingrepen en onderzoek") : woord(6, "bevinding", "Klachten en bevindingen"))(d)),
];

const targets = rijen.map(([id, gebied, part, partTitle, nameNl, nameLa, aliases]): LearningTarget => ({
  id: `taal.${id}`, buildingId: "taal", regionId: `taal.${gebied}`, part, partTitle, tags: ["taal"], side: null, nameNl, nameLa, aliases, core: true,
  sourceIds: gebied <= 3 ? ["openstax-ap2e", "terminologia-anatomica-2"] : ["openstax-ap2e", "openrn-medterm"], reviewStatus: "draft",
}));

const questions = [...richtingVragen, ...vlakVragen, ...bewegingVragen, ...stamVragen, ...voorvoegselVragen, ...achtervoegselVragen];
const gebruikt = new Set(questions.flatMap((q) => q.steps.flatMap((s) => (s.kind === "hotspot" ? [s.mediaId] : []))));

export const pack: ContentPack = {
  buildingId: "taal", edition: "2027-01-concept", targets, questions,
  media: unpackMedia(skelet as unknown as PackedMedia[]).filter((m) => gebruikt.has(m.id)),
  sources: [
    { id: "openstax-ap2e", title: "OpenStax, Anatomy and Physiology 2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", edition: "2e", license: "CC BY 4.0" },
    { id: "openrn-medterm", title: "Open RN, Medical Terminology", url: "https://wtcs.pressbooks.pub/medterm/", license: "CC BY 4.0" },
    { id: "terminologia-anatomica-2", title: "FIPAT, Terminologia Anatomica", edition: "2e editie, 2019" },
    BODYPARTS_SOURCE,
  ],
};
