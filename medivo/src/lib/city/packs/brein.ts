import breinMedia from "../data/media/brein.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { ContentPack, LearningTarget, Question } from "../types";
import { ACHTERHOOFD_EN_VOCHT } from "./brein/achterhoofd-en-vocht";
import { GROTE_HERSENEN } from "./brein/grote-hersenen";
import { KERNEN } from "./brein/kernen";
import { t } from "./brein/termen";
import type { Structuur } from "./brein/type";
import { atlas, chain, mark, OPENSTAX, predict, TERMINOLOGIA, the, upper } from "./spieren/kit";

const PARTS: Record<string, string> = {
  kwabben: "Kwabben", windingen: "Windingen", verbindingen: "Verbindingen", "basale-kernen": "Basale kernen", tussenhersenen: "Tussenhersenen en klieren", limbisch: "Geheugen en emotie",
  delen: "Delen van de hersenstam", kernen: "Kernen en netwerken", banen: "Banen", bouw: "Bouw", "cellen-en-kernen": "Cellen en diepe kernen", stelen: "Kleinehersenstelen",
  ventrikels: "Ventrikels", doorgangen: "Doorgangen", vocht: "Hersenvocht", vliezen: "Vliezen", ruimten: "Ruimten", schotten: "Schotten van de dura",
};
const TAGS: Record<Structuur["gebied"], string[]> = {
  1: ["grote-hersenen"], 2: ["grote-hersenen", "kernen"], 3: ["hersenstam"], 4: ["cerebellum"], 5: ["hersenvocht"], 6: ["hersenvliezen"],
};

const STRUCTUREN = [...GROTE_HERSENEN, ...KERNEN, ...ACHTERHOOFD_EN_VOCHT];
const byKey = new Map(STRUCTUREN.map((s) => [s.key, s]));
const media = unpackMedia(breinMedia as unknown as PackedMedia[]);
const mediaById = new Map(media.map((m) => [m.id, m]));
const names = new Map(STRUCTUREN.map((s) => [`b.${s.key}`, the(s)]));
const SOORT: Record<string, string> = { kwabben: "kwab", windingen: "winding", ventrikels: "holte" };
/** Aanzichten die per kant een eigen beeld-id hebben. */
const VIEW: Record<string, string> = { "brein.midden": "brein.midden.R", "brein.stam": "brein.stam.links" };

function target(s: Structuur): LearningTarget {
  return {
    id: `brein.${s.key.replace(/\./g, "-")}`, buildingId: "brein", regionId: `brein.${s.gebied}`, part: s.part, partTitle: PARTS[s.part], tags: TAGS[s.gebied], side: null,
    nameNl: s.nl, nameLa: s.la, aliases: s.al ?? [], core: true, sourceIds: [...(s.views ? [BODYPARTS_SOURCE.id] : []), OPENSTAX.id, TERMINOLOGIA.id], reviewStatus: "draft",
  };
}

function questions(s: Structuur, i: number): Question[] {
  const tgt = target(s);
  const base = {
    version: 1, buildingId: "brein", targetId: tgt.id, modeId: "02" as const, examReady: true, textOnly: true, sourceIds: [OPENSTAX.id, TERMINOLOGIA.id], reviewStatus: "draft" as const,
    ...(s.views ? {} : { limitation: "Voor deze structuur is nog geen geschikt beeld beschikbaar. Je oefent haar daarom alleen met tekst." }),
  };
  const rivalen = s.rivalen.map((k) => byKey.get(k)!);
  const band = t(s.band);
  const functie = t(s.functie);
  const views = s.views?.map((v) => (v === "brein.kernen.zij" ? `brein.kernen.${i % 2 ? "links" : "rechts"}` : VIEW[v] ?? v));
  return [
    ...atlas({ target: tgt, p: { ...s, views }, prefix: "b.", media: mediaById, soort: SOORT[s.part] ?? "structuur", sourceIds: [BODYPARTS_SOURCE.id, TERMINOLOGIA.id], names }),
    {
      ...base, id: `${tgt.id}.keten`, difficulty: 2, stem: `Leg de verbinding van ${the(s)} naar de functie.`, explanation: `Kenmerkend: ${band}. ${s.waarom}`,
      hint: "Begin met de ligging: waar komt informatie of vocht binnen en waar gaat het naartoe.",
      steps: [chain({
        id: "keten", seed: s.key, prompt: "Verbind de structuur met de ligging of verbinding en die met de functie of betekenis.", explain: `Kenmerkend: ${band}. ${s.waarom}`,
        columns: [
          { good: mark(s), wrong: [] },
          { good: band, wrong: rivalen.map((r) => ({ label: t(r.band), why: `Dit past bij ${the(r)}.` })) },
          { good: functie, wrong: rivalen.map((r) => ({ label: t(r.functie), why: `Dit hoort bij ${the(r)}.` })) },
        ],
      })],
    },
    {
      ...base, id: `${tgt.id}.uitval`, difficulty: 3, stem: `${upper(the(s))}: voorspel de gevolgen van deze verandering.`, context: t(s.uitval.situatie), explanation: s.uitval.waarom,
      steps: [predict({ id: "effect", seed: `${s.key}.effect`, prompt: "Kies per regel: stijgt, daalt of blijft gelijk. Vergelijk met de situatie ervoor.", vars: s.uitval.gevolgen, explain: s.uitval.waarom })],
    },
  ];
}

export const pack: ContentPack = {
  buildingId: "brein", edition: "2027-01-concept", media, sources: [BODYPARTS_SOURCE, OPENSTAX, TERMINOLOGIA],
  targets: STRUCTUREN.map(target), questions: STRUCTUREN.flatMap(questions),
};
