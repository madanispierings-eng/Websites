import type { ChoiceStep, ModeId, Option, Question, TaskStep } from "../../types";

/** Een optie met de uitleg die hoort bij een verkeerde keuze. */
export type Fout = [label: string, waarom: string];

export const vraag = (q: Pick<Question, "id" | "targetId" | "stem" | "steps" | "explanation" | "difficulty" | "sourceIds"> & Partial<Question> & { modeId: ModeId }): Question => ({
  version: 1, buildingId: q.targetId.split(".")[0], examReady: true, textOnly: true, reviewStatus: "draft", ...q,
});

/** Meerkeuzestap met neutrale optie-id's; de plek van het goede antwoord schuift mee met `sleutel`. */
export function keuze(id: string, sleutel: string, prompt: string, goed: string, fout: Fout[]): ChoiceStep {
  const labels: Fout[] = [...fout];
  const plek = [...sleutel + id].reduce((n, c) => n + c.charCodeAt(0), 0) % (fout.length + 1);
  labels.splice(plek, 0, [goed, ""]);
  const naam = (i: number) => String.fromCharCode(97 + i);
  return {
    id, kind: "choice", prompt, accepted: [naam(plek)],
    options: labels.map(([label], i): Option => ({ id: naam(i), label })),
    errors: Object.fromEntries(labels.flatMap(([, waarom], i) => (waarom ? [[naam(i), waarom]] : []))),
  };
}

type Basis = { stem: string; uitleg: string; hint?: string; niveau?: 1 | 2 | 3; proeve?: boolean; context?: string };
const celvraag = (doel: string, vorm: string, modeId: ModeId, b: Basis, steps: TaskStep[], extra: Partial<Question> = {}) => vraag({
  id: `cel.${doel}.${vorm}`, targetId: `cel.${doel}`, modeId, stem: b.stem, context: b.context, hint: b.hint, explanation: b.uitleg,
  difficulty: b.niveau ?? 2, examReady: b.proeve ?? true, sourceIds: ["openstax-ap2e", "alberts-mboc7"], steps, ...extra,
});

/** Processtappen ordenen. Zonder `verplicht` ligt de hele keten vast; anders alleen de genoemde paren. */
export function volgorde(doel: string, b: Basis & { kaarten: [string, string][]; verplicht?: [string, string][]; indringer?: [string, string, string]; prompt?: string }): Question {
  const before = b.verplicht ?? b.kaarten.slice(1).map(([id], i): [string, string] => [b.kaarten[i][0], id]);
  const label = Object.fromEntries(b.kaarten);
  const errors: Record<string, string> = { "*": "De keten klopt nog niet. Loop per kaart na wat er al gebeurd moet zijn." };
  for (const [x, y] of before) errors[`${x}>${y}`] = `Hier breekt de keten. "${label[y]}" komt pas na "${label[x]}".`;
  for (const [id, tekst] of b.kaarten) errors[`mist:${id}`] = `Deze stap ontbreekt nog: "${tekst}".`;
  if (b.indringer) errors[b.indringer[0]] = b.indringer[2];
  return celvraag(doel, "volgorde", "04", b, [{
    id: "keten", kind: "order", before, errors, required: b.kaarten.map(([id]) => id),
    prompt: b.prompt ?? `Leg de kaarten op volgorde, van eerste naar laatste stap.${b.indringer ? " Eén kaart hoort niet in dit proces: laat die liggen." : ""}${b.verplicht ? " Stappen die los van elkaar verlopen mogen in beide volgordes." : ""}`,
    items: [...b.kaarten, ...(b.indringer ? [b.indringer] : [])].map(([id, tekst]) => ({ id, label: tekst })),
  }]);
}

/** Ontbrekende schakel: precies één `?` in de keten. */
export const schakel = (doel: string, b: Basis & { keten: string; goed: string; fout: Fout[] }) =>
  celvraag(doel, "schakel", "04", { ...b, context: `De keten: ${b.keten}.` }, [keuze("schakel", doel, "Welke stap hoort op de plek van het vraagteken?", b.goed, b.fout)]);

/** Voorspellen wat er stroomafwaarts verandert. */
export const voorspel = (doel: string, b: Basis & { gevolgen: [string, string, "up" | "down" | "same", string][] }) =>
  celvraag(doel, "blokkade", "04", b, [{
    id: "gevolg", kind: "predict", prompt: "Voorspel per grootheid: stijgt, daalt of blijft gelijk, vergeleken met de situatie zonder deze verandering.",
    variables: b.gevolgen.map(([id, label]) => ({ id, label })),
    accepted: Object.fromEntries(b.gevolgen.map(([id, , kant]) => [id, [kant]])),
    errors: Object.fromEntries(b.gevolgen.map(([id, , , waarom]) => [id, waarom])),
  }]);

/** Processen en plaatsen verbinden; niet elke plaats wordt gebruikt. */
export const verbind = (doel: string, b: Basis & { links: [string, string][]; rechts: [string, string][]; paren: [string, string][]; prompt: string; fout: string }) =>
  celvraag(doel, "verbinden", "04", b, [{
    id: "verband", kind: "graph", directed: false, prompt: b.prompt, accepted: [b.paren], errors: { "*": b.fout },
    nodes: [...b.links.map(([id, label]) => ({ id, label, column: 0 })), ...b.rechts.map(([id, label]) => ({ id, label, column: 1 }))],
  }]);

/** Beeldbank zonder beeld: eerst het beslissende kenmerk uit de beschrijving, dan de duiding. */
export const preparaat = (doel: string, b: Omit<Basis, "stem"> & { beschrijving: string; stem?: string; kenmerk: string; andere: Fout[]; vraag: string; duiding: string; fout: Fout[] }) =>
  celvraag(doel, "preparaat", "05", { ...b, stem: b.stem ?? "Lees de beschrijving van het preparaat. Kies eerst het beslissende kenmerk en geef daarna je duiding.", context: b.beschrijving }, [
    keuze("kenmerk", doel, "Welk kenmerk uit de beschrijving geeft de doorslag?", b.kenmerk, b.andere),
    keuze("duiding", doel, b.vraag, b.duiding, b.fout),
  ], { limitation: "Nog geen gecontroleerd preparaat beschikbaar" });
