import type { ContentPack } from "../types";
import { doelen, vragen } from "./fysio/bouw";
import { regeling } from "./fysio/regeling";
import { transport } from "./fysio/transport";
import { water } from "./fysio/water";

const inhoud = [...regeling, ...water, ...transport];
const targets = doelen("fysio", inhoud.map(([rij]) => rij));

export const pack: ContentPack = {
  buildingId: "fysio", edition: "2027-01-concept", targets,
  questions: targets.flatMap((doel, i) => vragen(doel, inhoud[i][1])), media: [],
  sources: [
    { id: "openstax-ap2e", title: "OpenStax, Anatomy and Physiology 2e", edition: "2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", license: "CC BY 4.0" },
    { id: "boron", title: "Boron en Boulpaep, Medical Physiology", edition: "3e editie, 2017" },
    { id: "eigen-berekening", title: "Eigen fictief rekenvoorbeeld" },
  ],
};
