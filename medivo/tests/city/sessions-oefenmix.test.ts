import { describe, expect, it } from "vitest";
import { exportSave, importSave } from "@/lib/city/save";
import { answerSlot, cancelSession, completeSession, partTally, pauseSession, resumeSession, savePartial, startRound, tickClock } from "@/lib/city/sessions";
import type { RoundFilter, Save, Session } from "@/lib/city/types";
import { must, play, practice, reply, world } from "./helpers";

type World = ReturnType<typeof world>;
const all = (buildingIds: string[], targetIds?: string[]): RoundFilter => ({ buildingIds, scopes: [], side: null, ...(targetIds ? { targetIds } : {}) });
const begin = (w: World, count = 10, clock?: number, save = w.save, filter = all(["skelet"])) => must(startRound(save, w.ctx, { type: "mix", feedback: "achteraf", filter, count, clock }));
const current = (s: Save): Session => s.sessions[s.activeSessionId!];
const own = (w: World, id: string): Save => ({ ...w.save, buildings: { ...w.save.buildings, [id]: { ...w.save.buildings.skelet, buildingId: id } } });
/** Beantwoordt de volgende `n` vragen; `ok` krijgt het volgnummer. */
function answer(w: World, save: Save, id: string, n: number, ok: (i: number) => boolean = () => true): Save {
  let cur = save;
  for (let i = 0; i < n; i++) {
    const s = cur.sessions[id];
    const slot = s.slots.find((x) => !s.attempts[x.slotId])!;
    cur = must(answerSlot(cur, w.ctx, { sessionId: id, slotId: slot.slotId, response: reply(w.content.questions.get(slot.questionId)!, ok(i)), assisted: false }));
  }
  return cur;
}
const reload = (save: Save) => must(importSave(exportSave(save), "preview"));

describe("Oefenmix starten", () => {
  it("kan met één gebouw, een gewone mix niet", () => {
    const w = world();
    expect(current(begin(w))).toMatchObject({ type: "mix", feedback: "achteraf", buildingIds: ["skelet"] });
    expect(current(begin(w)).clock).toBeUndefined();
    expect(startRound(w.save, w.ctx, { type: "mix", filter: all(["skelet"]), count: 10 }).ok).toBe(false);
  });
  it("is alleen voor eigen gebouwen en wordt begrensd door de selectie", () => {
    const w = world();
    expect(startRound(w.save, w.ctx, { type: "mix", feedback: "achteraf", filter: all(["skelet", "cel"]), count: 10 }).ok).toBe(false);
    expect(current(begin(w, 40, undefined, w.save, all(["skelet"], ["tibia.L", "tibia.R", "femur.L"]))).slots).toHaveLength(3);
  });
  it("verdeelt gelijk over de gebouwen en zet de vragen door elkaar", () => {
    const w = world();
    const slots = current(begin(w, 20, undefined, own(w, "cel"), all(["skelet", "cel"]))).slots.map((x) => x.buildingId);
    expect(slots.filter((b) => b === "cel")).toHaveLength(10);
    expect(new Set(slots.slice(0, 10)).size).toBe(2);
    expect(new Set(slots.slice(10)).size).toBe(2);
  });
  it("weigert een klok of uitslag achteraf bij andere rondes, en een onmogelijke klok", () => {
    const w = world();
    const base = { filter: all(["skelet"]), count: 10 };
    expect(startRound(w.save, w.ctx, { ...base, type: "oefenen", clock: 10 }).ok).toBe(false);
    expect(startRound(w.save, w.ctx, { ...base, type: "oefenen", feedback: "achteraf" }).ok).toBe(false);
    for (const clock of [0, -1, 1.5, NaN, 181]) expect(startRound(w.save, w.ctx, { ...base, type: "mix", feedback: "achteraf", clock }).ok).toBe(false);
  });
});

