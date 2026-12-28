import spierenMedia from "../data/media/spieren.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { ContentPack, LearningTarget, Question } from "../types";
import { ARM } from "./spieren/arm";
import { BEEN } from "./spieren/been";
import { atlas, chain, mark, OPENSTAX, predict, TERMINOLOGIA, the, upper } from "./spieren/kit";
import { ROMP } from "./spieren/romp";
import { t } from "./spieren/termen";
import type { Spier } from "./spieren/type";

const PARTS: Record<string, string> = {
  hals: "Halsspieren", kauwen: "Kauwspieren", mimiek: "Aangezichtsspieren", schoudergordel: "Schoudergordel", wervelkolom: "Wervelkolom",
  borstwand: "Borstwand", ademhaling: "Ademhaling", buikwand: "Buikwand", schouder: "Schouder", rotatorenmanchet: "Rotatorenmanchet", bovenarm: "Bovenarm",
  "onderarm.voor": "Onderarm, buigers", "onderarm.achter": "Onderarm, strekkers", heup: "Heup en bil", "bovenbeen.voor": "Bovenbeen, voorzijde",
  "bovenbeen.binnen": "Bovenbeen, binnenzijde", "bovenbeen.achter": "Bovenbeen, achterzijde", "onderbeen.voor": "Onderbeen, voorzijde", "onderbeen.buiten": "Onderbeen, buitenzijde",
  "kuit.oppervlakkig": "Kuit, oppervlakkig", "kuit.diep": "Kuit, diep",
};
const TAGS: Record<Spier["gebied"], string[]> = { 1: ["hoofd", "hals"], 2: ["rug", "romp"], 3: ["romp"], 4: ["arm"], 5: ["been", "heup"], 6: ["been", "voet"] };

const SPIEREN = [...ROMP, ...ARM, ...BEEN];
const byKey = new Map(SPIEREN.map((s) => [s.key, s]));
const media = unpackMedia(spierenMedia as unknown as PackedMedia[]);
const mediaById = new Map(media.map((m) => [m.id, m]));
const names = new Map(SPIEREN.map((s) => [`m.${s.key}`, the(s)]));
const verloop = (s: Spier) => t(`van ${s.van} naar ${s.naar}`);

function target(s: Spier): LearningTarget {
  return {
    id: `spieren.${s.key.replace(/\./g, "-")}`, buildingId: "spieren", regionId: `spieren.${s.gebied}`, part: s.part, partTitle: PARTS[s.part], tags: TAGS[s.gebied], side: null,
    nameNl: s.nl, nameLa: s.la, aliases: s.al ?? [], core: true, sourceIds: [...(s.views ? [BODYPARTS_SOURCE.id] : []), OPENSTAX.id, TERMINOLOGIA.id], reviewStatus: "draft",
  };
}

function questions(s: Spier): Question[] {
  const tgt = target(s);
  const base = {
    version: 1, buildingId: "spieren", targetId: tgt.id, modeId: "02" as const, examReady: true, textOnly: true, sourceIds: [OPENSTAX.id, TERMINOLOGIA.id], reviewStatus: "draft" as const,
    ...(s.views ? {} : { limitation: "Voor deze spier is nog geen geschikt beeld beschikbaar. Je oefent hem daarom alleen met tekst." }),
  };
  const zenuw = t(s.zenuw);
  const rivalen = s.rivalen.map((k) => byKey.get(k)!);
  const uitlegVerloop = `${upper(the(s))} loopt ${verloop(s)}. ${s.waarom}`;
  const list: Question[] = [
    ...atlas({ target: tgt, p: s, prefix: "m.", media: mediaById, soort: "spier", sourceIds: [BODYPARTS_SOURCE.id, TERMINOLOGIA.id], names }),
    {
      ...base, id: `${tgt.id}.keten`, difficulty: 2, stem: `Bouw de bewegingsketen van ${the(s)}.`, explanation: uitlegVerloop,
      hint: "Kijk eerst welk gewricht tussen de twee aanhechtingen ligt en aan welke kant de spier daar langs loopt.",
      steps: [chain({
        id: "keten", seed: s.key, prompt: "Verbind de spier met zijn verloop en het verloop met de beweging die daarbij hoort.", explain: uitlegVerloop,
        columns: [
          { good: mark(s), wrong: [] },
          { good: verloop(s), wrong: rivalen.map((r) => ({ label: verloop(r), why: `Dit verloop hoort bij ${the(r)}.` })) },
          { good: s.act[0], wrong: s.non.map((label) => ({ label, why: `Deze beweging past niet bij dit verloop. ${s.waarom}` })) },
        ],
      })],
    },
    {
      ...base, id: `${tgt.id}.uitval`, difficulty: 3, stem: `Welke zenuw stuurt ${the(s)} aan, en wat verandert er als die verbinding wegvalt?`,
      explanation: `${upper(the(s))} wordt aangestuurd door ${zenuw}. ${s.waarom}`,
      steps: [
        chain({
          id: "zenuw", seed: `${s.key}.zenuw`, prompt: "Verbind de juiste zenuw met de spier.", explain: `De aansturing komt van ${zenuw}.`,
          columns: [{ good: zenuw, wrong: s.zenuwFout.map((z) => ({ label: t(z) })) }, { good: mark(s), wrong: [] }],
        }),
        predict({
          id: "effect", seed: `${s.key}.effect`, prompt: "Alleen de verbinding met deze spier valt uit. Voorspel per beweging wat er met de kracht gebeurt.",
          vars: [...s.act.map((a): [string, "down"] => [`Kracht: ${a}`, "down"]), ...s.non.map((a): [string, "same"] => [`Kracht: ${a}`, "same"])],
          explain: `${s.waarom} Alleen bewegingen waaraan de spier meedoet verliezen kracht.`,
        }),
      ],
    },
  ];
  if (s.casus) {
    const anders = s.casus.anders.map((k) => byKey.get(k)!);
    list.push({
      ...base, id: `${tgt.id}.casus`, difficulty: 3, stem: "Zoek uit welke spier en welke zenuw bij deze klacht passen.", context: s.casus.klacht,
      explanation: `De klacht past bij ${the(s)}, aangestuurd door ${zenuw}. ${s.waarom}`,
      steps: [chain({
        id: "spoor", seed: `${s.key}.casus`, prompt: "Verbind de klacht met de aangedane spier en die spier met zijn zenuw.", explain: `Denk aan ${the(s)}. ${s.waarom}`,
        columns: [
          { good: "Klacht", wrong: [] },
          { good: mark(s), wrong: anders.map((a) => ({ label: mark(a), why: `Uitval van ${the(a)} verklaart deze klacht niet. ${s.waarom}` })) },
          { good: zenuw, wrong: anders.map((a) => ({ label: t(a.zenuw), why: `Deze zenuw hoort bij ${the(a)}.` })) },
        ],
      })],
    });
  }
  return list;
}

export const pack: ContentPack = {
  buildingId: "spieren", edition: "2027-01-concept", media, sources: [BODYPARTS_SOURCE, OPENSTAX, TERMINOLOGIA],
  targets: SPIEREN.map(target), questions: SPIEREN.flatMap(questions),
};
