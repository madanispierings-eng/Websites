import type { ContentIndex } from "@/lib/city/content";
import { normalizeText } from "@/lib/city/evaluate";
import { withLanguage } from "@/lib/city/packs/skelet/language";
import type { Language, LearningTarget, Question } from "@/lib/city/types";

const HET = /(paviljoen|museum|station|atelier|huis|lab|laboratorium|fort|centrum|instituut|forum|filter|hospice|tumorberaad)$/i;
const DE = /(arena|kas|koepel|brug|zaal|centrale|bibliotheek|fabriek|toren|tuin|werkplaats|pomp|serre|hal|bank|apotheek|kliniek|praktijk|kamer|studio|poli|post|care)$/i;
/** Gebouwnaam met lidwoord voor in een zin; vakgebieden zoals Hematologie krijgen er geen. */
export const theBuilding = (title: string) => (HET.test(title) ? `het ${title}` : DE.test(title) ? `de ${title}` : title);

const SIDE = { L: "links", R: "rechts" } as const;
/** Zet de zijde achter de naam, tenzij de naam hem al noemt. */
const withSide = (name: string, side: "L" | "R" | null) =>
  side && !new RegExp(`\\b${SIDE[side]}|linker|rechter|sinist|dext`, "i").test(name) ? `${name}, ${SIDE[side]}` : name;

/** Nederlandse en Latijnse naam in de gekozen taal, zonder zijde. */
const both = (nl: string, la: string, lang: Language) => (lang === "nl" || !la ? nl : lang === "la" ? la : nl.toLowerCase() === la.toLowerCase() ? nl : `${nl} (${la.replace(/^[A-Z](?=[a-z])/, (l) => l.toLowerCase())})`);

export const targetName = (t: Pick<LearningTarget, "nameNl" | "nameLa" | "side">, lang: Language) => withSide(both(t.nameNl, t.nameLa, lang), t.side);

const cache = new WeakMap<ContentIndex, Map<string, LearningTarget>>();
/** Welk begrip hoort bij een vlak op een beeld? Bij het skelet is dat hetzelfde id, elders volgt het uit de opdrachten. */
function regionTargets(c: ContentIndex) {
  let map = cache.get(c);
  if (map) return map;
  map = new Map(c.targets);
  for (const q of c.questions.values()) for (const s of q.steps) {
    if (s.kind !== "hotspot") continue;
    const t = c.targets.get(q.targetId)!;
    for (const id of s.accepted) if (!map.has(id)) map.set(id, t);
  }
  cache.set(c, map);
  return map;
}

export function regionNamer(c: ContentIndex, lang: Language) {
  const map = regionTargets(c);
  return (id: string): string | null => {
    const t = map.get(id);
    return t ? withSide(targetName(t, lang), id.endsWith(".L") ? "L" : id.endsWith(".R") ? "R" : null) : null;
  };
}

/**
 * Opdracht zoals de speler hem ziet. Bij typen staat de naam in de gekozen taal vooraan, want die verschijnt als goed antwoord.
 * Beoordelen gebeurt altijd met de oorspronkelijke antwoorden.
 */
export function localize(q: Question, lang: Language, t?: LearningTarget): Question {
  const task = withLanguage(q, lang);
  if (!t) return task;
  return { ...task, steps: task.steps.map((s) => {
    if (s.kind !== "text") return s;
    const has = (name: string) => s.accepted.some((a) => normalizeText(a) === normalizeText(name));
    const nl = has(t.nameNl), la = has(t.nameLa);
    const first = nl && la ? both(t.nameNl, t.nameLa, lang) : lang === "la" && la ? t.nameLa : lang === "nl" && nl ? t.nameNl : null;
    return first ? { ...s, accepted: [first, ...s.accepted] } : s;
  }) };
}
