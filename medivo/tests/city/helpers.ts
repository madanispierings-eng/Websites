import skeleton from "@/lib/city/data/skelet-206.json";
import { getBuilding } from "@/lib/city/catalog";
import { buildContentIndex, type ContentIndex } from "@/lib/city/content";
import { newSave } from "@/lib/city/save";
import { answerSlot, completeSession, startRound, type Ctx } from "@/lib/city/sessions";
import type { ContentPack, LearningTarget, Question, Save, Session, TaskResponse } from "@/lib/city/types";

const REGION: Record<string, number> = { hoofd: 1, wervelkolom: 2, borstkas: 3, arm: 4, bekken: 5, been: 6 };
const source = { id: "test", title: "Testbron" };

const question = (t: LearningTarget, n: number): Question => ({
  id: `${t.id}#${n}`, version: 1, buildingId: t.buildingId, targetId: t.id, modeId: "01", stem: "?", explanation: "Uitleg.", difficulty: 3, examReady: true, textOnly: true,
  sourceIds: ["test"], reviewStatus: "draft",
  steps: [n % 2 ? { id: "a", kind: "choice", prompt: "", options: [{ id: "goed", label: "g" }, { id: "fout", label: "f" }], accepted: ["goed"] } : { id: "a", kind: "text", prompt: "", accepted: ["goed"] }],
});
const target = (buildingId: string, id: string, region: number, extra: Partial<LearningTarget> = {}): LearningTarget => ({
  id, buildingId, regionId: `${buildingId}.${region}`, part: "x", partTitle: "x", tags: [], side: null, nameNl: id, nameLa: id, aliases: [], core: true, sourceIds: ["test"], reviewStatus: "draft", ...extra,
});
const pack = (buildingId: string, targets: LearningTarget[]): ContentPack => ({ buildingId, edition: "test", targets, questions: targets.flatMap((t) => [question(t, 1), question(t, 2)]), media: [], sources: [source] });

export const skeletPack = () => pack("skelet", skeleton.bones.map((b) => target("skelet", b.id, REGION[b.region], { part: b.part, side: b.side as "L" | "R" | null, tags: b.region === "been" ? ["been"] : [] })));
/** Volledig fictief pakket met de echte omvang, om de spelregels van een vak te testen. */
export const fullPack = (id: string, size = getBuilding(id).coreTargets) => pack(id, Array.from({ length: size }, (_, i) => target(id, `${id}-${i}`, 1 + (i % 6))));

export const packs = () => [skeletPack(), fullPack("spieren"), fullPack("brein", 12), fullPack("cel"), fullPack("path"), fullPack("tumor"), fullPack("onco"), fullPack("molonco"), fullPack("complex")];

export function world(extra: ContentPack[] = packs()) {
  const content: ContentIndex = buildContentIndex(extra, "preview");
  let n = 0;
  const ctx: Ctx = { content, now: "2027-01-04T10:00:00.000Z", id: () => `id${++n}`, seed: () => 1234 + n };
  return { content, ctx, save: newSave("preview", "speler", ctx.now) };
}
export function must<T>(r: { ok: true; value: T } | { ok: false; error: string }): T {
  if (!r.ok) throw new Error(r.error);
  return r.value;
}
export function reply(q: Question, ok: boolean): TaskResponse {
  const s = q.steps[0];
  return { a: s.kind === "choice" ? { kind: "choice", optionId: ok ? "goed" : "fout" } : { kind: "text", text: ok ? "goed" : "nee" } };
}
/** Beantwoordt een ronde; `ok` bepaalt per begrip of de eerste poging goed is. */
export function play(save: Save, ctx: Ctx, sessionId: string, ok: (targetId: string, s: Session) => boolean = () => true, fixCorrections = true): Save {
  let cur = save;
  for (let guard = 0; guard < 1000; guard++) {
    const s = cur.sessions[sessionId];
    const slot = s.slots.find((x) => !s.attempts[x.slotId]);
    if (!slot) break;
    const good = slot.isCorrection ? fixCorrections : ok(slot.targetId, s);
    cur = must(answerSlot(cur, ctx, { sessionId, slotId: slot.slotId, response: reply(ctx.content.questions.get(slot.questionId)!, good), assisted: false }));
  }
  return must(completeSession(cur, ctx, sessionId));
}
export function practice(save: Save, ctx: Ctx, targetIds: string[], buildingId = "skelet") {
  const started = must(startRound(save, ctx, { type: "oefenen", count: targetIds.length, filter: { buildingIds: [buildingId], scopes: [], side: null, targetIds } }));
  return play(started, ctx, started.activeSessionId!);
}
