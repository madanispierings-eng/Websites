import type { ContentPack, LearningTarget } from "../types";
import { cyclusVragen, transportVragen } from "./cel/transport-cyclus";
import { membraanVragen, organelVragen } from "./cel/membranen-organellen";
import { celdoodVragen, signaalVragen } from "./cel/signaal-celdood";

/** [id, gebied, onderdeel, titel van het onderdeel, naam, schrijfwijzen] */
const rijen: [string, number, string, string, string, string[]?][] = [
  ["dubbellaag", 1, "opbouw", "Opbouw van de membraan", "Fosfolipidendubbellaag", ["fosfolipide dubbellaag", "lipidendubbellaag", "lipide dubbellaag"]],
  ["doorlaatbaarheid", 1, "passage", "Passage door de membraan", "Doorlaatbaarheid van de membraan", ["permeabiliteit", "membraanpermeabiliteit"]],
  ["osmose", 1, "passage", "Passage door de membraan", "Osmose"],
  ["natriumkaliumpomp", 1, "passage", "Passage door de membraan", "Natrium-kaliumpomp", ["Na/K-ATPase", "natriumkaliumpomp", "Na+/K+-ATPase"]],
  ["ruw-er", 2, "eiwitfabriek", "Eiwitten maken en bewerken", "Ruw endoplasmatisch reticulum", ["ruw ER", "RER"]],
  ["golgi", 2, "eiwitfabriek", "Eiwitten maken en bewerken", "Golgi-apparaat", ["Golgi", "Golgi-complex"]],
  ["nucleolus", 2, "eiwitfabriek", "Eiwitten maken en bewerken", "Nucleolus", ["kernlichaampje"]],
  ["mitochondrion", 2, "energie-afbraak", "Energie en afbraak", "Mitochondrion", ["mitochondrium"]],
  ["lysosoom", 2, "energie-afbraak", "Energie en afbraak", "Lysosoom"],
  ["secretieroute", 3, "blaasjes", "Transport in blaasjes", "Secretieroute", ["secretoire route"]],
  ["endocytose", 3, "blaasjes", "Transport in blaasjes", "Receptorgemedieerde endocytose"],
  ["exocytose", 3, "blaasjes", "Transport in blaasjes", "Gereguleerde exocytose", ["exocytose"]],
  ["kernimport", 3, "kern", "Transport naar de kern", "Import van eiwitten in de kern", ["kernimport"]],
  ["cyclusfasen", 4, "verloop", "Verloop van de cyclus", "Fasen van de celcyclus"],
  ["mitosefasen", 4, "verloop", "Verloop van de cyclus", "Fasen van de mitose"],
  ["g1-controle", 4, "controle", "Controlepunten", "Overgang van G1 naar S", ["restrictiepunt", "G1/S-controlepunt"]],
  ["spoelcontrole", 4, "controle", "Controlepunten", "Spoelcontrolepunt", ["spindle assembly checkpoint"]],
  ["gs-camp", 5, "g-eiwit", "Receptoren met een G-eiwit", "Route via Gs en cAMP", ["cAMP-route"]],
  ["gq-ip3", 5, "g-eiwit", "Receptoren met een G-eiwit", "Route via Gq, IP₃ en DAG", ["IP3-route"]],
  ["rtk-ras", 5, "overig", "Andere receptoren", "Receptor-tyrosinekinase en Ras", ["RTK-Ras-route", "MAPK-route"]],
  ["steroidreceptor", 5, "overig", "Andere receptoren", "Intracellulaire steroïdreceptor", ["steroïdreceptor", "kernreceptor"]],
  ["apoptose-intrinsiek", 6, "routes", "Routes naar apoptose", "Intrinsieke route van apoptose", ["mitochondriale route"]],
  ["apoptose-extrinsiek", 6, "routes", "Routes naar apoptose", "Extrinsieke route van apoptose", ["doodsreceptorroute"]],
  ["apoptose-vorm", 6, "vormen", "Celdood herkennen", "Vormveranderingen bij apoptose"],
  ["necrose", 6, "vormen", "Celdood herkennen", "Necrose"],
];

const targets = rijen.map(([id, gebied, part, partTitle, naam, aliases = []]): LearningTarget => ({
  id: `cel.${id}`, buildingId: "cel", regionId: `cel.${gebied}`, part, partTitle, tags: ["cel"], side: null,
  nameNl: naam, nameLa: naam, aliases, core: true, sourceIds: ["openstax-ap2e", "alberts-mboc7"], reviewStatus: "draft",
}));

export const pack: ContentPack = {
  buildingId: "cel", edition: "2027-01-concept", targets, media: [],
  questions: [...membraanVragen, ...organelVragen, ...transportVragen, ...cyclusVragen, ...signaalVragen, ...celdoodVragen],
  sources: [
    { id: "openstax-ap2e", title: "OpenStax, Anatomy and Physiology 2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", edition: "2e", license: "CC BY 4.0" },
    { id: "alberts-mboc7", title: "Alberts e.a., Molecular Biology of the Cell", edition: "7e editie, 2022" },
  ],
};
