import { describe, expect, it } from "vitest";
import skeleton from "@/lib/city/data/skelet-206.json";
import { buyBuilding, moveBuilding, placeDecoration, upgradeBuilding } from "@/lib/city/actions";
import { ancestry, buildings, districts, validateCatalog } from "@/lib/city/catalog";
import { buildContentIndex, regionTotals } from "@/lib/city/content";
import { knowledgeEntitlement, priceOf, rewardTarget } from "@/lib/city/economy";
import { knownTargets } from "@/lib/city/knowledge";
import { allLayouts, buildSpots, decorationProblem, freeSpots, layoutOf, project, screenToWorld, tileAt, unproject, worldToScreen } from "@/lib/city/map";
import { exportSave, importSave } from "@/lib/city/save";
import { targetsInFilter } from "@/lib/city/selection";
import { answerSlot, completeSession, pauseSession, resumeSession, startExam, startRound } from "@/lib/city/sessions";
import { fullPack, must, packs, play, practice, reply, skeletPack, world } from "./helpers";

const ids = skeleton.bones.map((b) => b.id);
const exam = (w: ReturnType<typeof world>, wrong: string[], save = w.save) => {
  const s = must(startExam(save, w.ctx, "skelet"));
  return play(s, w.ctx, s.activeSessionId!, (t) => !wrong.includes(t));
};

describe("catalogus", () => {
  it("heeft 109 gebouwen, 12 wijken, 654 gebieden en geen fouten", () => {
    expect(validateCatalog()).toEqual([]);
    expect(new Set(buildings.map((b) => b.id)).size).toBe(109);
    expect(districts).toHaveLength(12);
    expect(buildings.flatMap((b) => b.regions)).toHaveLength(654);
    expect(new Set(buildings.flatMap((b) => b.regions.map((r) => r.id))).size).toBe(654);
    for (const b of buildings) expect(new Set(b.modes).size).toBe(2);
  });
  it("voorbeeldroute kost 31.000 en levert perfect 37.200 op", () => {
    const chain = ancestry("complex");
    expect(chain).toEqual(["skelet", "cel", "path", "tumor", "onco", "molonco", "complex"]);
    expect(chain.reduce((n, id) => n + priceOf(id), 0)).toBe(31_000);
    expect(chain.slice(0, -1).reduce((n, id) => n + knowledgeEntitlement(id, buildings.find((b) => b.id === id)!.coreTargets, true), 0)).toBe(37_200);
  });
  it("een perfecte eerste proeve betaalt altijd het goedkoopste vervolggebouw", () => {
    for (const b of buildings) {
      const kids = buildings.filter((k) => k.parentId === b.id);
      if (!kids.length) continue;
      const cheapest = Math.min(...kids.map((k) => priceOf(k.id)));
      expect(knowledgeEntitlement(b.id, b.threshold, true), b.id).toBeGreaterThanOrEqual(cheapest);
      if (b.id !== "skelet") expect(rewardTarget(b.id)).toBeGreaterThanOrEqual(cheapest);
    }
  });
  it("kennisrecht daalt nooit bij een extra begrip", () => {
    for (const b of buildings) for (let k = 1, prev = 0; k <= b.coreTargets; k++) {
      const now = knowledgeEntitlement(b.id, k, k >= b.threshold);
      expect(now).toBeGreaterThanOrEqual(prev);
      prev = now;
    }
  });
});

describe("skeletinventaris", () => {
  it("telt 206 botten met de juiste minima", () => {
    const { content } = world();
    expect(ids).toHaveLength(206);
    expect(regionTotals(content, "skelet").map((r) => [r.total, r.minimum])).toEqual([[29, 24], [26, 21], [25, 20], [64, 52], [2, 2], [60, 48]]);
  });
  it("been is exact 60, per zijde 30, en één voet 26", () => {
    const { content } = world();
    const f = { buildingIds: ["skelet"], scopes: ["skelet.6"], side: null };
    const n = (x: object) => targetsInFilter(content, { ...f, scopes: [...f.scopes], ...x }).length;
    expect(n({})).toBe(60);
    expect(n({ side: "L" })).toBe(30);
    expect(n({ side: "R", scopes: ["part:skelet:voet"] })).toBe(26);
    expect(n({ scopes: ["skelet.6", "tag:been"] })).toBe(60);
    expect(n({ scopes: ["skelet.5", "skelet.6"] })).toBe(62);
  });
});

