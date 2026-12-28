import type { Language, Question } from "../../types";

/**
 * Taalmerkteken voor alle pakketten: `[[Nederlands|Latijn]]` in tekst die de speler leest.
 * nl: "scheenbeen" · la: "tibia" · beide (standaard): "scheenbeen (tibia)".
 * Zijn beide helften gelijk, dan staat de naam er één keer. Een lidwoord in de Latijnse helft
 * (`[[het scheenbeen|de tibia]]`) valt weg in de weergave "beide": "het scheenbeen (tibia)".
 */
const MARK = /\[\[([^|\]]+)\|([^|\]]+)\]\]/g;

export const mark = (nl: string, la: string) => `[[${nl}|${la}]]`;

export function fillLanguage(text: string, lang: Language = "beide"): string {
  return text.replace(MARK, (_, nl: string, la: string) => {
    if (lang === "nl" || nl === la) return nl;
    return lang === "la" ? la : `${nl} (${la.replace(/^(de|het) /, "")})`;
  });
}

function deep<T>(value: T, lang: Language): T {
  if (typeof value === "string") return (value.includes("[[") ? fillLanguage(value, lang) : value) as T;
  if (Array.isArray(value)) return value.map((v) => deep(v, lang)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deep(v, lang)])) as T;
  return value;
}

/** Toont alle namen in stam, opties, feedback en uitleg in de gekozen taal. Sleutels en antwoorden blijven gelijk. */
export const withLanguage = (question: Question, lang: Language): Question => deep(question, lang);