describe("Oefenmix spelen", () => {
  it("geeft na een fout geen herkansing en past de voortgang pas bij inleveren aan", () => {
    const w = world();
    let s = begin(w);
    const id = s.activeSessionId!;
    s = answer(w, s, id, 10, (i) => i > 3);
    expect(s.sessions[id].slots).toHaveLength(10);
    expect(s.progress).toEqual({});
    expect(s.balance).toBe(0);
    s = must(completeSession(s, w.ctx, id));
    expect(s.sessions[id].result).toMatchObject({ correct: 6, total: 10, unanswered: 0, recovered: 0, assisted: 0, coins: 24, perfectExam: false });
    expect(Object.values(s.progress).filter((p) => p.open)).toHaveLength(4);
  });
  it("weigert hulp, ook in een tussenstand", () => {
    const w = world();
    const s = begin(w);
    const { id, slots: [slot] } = current(s);
    const response = reply(w.content.questions.get(slot.questionId)!, true);
    expect(answerSlot(s, w.ctx, { sessionId: id, slotId: slot.slotId, response, assisted: true }).ok).toBe(false);
    expect(savePartial(s, w.ctx, id, { slotId: slot.slotId, response, lockedSteps: [], assisted: true }).ok).toBe(false);
  });
  it("betaalt precies als een gewone ronde, één keer, en nooit een proevebonus", () => {
    const w = world();
    const known = w.content.packs.get("skelet")!.targets.slice(0, 10).map((t) => t.id);
    const base = practice(w.save, w.ctx, known.slice(0, 5));
    const filter = all(["skelet"], known);
    const plain = must(startRound(base, w.ctx, { type: "oefenen", filter, count: 10 }));
    const usual = play(plain, w.ctx, plain.activeSessionId!);
    const mix = begin(w, 10, 10, base, filter);
    const id = mix.activeSessionId!;
    const done = play(mix, w.ctx, id);
    expect(done.balance).toBe(usual.balance);
    expect(done.balance - base.balance).toBe(5 * 4 + 5);
    expect(done.rewards.skelet).toEqual(usual.rewards.skelet);
    expect(done.rewards.skelet.bestExam).toBeNull();
    expect(must(completeSession(done, w.ctx, id))).toBe(done);
    expect(must(tickClock(done, w.ctx, id, 0))).toBe(done);
    expect(answerSlot(done, w.ctx, { sessionId: id, slotId: "x", response: {}, assisted: false }).ok).toBe(false);
  });
  it("alle 206 goed blijft een gewone ronde: wel de kennisroute, geen gouden vitrine", () => {
    const w = world();
    const s = begin(w, 206);
    const done = play(s, w.ctx, s.activeSessionId!);
    expect(done.rewards.skelet).toMatchObject({ perfectExamAt: null, bestExam: null, routeVia: "verspreid" });
  });
  it("weggooien betaalt niets", () => {
    const w = world();
    const s = begin(w);
    const id = s.activeSessionId!;
    const gone = must(cancelSession(answer(w, s, id, 4), w.ctx, id));
    expect(gone.balance).toBe(0);
    expect(completeSession(gone, w.ctx, id).ok).toBe(false);
  });
  it("telt eerder ingeleverde vragen als niet beantwoord en laat hun voortgang met rust", () => {
    const w = world();
    let s = begin(w);
    const id = s.activeSessionId!;
    expect(completeSession(s, w.ctx, id).ok).toBe(false);
    s = must(completeSession(answer(w, s, id, 6, (i) => i > 0), w.ctx, id));
    expect(s.sessions[id].result).toMatchObject({ correct: 5, total: 10, unanswered: 4 });
    expect(Object.keys(s.progress)).toHaveLength(6);
  });
  it("splitst de uitslag uit per onderdeel, met niet beantwoord apart", () => {
    const w = world();
    let s = begin(w, 20, undefined, own(w, "cel"), all(["skelet", "cel"]));
    const id = s.activeSessionId!;
    s = must(completeSession(answer(w, s, id, 12, (i) => i % 2 === 0), w.ctx, id));
    const tally = partTally(s.sessions[id], w.content);
    const sum = (k: "correct" | "unanswered" | "total") => tally.reduce((n, p) => n + p[k], 0);
    expect([sum("correct"), sum("unanswered"), sum("total")]).toEqual([6, 8, 20]);
    expect(tally.filter((p) => p.buildingId === "cel").reduce((n, p) => n + p.total, 0)).toBe(10);
    expect(tally.at(-1)!.buildingId).toBe("cel");
  });
});