describe("twee routes in het museum", () => {
  it("20/20 geeft 80 munten en geen aankoop; dezelfde 20 nog eens geeft 100", () => {
    const w = world();
    let s = practice(w.save, w.ctx, ids.slice(0, 20));
    expect(s.balance).toBe(80);
    expect(knownTargets(s, w.content, "skelet").size).toBe(20);
    expect(buyBuilding(s, w.ctx, { buildingId: "spieren", districtId: "anatomie", tile: layoutOf("anatomie").plots[0] }).ok).toBe(false);
    s = practice(s, w.ctx, ids.slice(0, 20));
    expect(s.balance).toBe(100);
    expect(knownTargets(s, w.content, "skelet").size).toBe(20);
  });
  it("links en rechts tellen apart", () => {
    const w = world();
    let s = practice(w.save, w.ctx, ["tibia.L"]);
    expect([...knownTargets(s, w.content, "skelet")]).toEqual(["tibia.L"]);
    s = practice(s, w.ctx, ["tibia.L"]);
    expect(s.balance).toBe(4);
  });
  it("perfecte proeve: 206 unieke opdrachten, één keer 1.200, niveau 5 en gouden vitrine", () => {
    const w = world();
    const s = exam(w, []);
    const session = Object.values(s.sessions)[0];
    expect(new Set(session.slots.map((x) => x.targetId)).size).toBe(206);
    expect(s.balance).toBe(1200);
    expect(s.buildings.skelet.knowledgeLevel).toBe(5);
    expect(s.rewards.skelet.perfectExamAt).not.toBeNull();
    expect(s.rewards.skelet.routeVia).toBe("proeve");
    expect(must(completeSession(s, w.ctx, session.id))).toBe(s);
    expect(exam(w, [], s).balance).toBe(1200);
    const plain = session.slots.filter((x) => w.content.questions.get(x.questionId)!.steps[0].kind === "choice").length;
    expect(plain / 206).toBeLessThanOrEqual(0.4);
  });
  it.each([
    ["195 goed", 11, 780, false], ["196 goed met spreiding", 10, 1000, true],
  ])("%s", (_, wrong, coins, route) => {
    const w = world();
    // Fouten verspreid over de grote gebieden, zodat elk minimum gehaald blijft.
    const miss = [...ids.filter((i) => i.startsWith("hand")).slice(0, 6), ...ids.filter((i) => i.startsWith("voet")).slice(0, 5)].slice(0, wrong as number);
    const s = exam(w, miss);
    expect(s.balance).toBe(coins);
    expect(Boolean(s.rewards.skelet.routeAchievedAt)).toBe(route);
  });
  it("beide heupbeenderen fout: 784; één heupbeen fout: 820; nooit de spreidingsbonus", () => {
    const w = world();
    const miss = ["coxae.L", "coxae.R", ...ids.filter((i) => i.startsWith("hand")).slice(0, 8)];
    expect(exam(w, miss).balance).toBe(784);
    const one = exam(w, ["coxae.R"]);
    expect(one.balance).toBe(820);
    expect(one.rewards.skelet.routeAchievedAt).toBeNull();
    expect(practice(one, w.ctx, ["coxae.R"]).balance).toBe(1200);
  });
  it("150 botten en 400 herhalingen geven 1.000: kopen zonder proeve", () => {
    const w = world();
    let s = practice(w.save, w.ctx, ids.slice(0, 150));
    expect(s.balance).toBe(600);
    for (let i = 0; i < 20; i++) s = practice(s, w.ctx, ids.slice(0, 20));
    expect(s.balance).toBe(1000);
    expect(must(buyBuilding(s, w.ctx, { buildingId: "spieren", districtId: "anatomie", tile: layoutOf("anatomie").plots[0] })).balance).toBe(0);
  });
  it("alleen dezelfde 20: na de eerste ronde nog 46 perfecte rondes", () => {
    const w = world();
    let s = practice(w.save, w.ctx, ids.slice(0, 20));
    let rounds = 0;
    while (s.balance < 1000) { s = practice(s, w.ctx, ids.slice(0, 20)); rounds++; }
    expect(rounds).toBe(46);
  });
  it("verspreid geleerd haalt dezelfde mijlpaal en daarna komt er nooit meer dan 1.200 kennisrecht", () => {
    const w = world();
    const late = [...ids.filter((i) => i.startsWith("hand")).slice(0, 5), ...ids.filter((i) => i.startsWith("voet")).slice(0, 5)];
    let s = practice(w.save, w.ctx, ids.filter((i) => !late.includes(i)));
    expect(s.balance).toBe(1000);
    expect(s.rewards.skelet.routeVia).toBe("verspreid");
    s = exam(w, [], s);
    expect(s.balance).toBe(1200);
    expect(s.rewards.skelet.paidKnowledgeEntitlement).toBe(1200);
  });
  it("vult precies één keer aan tot 1.000 als versieringen de eerste aankoop blokkeren", () => {
    const w = world();
    const late = ids.filter((i) => i.startsWith("hand")).slice(0, 10);
    let s = practice(w.save, w.ctx, ids.filter((i) => !late.includes(i)).slice(0, 195));
    expect(s.balance).toBe(780);
    let spent = 0;
    for (let row = 0; row < 24 && spent < 3; row++) for (let col = 0; col < 24 && spent < 3; col++) if (!decorationProblem(s, "anatomie", { col, row })) {
      s = must(placeDecoration(s, w.ctx, { kind: "fontein", districtId: "anatomie", tile: { col, row } }));
      spent++;
    }
    expect(s.balance).toBe(30);
    s = practice(s, w.ctx, ids.filter((i) => !s.progress[i]).slice(0, 1));
    expect(s.balance).toBe(1000);
    expect(s.firstPurchaseTopUpUsed).toBe(true);
    s = practice(s, w.ctx, ids.filter((i) => !s.progress[i]).slice(0, 1));
    expect(s.balance).toBe(1004);
  });
});

