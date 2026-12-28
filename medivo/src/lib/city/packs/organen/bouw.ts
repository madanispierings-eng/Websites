import { normalizeText } from "../../evaluate";
import type { ChoiceStep, HotspotStep, Media, ModeId, OrderStep, Question, StepKind, TaskStep, TextStep } from "../../types";

/** Label plus de uitleg waarom het niet klopt. */
export type Fout = [label: string, uitleg: string];

/** Eén beste antwoord. De plek van het goede antwoord hangt af van de vraagtekst, zodat optie-id's niets verraden. */
export function kies(id: string, prompt: string, goed: string, fouten: Fout[]): ChoiceStep {
  const plek = [...prompt + goed].reduce((n, c) => n + c.charCodeAt(0), 0) % (fouten.length + 1);
  const rij: [string, string | null][] = fouten.map((f) => [...f]);
  rij.splice(plek, 0, [goed, null]);
  const naam = (i: number) => "abcdef"[i];
  return {
    id, kind: "choice", prompt, accepted: [naam(plek)],
    options: rij.map(([label], i) => ({ id: naam(i), label })),
    errors: Object.fromEntries(rij.flatMap(([, uitleg], i) => (uitleg ? [[naam(i), uitleg]] : []))),
  };
}

export const typ = (id: string, prompt: string, accepted: string[], fout: string): TextStep => ({
  id, kind: "text", prompt, accepted, placeholder: "Nederlandse of Latijnse naam", errors: { "*": fout },
});

const LINKS = /(^| )(links?|linker\w*|sinist\w+)( |$)/;
const RECHTS = /(^| )(rechts?|rechter\w*|dext\w+)( |$)/;
/** Benoemen bij een vaste zijde: een naam met de andere zijde is geen goed antwoord. */
export function typZijde(id: string, prompt: string, namen: string[], fout: string, zijde: "links" | "rechts"): TextStep {
  const anders = (n: string) => (zijde === "links" ? RECHTS : LINKS).test(n);
  return {
    ...typ(id, prompt, namen.filter((n) => !anders(n)), fout),
    errors: { "*": fout, ...Object.fromEntries(namen.filter(anders).map((n) => [normalizeText(n), "De structuur klopt, de zijde niet. Links en rechts gelden vanuit de persoon."])) },
  };
}

/** Vaste volgorde van voren naar achteren, van boven naar beneden, enzovoort. */
export const rijg = (id: string, prompt: string, items: [string, string][], fout: string): OrderStep => ({
  id, kind: "order", prompt, items: items.map(([itemId, label]) => ({ id: itemId, label })), required: items.map(([i]) => i),
  before: items.slice(1).map(([b], i) => [items[i][0], b]), errors: { "*": fout },
});

/** Aanwijzen op beeld, met per ander vlak uitleg over wat er is aangewezen. */
export function maakWijs(media: Media[], naam: (regionId: string) => string | null) {
  const kaal = (r: string) => r.replace(/\.[LR]$/, "");
  return (id: string, prompt: string, mediaId: string, accepted: string[]): HotspotStep => {
    const errors: Record<string, string> = { "*": "Dit is een andere structuur dan gevraagd. Vergelijk ligging en vorm nog eens." };
    for (const { id: r } of media.find((m) => m.id === mediaId)?.regions ?? []) {
      if (accepted.includes(r)) continue;
      const label = naam(kaal(r));
      if (accepted.some((a) => kaal(a) === kaal(r))) errors[r] = "De structuur klopt, maar je koos de andere zijde van de persoon.";
      else if (label) errors[r] = `Je koos ${label}.`;
    }
    return { id, kind: "hotspot", prompt, mediaId, accepted, errors };
  };
}

export interface Extra { mediaId?: string; highlight?: string[]; context?: string; hint?: string; difficulty?: 1 | 2 | 3; examReady?: boolean; limitation?: string; sourceIds?: string[] }

export function maakVraag(buildingId: string, standaardBron: string) {
  return (targetId: string, nr: number, modeId: ModeId, stem: string, steps: TaskStep[], explanation: string, extra: Extra = {}): Question => {
    const beeld = Boolean(extra.mediaId) || steps.some((s) => s.kind === ("hotspot" satisfies StepKind));
    return {
      id: `${targetId}.${nr}`, version: 1, buildingId, targetId, modeId, stem, steps, explanation, difficulty: 2, examReady: true,
      textOnly: !beeld, reviewStatus: "draft", ...extra,
      sourceIds: extra.sourceIds ?? (beeld ? ["bodyparts3d", standaardBron] : [standaardBron]),
    };
  };
}
