import type { ClassifyStep, Option, Question } from "../../types";
import { keuze, vraag, type Fout } from "../cel/bouw";

export type Kaart = [tekst: string, vak: string, waarom: string];
export type Kies = { prompt: string; goed: string; fout: Fout[] };
const BRON = ["openstax-ap2e", "openrn-medterm"];
export const BIJ_BEELD = "Nog geen controle van dit beeld door een anatoom";

/** Kaarten in vakken; er zijn altijd vakken die leeg blijven. */
export const vakken = (id: string, prompt: string, kaarten: Kaart[], bins: Option[]): ClassifyStep => ({
  id, kind: "classify", prompt, bins,
  items: kaarten.map(([label], i) => ({ id: `kaart${i + 1}`, label })),
  accepted: Object.fromEntries(kaarten.map(([, vak], i) => [`kaart${i + 1}`, [vak]])),
  errors: Object.fromEntries(kaarten.map(([, , waarom], i) => [`kaart${i + 1}`, waarom])),
});

type Deel = Pick<Question, "stem" | "explanation"> & { niveau?: 1 | 2 | 3; proeve?: boolean };
/** Spelvorm 08: sorteren en daarna het beslissende kenmerk aanwijzen. */
export const sorteer = (doel: string, naam: string, b: Deel & { prompt: string; kaarten: Kaart[]; bins: Option[]; kies?: Kies }): Question => vraag({
  id: `taal.${doel}.${naam}`, targetId: `taal.${doel}`, modeId: "08", stem: b.stem, explanation: b.explanation, difficulty: b.niveau ?? 2, examReady: b.proeve ?? false, sourceIds: BRON,
  steps: [vakken("sorteren", b.prompt, b.kaarten, b.bins), ...(b.kies ? [keuze("kenmerk", doel + naam, b.kies.prompt, b.kies.goed, b.kies.fout)] : [])],
});

/** Spelvorm 01: een term toepassen op gemarkeerde botten; `fout` geeft uitleg per ander bot. */
export const wijsAan = (doel: string, b: Deel & { beeld: string; prompt: string; goed: string; fout: Record<string, string>; kies?: Kies }): Question => vraag({
  id: `taal.${doel}.beeld`, targetId: `taal.${doel}`, modeId: "01", stem: b.stem, explanation: b.explanation, difficulty: b.niveau ?? 2, examReady: b.proeve ?? true, textOnly: false,
  limitation: BIJ_BEELD, sourceIds: [...BRON, "bodyparts3d"],
  steps: [
    { id: "plek", kind: "hotspot", mediaId: b.beeld, prompt: b.prompt, accepted: [b.goed], highlight: [b.goed, ...Object.keys(b.fout)].sort(), errors: { ...b.fout, "*": "Kies een van de gemarkeerde botten en lees eerst hoe het beeld gericht is." } },
    ...(b.kies ? [keuze("term", `${doel}beeld`, b.kies.prompt, b.kies.goed, b.kies.fout)] : []),
  ],
});