describe("rondes", () => {
  it("bewaart een proeve bij vraag 137 met dezelfde trekking en zonder tussentijdse betaling", () => {
    const w = world();
    let s = must(startExam(w.save, w.ctx, "skelet"));
    const id = s.activeSessionId!;
    for (let i = 0; i < 137; i++) {
      const slot = s.sessions[id].slots[i];
      s = must(answerSlot(s, w.ctx, { sessionId: id, slotId: slot.slotId, response: reply(w.content.questions.get(slot.questionId)!, i % 3 > 0), assisted: false }));
    }
    const before = s.sessions[id];
    expect(s.balance).toBe(0);
    expect(completeSession(s, w.ctx, id).ok).toBe(false);
    s = must(pauseSession(s, w.ctx, id));
    const reloaded = must(importSave(exportSave(s), "preview"));
    s = must(startExam(reloaded, w.ctx, "skelet"));
    expect(s.activeSessionId).toBe(id);
    expect(s.sessions[id].slots).toEqual(before.slots);
    expect(s.sessions[id].attempts).toEqual(before.attempts);
    expect(s.sessions[id].cursor).toBe(137);
    expect(must(resumeSession(s, w.ctx, id)).sessions[id].slots).toHaveLength(206);
  });
  it("een tweede inzending verandert niets en hulp telt niet", () => {
    const w = world();
    let s = must(startRound(w.save, w.ctx, { type: "oefenen", count: 5, filter: { buildingIds: ["skelet"], scopes: [], side: null } }));
    const id = s.activeSessionId!;
    const [a, b] = s.sessions[id].slots;
    const q = (x: typeof a) => w.content.questions.get(x.questionId)!;
    s = must(answerSlot(s, w.ctx, { sessionId: id, slotId: a.slotId, response: reply(q(a), true), assisted: true }));
    expect(must(answerSlot(s, w.ctx, { sessionId: id, slotId: a.slotId, response: reply(q(a), true), assisted: false }))).toBe(s);
    s = must(answerSlot(s, w.ctx, { sessionId: id, slotId: b.slotId, response: reply(q(b), true), assisted: false }));
    s = must(completeSession(s, w.ctx, id));
    expect(s.balance).toBe(4);
  });
  it("een fout komt na twee tot vier andere vragen terug en telt buiten de score", () => {
    const w = world();
    let s = must(startRound(w.save, w.ctx, { type: "oefenen", count: 10, filter: { buildingIds: ["skelet"], scopes: ["skelet.6"], side: null } }));
    const id = s.activeSessionId!;
    const first = s.sessions[id].slots[0];
    s = must(answerSlot(s, w.ctx, { sessionId: id, slotId: first.slotId, response: reply(w.content.questions.get(first.questionId)!, false), assisted: false }));
    const at = s.sessions[id].slots.findIndex((x) => x.isCorrection);
    expect(at).toBeGreaterThanOrEqual(3);
    expect(at).toBeLessThanOrEqual(5);
    expect(s.sessions[id].slots[at].questionId).not.toBe(first.questionId);
    s = play(s, w.ctx, id);
    expect(s.sessions[id].result).toMatchObject({ correct: 9, total: 10, recovered: 1, stillWrong: 0, coins: 36 });
    expect(s.progress[first.targetId]).toMatchObject({ firstIndependentSuccessAt: null, open: true });
  });
  it("vakken met een gedeeltelijke inventaris geven nooit een kennisroute", () => {
    const w = world([skeletPack(), fullPack("brein", 12)]);
    expect(startExam({ ...w.save, buildings: { ...w.save.buildings, brein: { ...w.save.buildings.skelet, buildingId: "brein" } } }, w.ctx, "brein").ok).toBe(false);
  });
});

