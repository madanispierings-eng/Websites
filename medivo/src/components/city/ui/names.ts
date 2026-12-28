import type { ContentIndex } from "@/lib/city/content";
import { withLanguage } from "@/lib/city/packs/skelet/language";
import type { Language, LearningTarget, Question } from "@/lib/city/types";
import { targetName } from "./parts";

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
const SIDE = { L: "links", R: "rechts" } as const;

export function regionNamer(c: ContentIndex, lang: Language) {
  const map = regionTargets(c);
  return (id: string): string | null => {
    const t = map.get(id);
    if (!t) return null;
    const side = id.endsWith(".L") ? "L" : id.endsWith(".R") ? "R" : null;
    const name = targetName(t, lang);
    return side && !new RegExp(`\\b${SIDE[side]}|linker|rechter|sinist|dext`, "i").test(name) ? `${name}, ${SIDE[side]}` : name;
  };
}
export const localize = (q: Question, lang: Language) => withLanguage(q, lang);
