import { knownTargets } from "@/lib/city/knowledge";
import { factorOf, MIN_ROUND_FOR_REPEATS } from "@/lib/city/economy";
import type { ContentIndex } from "@/lib/city/content";
import { rng } from "@/lib/city/random";
import { makeSlot, targetsInFilter } from "@/lib/city/selection";
import { startRound, type Ctx } from "@/lib/city/sessions";
import type { Result, RoundFilter, Save, Session } from "@/lib/city/types";

/** Opdrachten met meer dan één handeling over dit begrip. */
const longTasks = (c: ContentIndex, save: Save, filter: RoundFilter, targetId: string) =>
  (c.questionsByTarget.get(targetId) ?? []).filter((q) => q.steps.length > 1 && (!save.settings.textOnly || q.textOnly) && (!filter.modeId || q.modeId === filter.modeId));

export const practicalTargets = (c: ContentIndex, save: Save, filter: RoundFilter) => targetsInFilter(c, filter, save).filter((t) => longTasks(c, save, filter, t.id).length);

/** Praktijkuitdaging: één uitgebreid probleem met meerdere handelingen, over één primair doel. */
export function startPractical(save: Save, ctx: Ctx, filter: RoundFilter): Result {
  const targetIds = practicalTargets(ctx.content, save, filter).map((t) => t.id);
  if (!targetIds.length) return { ok: false, error: "In deze selectie staat nog geen opdracht met meerdere stappen." };
  const r = startRound(save, ctx, { type: "praktijk", count: 1, filter: { ...filter, targetIds } });
  if (!r.ok) return r;
  const s = r.value.sessions[r.value.activeSessionId!];
  const [slot] = s.slots;
  const all = longTasks(ctx.content, save, filter, slot.targetId);
  const last = save.progress[slot.targetId]?.lastQuestionId;
  const [q] = [...all].sort((a, b) => Number(a.id === last) - Number(b.id === last) || b.steps.length - a.steps.length);
  return { ok: true, value: { ...r.value, sessions: { ...r.value.sessions, [s.id]: { ...s, filter, slots: [makeSlot(q, slot.slotId, rng(s.seed))] } } } };
}

/** Goede herhalingen die bij nu afronden niets opleveren, omdat er per gebouw te weinig begrippen beantwoord zijn. */
export function lostRepeats(save: Save, c: ContentIndex, s: Session): { count: number; coins: number } {
  const done = s.slots.filter((x) => !x.isCorrection && s.attempts[x.slotId]);
  const out = { count: 0, coins: 0 };
  if (s.type === "proeve") return out;
  for (const id of new Set(done.map((x) => x.buildingId))) {
    const own = done.filter((x) => x.buildingId === id);
    if (new Set(own.map((x) => x.targetId)).size >= MIN_ROUND_FOR_REPEATS) continue;
    const known = knownTargets(save, c, id);
    const count = new Set(own.filter((x) => s.attempts[x.slotId].verdict === "zelfstandig" && known.has(x.targetId)).map((x) => x.targetId)).size;
    out.count += count;
    out.coins += count * factorOf(id);
  }
  return out;
}