describe("stad", () => {
  const rich = (w: ReturnType<typeof world>) => exam(w, []);
  it("na een perfecte start: kopen, verbouwen, saldo 0", () => {
    const w = world();
    let s = rich(w);
    s = must(buyBuilding(s, w.ctx, { buildingId: "spieren", districtId: "anatomie", tile: layoutOf("anatomie").plots[3] }));
    expect(s.balance).toBe(200);
    s = must(upgradeBuilding(s, w.ctx, "skelet", 2));
    expect(s.balance).toBe(0);
    expect(s.buildings.skelet.purchasedPhase).toBe(2);
    expect(must(upgradeBuilding(s, w.ctx, "skelet", 2))).toBe(s);
    const round = must(startRound(s, w.ctx, { type: "oefenen", count: 5, filter: { buildingIds: ["spieren"], scopes: [], side: null } }));
    expect(round.sessions[round.activeSessionId!].slots).toHaveLength(5);
  });
  it("dubbele tik, bezette kavel, te weinig geld of ontbrekende ouder verandert niets", () => {
    const w = world();
    const s = rich(w);
    const plot = layoutOf("anatomie").plots[0];
    const bought = must(buyBuilding(s, w.ctx, { buildingId: "spieren", districtId: "anatomie", tile: plot }));
    expect(buyBuilding(bought, w.ctx, { buildingId: "spieren", districtId: "anatomie", tile: layoutOf("anatomie").plots[1] }).ok).toBe(false);
    expect(buyBuilding(s, w.ctx, { buildingId: "spieren", districtId: "anatomie", tile: s.buildings.skelet.tile }).ok).toBe(false);
    expect(buyBuilding(s, w.ctx, { buildingId: "path", districtId: "ziekte", tile: layoutOf("ziekte").plots[0] }).ok).toBe(false);
    expect(buyBuilding(s, w.ctx, { buildingId: "hart", districtId: "anatomie", tile: plot }).ok).toBe(false);
    expect(s.balance).toBe(1200);
  });
  it("verplaatsen bewaart kennis, fase en stijl", () => {
    const w = world();
    const s = must(upgradeBuilding(rich(w), w.ctx, "skelet", 2));
    const moved = must(moveBuilding(s, { buildingId: "skelet", districtId: "anatomie", tile: layoutOf("anatomie").plots[5] }));
    expect({ ...moved.buildings.skelet, tile: null }).toEqual({ ...s.buildings.skelet, tile: null });
    expect(moved.progress).toBe(s.progress);
    expect(freeSpots(moved, "anatomie")).toHaveLength(16);
  });
  it("een nieuwe editie bewaart niveau en uitbetaald recht", () => {
    const w = world();
    const s = rich(w);
    const next = buildContentIndex([{ ...packs()[0], edition: "nieuw" }], "preview");
    const again = practice(s, { ...w.ctx, content: next }, ids.slice(0, 3));
    expect(again.balance).toBe(1200);
    expect(again.buildings.skelet.knowledgeLevel).toBe(5);
  });
  it("export en import geven dezelfde stad; geknoeid saldo wordt geweigerd", () => {
    const w = world();
    const s = rich(w);
    expect(must(importSave(exportSave(s), "preview"))).toEqual(s);
    expect(importSave(exportSave(s), "published").ok).toBe(false);
    expect(importSave(exportSave({ ...s, balance: 99_999 }), "preview").ok).toBe(false);
    expect(importSave("{", "preview").ok).toBe(false);
  });
});

