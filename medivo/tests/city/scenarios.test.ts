import { describe, expect, it } from "vitest";
import { scenarios } from "@/app/stad/teststand/scenarios";
import { buyBuilding, buyStatus, upgradeBuilding } from "@/lib/city/actions";
import { gapPlan } from "@/lib/city/advice";
import { buildContentIndex, examReadiness, isPlayable, targetsOf } from "@/lib/city/content";
import { knownTargets } from "@/lib/city/knowledge";
import { autoSpot } from "@/lib/city/map";
import { loadPacks } from "@/lib/city/packs";
import { answerSlot, completeSession, resumeSession, startRound, type Ctx } from "@/lib/city/sessions";
import { solve } from "@/lib/city/solve";
import { childBuildings } from "@/lib/city/catalog";
import { missingBuildings } from "@/lib/city/routes";
import { routes } from "@/lib/city/routes-data";
import type { Save } from "@/lib/city/types";
import { must } from "./helpers";

const content = buildContentIndex(await loadPacks(), "preview");
let n = 0;
const ctx: Ctx = { content, now: "2027-01-04T10:00:00.000Z", id: () => `s${++n}`, seed: () => 99 + n };
const make = (id: string) => scenarios.find((s) => s.id === id)!.create(ctx);
const finish = (save: Save) => {
  const id = save.activeSessionId!;
  let cur = save;
  for (;;) {
    const s = cur.sessions[id];
    const slot = s.slots.find((x) => !s.attempts[x.slotId]);
    if (!slot) return must(completeSession(cur, ctx, id));
    cur = must(answerSlot(cur, ctx, { sessionId: id, slotId: slot.slotId, response: solve(content.questions.get(slot.questionId)!), assisted: false }));
  }
};
const practice = (save: Save, targetIds: string[]) => finish(must(startRound(save, ctx, { type: "oefenen", count: targetIds.length, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds } })));

describe("teststand met de echte inhoud", () => {
  it("alle acht eerste aankopen zijn speelbaar en hebben een route met alleen skelet en dat gebouw", () => {
    const first = childBuildings("skelet").filter((b) => b.rank === 1);
    const playable = first.filter((b) => isPlayable(content, b.id)).map((b) => b.id).sort();
    expect(playable).toEqual(["brein", "cel", "fysio", "gewricht", "organen", "spieren", "stat", "taal"]);
    for (const b of playable) expect(routes.some((r) => !r.testOnly && [...r.requiredBuildings].sort().join() === ["skelet", b].sort().join()), b).toBe(true);
  });
  it("de grote skeletproeve heeft een toetsvraag per bot; de andere proeven tonen hun stand", () => {
    expect(examReadiness(content, "skelet")).toMatchObject({ covered: 206, total: 206, ready: true });
    for (const id of content.packs.keys()) if (id !== "skelet") expect(examReadiness(content, id).ready, id).toBe(false);
  });
  it("195 botten: 780 munten, één bot erbij geeft 220 en opent de kennisroute", () => {
    const s = make("botten-195");
    expect([s.balance, knownTargets(s, content, "skelet").size]).toEqual([780, 195]);
    const known = knownTargets(s, content, "skelet");
    const next = practice(s, [targetsOf(content, "skelet").find((t) => !known.has(t.id))!.id]);
    expect(next.balance).toBe(1000);
    expect(next.rewards.skelet.routeVia).toBe("verspreid");
  });
  it("spaarder: 996 munten zonder proeve; één nieuw bot maakt de aankoop mogelijk", () => {
    const s = make("spaarder-996");
    expect(s.balance).toBe(996);
    expect(s.rewards.skelet.routeAchievedAt).toBeNull();
    expect(buyStatus(s, content, "brein")).toMatchObject({ state: "sparen", missingCoins: 4 });
    expect(gapPlan(s, content, "brein").fresh?.count).toBe(1);
    const known = knownTargets(s, content, "skelet");
    const rich = practice(s, [targetsOf(content, "skelet").find((t) => !known.has(t.id))!.id]);
    const { districtId, tile } = autoSpot(rich, "anatomie");
    expect(must(buyBuilding(rich, ctx, { buildingId: "brein", districtId, tile })).balance).toBe(0);
  });
  it("voltooide proeve: 1.200, gouden vitrine, niveau 5, daarna spieren en museumfase 2", () => {
    const s = make("proeve-klaar");
    expect(s.balance).toBe(1200);
    expect(s.rewards.skelet.perfectExamAt).not.toBeNull();
    expect(s.buildings.skelet.knowledgeLevel).toBe(5);
    const bought = must(buyBuilding(s, ctx, { buildingId: "spieren", ...autoSpot(s, "anatomie") }));
    const up = must(upgradeBuilding(bought, ctx, "skelet", 2));
    expect([up.balance, up.buildings.skelet.activePhase]).toEqual([0, 2]);
  });
  it("proeve gestopt bij 137: niets uitbetaald, zelfde trekking, na inleveren 1.200", () => {
    const s = make("proeve-137");
    expect(s.balance).toBe(0);
    const exam = Object.values(s.sessions)[0];
    expect(Object.keys(exam.attempts)).toHaveLength(136);
    const back = must(resumeSession(JSON.parse(JSON.stringify(s)), ctx, exam.id));
    expect(back.sessions[exam.id].slots).toEqual(exam.slots);
    expect(finish(back).balance).toBe(1200);
  });
  it("de teststad voor de buikroute heeft alle haltes", () => {
    const s = make("buikroute");
    for (const r of routes.filter((x) => x.testOnly)) expect(missingBuildings(s, r)).toEqual([]);
  });
  it("elk scenario bouwt zonder fouten", () => { for (const x of scenarios) expect(x.create(ctx).mode).toBe("preview"); });
});
