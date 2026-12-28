import { fillLanguage } from "@/lib/city/packs/skelet/language";
import { factsOf, fillFacts, type RouteDefinition } from "@/lib/city/routes";
import type { Language, RouteRun } from "@/lib/city/types";

export interface FactInfo { label: string; unit?: string; source: "verteld" | "vastgesteld" }
const told = (label: string): FactInfo => ({ label, source: "verteld" });
const found = (label: string, unit?: string): FactInfo => ({ label, unit, source: "vastgesteld" });

/** Hoe de patiëntfeiten van de buikroute heten, in welke eenheid, en waar ze vandaan komen. */
const BELLY: Record<string, FactInfo> = {
  begin: told("Plek waar de pijn begon"), beloop: told("Verloop"), nu: told("Plek van de pijn nu"), bijkomend: told("Bijkomende klachten"),
  onderzoek: found("Onderzoek van de buik"), crp: found("CRP", "mg/L"), leukocyten: found("Leukocyten", "× 10⁹/L"), hemoglobine: found("Hemoglobine", "mmol/L"),
  natrium: found("Natrium", "mmol/L"), kreatinine: found("Kreatinine", "µmol/L"), echo: found("Verslag van de echo"),
};
/** Per route; de korte route heeft dezelfde patiënt. */
export const FACTS: Record<string, Record<string, FactInfo>> = { "het-begon-ergens-anders": BELLY, "een-plek-die-verschuift": BELLY };

/** Teksten van een route: eerst de onthulde feiten, dan de gekozen taal. */
export const sayer = (route: RouteDefinition, run: RouteRun, lang: Language) => (text: string) => fillLanguage(fillFacts(text, route, run), lang);

/** Onthulde feiten, gescheiden in wat verteld en wat vastgesteld is, in vaste volgorde. */
export function dossierOf(route: RouteDefinition, run: RouteRun, source: FactInfo["source"]) {
  const values = factsOf(route, run);
  return Object.entries(FACTS[route.routeId] ?? {}).filter(([key, f]) => f.source === source && run.revealedFacts.includes(key))
    .map(([key, f]) => ({ label: f.label, value: f.unit ? `${values[key]} ${f.unit}` : values[key] }));
}

/** Rangordes zonder fout antwoord: daarin legt de speler zijn eigen vermoeden vast. */
export function rankingOf(route: RouteDefinition, run: RouteRun): string[] {
  for (const id of run.visited) {
    const n = route.nodes[id];
    if (n.kind !== "opdracht") continue;
    for (const s of n.task.steps) {
      const r = run.firstChoices[n.objectiveId]?.response[s.id];
      if (s.kind === "order" && !s.before.length && r?.kind === "order") return r.order.flatMap((o) => s.items.find((x) => x.id === o)?.label ?? []);
    }
  }
  return [];
}

/** Keuzes in de gesprekken, in de volgorde waarin ze gemaakt zijn. */
export const talksOf = (route: RouteDefinition, run: RouteRun) => run.log.flatMap((l) => {
  const n = route.nodes[l.nodeId];
  const c = n?.kind === "gesprek" ? n.choices.find((x) => x.id === l.choice) : null;
  return c ? [{ title: n.title, choice: c.label, }] : [];
});

/** Wat de patiënt antwoordde op de keuze die naar deze halte leidde. */
export function lastReply(route: RouteDefinition, run: RouteRun): string | null {
  const last = run.log[run.log.length - 1];
  const n = last && route.nodes[last.nodeId];
  if (n?.kind !== "gesprek") return null;
  const c = n.choices.find((x) => x.id === last.choice);
  return c?.next === run.nodeId ? c.reply ?? null : null;
}
