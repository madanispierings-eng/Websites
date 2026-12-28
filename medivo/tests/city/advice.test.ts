import { describe, expect, it } from "vitest";
import { currentGoal, gapPlan, partScores, search, suggestions, weakestPart } from "@/lib/city/advice";
import { targetsOf } from "@/lib/city/content";
import { startRound } from "@/lib/city/sessions";
import { must, play, practice, world } from "./helpers";

const ids = (w: ReturnType<typeof world>, n: number) => targetsOf(w.content, "skelet").slice(0, n).map((t) => t.id);

describe("advies", () => {
  it("noemt hoogstens drie aankopen en kiest vanzelf een spaardoel", () => {
    const w = world();
    expect(suggestions(w.save, w.content).length).toBeLessThanOrEqual(3);
    expect(currentGoal(w.save, w.content)).toBe("spieren");
    expect(currentGoal({ ...w.save, goalBuildingId: "tumor" }, w.content)).toBe("tumor");
  });
  it("rekent uit hoeveel nieuwe of bekende begrippen genoeg zijn, en noemt herhalen alleen als dat kan", () => {
    const w = world();
    let s = practice(w.save, w.ctx, ids(w, 150));
    s = { ...s, balance: 988 };
    const plan = gapPlan(s, w.content, "spieren");
    expect(plan).toMatchObject({ missing: 12, fresh: { buildingId: "skelet", count: 3 }, repeat: { buildingId: "skelet", count: 12 } });
    const poor = gapPlan({ ...practice(w.save, w.ctx, ids(w, 4)), balance: 988 }, w.content, "spieren");
    expect(poor.repeat).toBeNull();
  });
  it("geeft per onderdeel aantallen en trekt geen conclusie uit één poging", () => {
    const w = world();
    const wrist = targetsOf(w.content, "skelet").filter((t) => t.id.endsWith(".L") && t.regionId === "skelet.4").slice(0, 12);
    const started = must(startRound(w.save, w.ctx, { type: "oefenen", count: 12, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds: wrist.map((t) => t.id) } }));
    const part = wrist.filter((t) => wrist.filter((x) => x.part === t.part).length >= 3)[0].part;
    const done = play(started, w.ctx, started.activeSessionId!, (id) => w.content.targets.get(id)!.part !== part);
    const advice = weakestPart(partScores(done.sessions[started.activeSessionId!], w.content));
    expect(advice?.weak.scope).toBe(`part:skelet:${part}`);
    expect(advice?.weak.correct).toBe(0);
    expect(weakestPart([{ buildingId: "skelet", scope: "x", title: "x", correct: 0, total: 1 }])).toBeNull();
  });
  it("vindt een begrip op naam en springt naar het juiste gebouw", () => {
    const w = world();
    expect(search(w.content, "tibia").targets.map((t) => t.id).sort()).toEqual(["tibia.L", "tibia.R"]);
    expect(search(w.content, "hersen").buildings).toContain("brein");
    expect(search(w.content, "t").targets).toEqual([]);
  });
});