describe("kaart", () => {
  it("elke wijk heeft 24×24 tegels, 16 kavels aan een aaneengesloten weg en geen kale rand", () => {
    for (const l of allLayouts()) {
      expect(l.grid).toHaveLength(24);
      for (const row of l.grid) expect(row, l.id).toHaveLength(24);
      expect(l.plots, l.id).toHaveLength(16);
      const isRoad = (c: number, r: number) => "rbpq".includes(tileAt(l.id, { col: c, row: r }) ?? "x");
      const start = l.grid.flatMap((row, r) => [...row].map((ch, c) => ({ ch, c, r }))).find((x) => x.ch === "r")!;
      const seen = new Set([`${start.c}:${start.r}`]);
      const queue = [[start.c, start.r]];
      while (queue.length) {
        const [c, r] = queue.pop()!;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const key = `${c + dc}:${r + dr}`;
          if (!seen.has(key) && isRoad(c + dc, r + dr)) { seen.add(key); queue.push([c + dc, r + dr]); }
        }
      }
      for (const p of buildSpots(l.id)) {
        const mark = l.museum === p ? "M" : "P";
        for (let i = 0; i < 9; i++) expect(tileAt(l.id, { col: p.col + (i % 3), row: p.row + Math.floor(i / 3) }), `${l.id} ${p.col}:${p.row}`).toBe(mark);
        const edge = [0, 1, 2].flatMap((i) => [[p.col + i, p.row - 1], [p.col + i, p.row + 3], [p.col - 1, p.row + i], [p.col + 3, p.row + i]]);
        expect(edge.some(([c, r]) => seen.has(`${c}:${r}`)), `${l.id} ${p.col}:${p.row} ligt niet aan de weg`).toBe(true);
      }
    }
  });
  it("projectie en camera zijn precies omkeerbaar", () => {
    const cam = { x: 120, y: -40, zoom: 1.7 };
    const p = project(7.25, 13.5);
    const s = worldToScreen(cam, p.x, p.y);
    const back = screenToWorld(cam, s.x, s.y);
    const t = unproject(back.x, back.y);
    expect(t.col).toBeCloseTo(7.25, 9);
    expect(t.row).toBeCloseTo(13.5, 9);
  });
});