describe("klok van de Oefenmix", () => {
  it("telt alleen gemelde tijd: een gesloten pagina kost niets", () => {
    const w = world();
    let s = begin(w, 10, 5);
    const id = s.activeSessionId!;
    s = must(tickClock(s, w.ctx, id, 200_000));
    s = must(pauseSession(answer(w, s, id, 3), w.ctx, id));
    const later = { ...w.ctx, now: "2027-01-09T10:00:00.000Z" };
    s = must(resumeSession(reload(s), later, id));
    expect(s.sessions[id].clock).toEqual({ minutes: 5, leftMs: 200_000 });
    expect(Object.keys(s.sessions[id].attempts)).toHaveLength(3);
  });
  it("loopt nooit terug, ook niet als een tweede tabblad achterloopt", () => {
    const w = world();
    const s = must(tickClock(begin(w, 10, 5), w.ctx, "id1", 100_000));
    const id = s.activeSessionId!;
    const low = must(tickClock(s, w.ctx, id, 90_000));
    expect(must(tickClock(low, w.ctx, id, 250_000))).toBe(low);
    expect(must(tickClock(low, w.ctx, id, NaN))).toBe(low);
    expect(low.sessions[id].clock!.leftMs).toBe(90_000);
  });
  it("levert op nul in, betaalt één keer en telt een half antwoord niet als fout", () => {
    const w = world();
    let s = begin(w, 10, 5);
    const id = s.activeSessionId!;
    s = answer(w, s, id, 6);
    const half = s.sessions[id].slots[6];
    s = must(savePartial(s, w.ctx, id, { slotId: half.slotId, response: reply(w.content.questions.get(half.questionId)!, false), lockedSteps: [], assisted: false }));
    const done = must(tickClock(s, w.ctx, id, 0));
    expect(done.sessions[id]).toMatchObject({ status: "ingeleverd", partial: null, result: { correct: 6, total: 10, unanswered: 4, coins: 24 } });
    expect(done.activeSessionId).toBeNull();
    expect(done.progress[half.targetId]).toBeUndefined();
    expect(done.balance).toBe(24);
    expect(must(tickClock(done, w.ctx, id, 0))).toBe(done);
    expect(must(completeSession(done, w.ctx, id))).toBe(done);
    expect(reload(done)).toEqual(done);
  });
  it("kan aflopen zonder één antwoord, zonder munten en zonder gevolgen", () => {
    const w = world();
    const s = begin(w, 10, 5);
    const done = must(tickClock(s, w.ctx, s.activeSessionId!, 0));
    expect(done.sessions[s.activeSessionId!].result).toMatchObject({ correct: 0, total: 10, unanswered: 10, coins: 0, payouts: [] });
    expect([done.balance, done.progress, done.ledger]).toEqual([0, {}, []]);
  });
  it("neemt na afloop geen antwoord meer aan", () => {
    const w = world();
    const s = begin(w, 10, 5);
    const session = current(s);
    const empty: Save = { ...s, sessions: { [session.id]: { ...session, clock: { minutes: 5, leftMs: 0 } } } };
    expect(answerSlot(empty, w.ctx, { sessionId: session.id, slotId: session.slots[0].slotId, response: {}, assisted: false }).ok).toBe(false);
    expect(must(tickClock(empty, w.ctx, session.id, 0)).sessions[session.id].status).toBe("ingeleverd");
  });
});

describe("Oefenmix bewaren", () => {
  it("komt halverwege heel terug en betaalt dan hetzelfde", () => {
    const w = world();
    const start = begin(w, 10, 5);
    const id = start.activeSessionId!;
    const half = answer(w, start, id, 5);
    expect(reload(half)).toEqual(half);
    expect(play(reload(half), w.ctx, id)).toEqual(play(half, w.ctx, id));
  });
  it("laat oude rondes zonder deze velden geldig en weigert een kloppend gemaakte", () => {
    const w = world();
    const old = practice(w.save, w.ctx, ["tibia.L", "tibia.R"]);
    expect(reload(old)).toEqual(old);
    expect(Object.values(old.sessions)[0]).not.toHaveProperty("feedback");
    expect(Object.values(old.sessions)[0].result).not.toHaveProperty("unanswered");
    const s = begin(w, 10, 5);
    const x = current(s);
    const bad = (change: object) => importSave(exportSave({ ...s, sessions: { [x.id]: { ...x, ...change } } }), "preview").ok;
    expect(bad({})).toBe(true);
    expect(bad({ clock: { minutes: 5, leftMs: 300_001 } })).toBe(false);
    expect(bad({ feedback: undefined })).toBe(false);
    expect(bad({ type: "proeve" })).toBe(false);
    expect(bad({ slots: x.slots.map((slot) => ({ ...slot, isCorrection: true })) })).toBe(false);
  });
});
