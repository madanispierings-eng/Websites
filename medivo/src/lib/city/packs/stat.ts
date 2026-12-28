import type { ContentPack } from "../types";
import { doelen, vragen } from "./fysio/bouw";
import { beschrijven } from "./stat/beschrijven";
import { toetsen } from "./stat/toetsen";

const inhoud = [...beschrijven, ...toetsen];
const targets = doelen("stat", inhoud.map(([rij]) => rij));

export const pack: ContentPack = {
  buildingId: "stat", edition: "2027-01-concept", targets,
  questions: targets.flatMap((doel, i) => vragen(doel, inhoud[i][1])), media: [],
  sources: [
    { id: "openstax-stat2e", title: "OpenStax, Introductory Statistics 2e", edition: "2e", url: "https://openstax.org/details/books/introductory-statistics-2e", license: "CC BY 4.0" },
    { id: "eigen-berekening", title: "Eigen fictief rekenvoorbeeld" },
  ],
};
