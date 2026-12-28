import { describe, expect, it } from "vitest";
import { dossierOf, FACTS, lastReply, rankingOf, talksOf } from "@/components/city/ui/dossier";
import { firstLawn } from "@/components/city/scene/geometry";
import { localize, regionNamer, targetName, theBuilding } from "@/components/city/ui/names";
import { nextActions } from "@/components/city/ui/next";
import { lostRepeats, startPractical } from "@/components/city/ui/rounds";
import { solution } from "@/components/city/task/text";
import { buildContentIndex } from "@/lib/city/content";
import { evaluate } from "@/lib/city/evaluate";
import { decorationProblem } from "@/lib/city/map";
import { loadPacks } from "@/lib/city/packs";
import { advance, answerNode, startRoute } from "@/lib/city/routes";
import { routes } from "@/lib/city/routes-data";
import { answerSlot, startRound } from "@/lib/city/sessions";
import type { Save } from "@/lib/city/types";
import { must, practice, reply, world } from "./helpers";

const real = buildContentIndex(await loadPacks(), "preview");

describe("namen", () => {
  it("noemt bij elk begrip met een zijde links of rechts, dus nooit twee gelijke vakjes", () => {
    for (const lang of ["nl", "la", "beide"] as const) {
      const sided = [...real.targets.values()].filter((t) => t.side);
      expect(sided.length).toBeGreaterThan(100);
      const names = sided.map((t) => `${t.buildingId}:${targetName(t, lang)}`);
      expect(new Set(names).size).toBe(names.length);
    }
    expect(targetName({ nameNl: "kuitbeen", nameLa: "Fibula", side: "R" }, "beide")).toBe("kuitbeen (fibula), rechts");
    expect(regionNamer(real, "la")("fibula.L")).toMatch(/, links$/);
  });
  it("toont foutuitleg en goed antwoord in de gekozen taal", () => {
    let typed = 0;
    for (const q of real.questions.values()) {
      const t = real.targets.get(q.targetId)!;
      for (const lang of ["la", "beide"] as const) {
        const shown = localize(q, lang, t);
        const { checks } = evaluate(localize(q, lang), {});
        expect(JSON.stringify([shown, checks])).not.toMatch(/\[\[[^\]"]*\|/);
        for (const [i, s] of shown.steps.entries()) {
          const orig = q.steps[i];
          if (s.kind !== "text" || orig.kind !== "text" || !orig.accepted.includes(t.nameLa) || !orig.accepted.includes(t.nameNl)) continue;
          typed++;
          expect((solution(s) as { text: string }).text).toContain(t.nameLa);
        }
      }
    }
    expect(typed).toBeGreaterThan(50);
  });
});

describe("ronden", () => {
  it("meldt vooraf welke herhalingen bij vroeg afronden vervallen", () => {
    const { ctx, content, save } = world();
    const ids = ["femur.L", "femur.R", "tibia.L", "tibia.R", "patella.L", "patella.R"];
    const known = practice(save, ctx, ids);
    let cur: Save = must(startRound(known, ctx, { type: "oefenen", count: 6, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds: ids } }));
    const id = cur.activeSessionId!;
    const lost: number[] = [];
    for (const slot of cur.sessions[id].slots) {
      cur = must(answerSlot(cur, ctx, { sessionId: id, slotId: slot.slotId, response: reply(content.questions.get(slot.questionId)!, true), assisted: false }));
      lost.push(lostRepeats(cur, content, cur.sessions[id]).count);
    }
    expect(lost).toEqual([1, 2, 3, 4, 0, 0]);
  });
  it("start een praktijkuitdaging met één opdracht van meerdere stappen, binnen de selectie", () => {
    const { ctx, save } = world();
    const c = { ...ctx, content: real };
    const filter = { buildingIds: ["skelet"], scopes: ["skelet.4"], side: null };
    const s = must(startPractical(save, c, filter));
    const round = s.sessions[s.activeSessionId!];
    expect(round).toMatchObject({ type: "praktijk", filter });
    expect(round.slots).toHaveLength(1);
    expect(real.questions.get(round.slots[0].questionId)!.steps.length).toBeGreaterThan(1);
    expect(real.targets.get(round.slots[0].targetId)!.regionId).toBe("skelet.4");
    expect(startPractical(save, { ...ctx }, filter).ok).toBe(false);
  });
  it("zet het juiste lidwoord voor een gebouw en geen lidwoord voor een vakgebied", () => {
    expect(["Skeletmuseum", "Spierarena", "Medische bibliotheek", "Klinisch laboratorium", "Nierfilter", "Hematologie"].map(theBuilding))
      .toEqual(["het Skeletmuseum", "de Spierarena", "de Medische bibliotheek", "het Klinisch laboratorium", "het Nierfilter", "Hematologie"]);
  });
  it("wijst een nieuwe speler alleen naar het Skeletmuseum", () => {
    const { ctx, content, save } = world();
    const fresh = { ...save, sessions: {}, progress: {} };
    expect(nextActions(fresh, content, ctx.now, null)).toEqual([{ kind: "oefenen", buildingId: "skelet", label: "Begin in het Skeletmuseum" }]);
  });
  it("laat de tegelaanwijzer op een vrij stuk gras beginnen", () => {
    const { save } = world();
    for (const d of ["anatomie", "fundamenten"]) expect(decorationProblem(save, d, firstLawn(save, d))).toBeNull();
    const { tile } = save.buildings.skelet, at = firstLawn(save, "anatomie", { col: tile.col - 1, row: tile.row - 1 });
    expect(at.col < tile.col - 4 || at.row < tile.row - 4 || at.col > tile.col + 2 || at.row > tile.row + 2).toBe(true);
  });
  it("biedt na de eerste ronde altijd een volgende stap aan, met de fouten voorop", () => {
    const { ctx, content, save } = world();
    expect(nextActions(save, content, ctx.now, null).length).toBeGreaterThan(0);
    let cur: Save = must(startRound(save, ctx, { type: "oefenen", count: 5, filter: { buildingIds: ["skelet"], scopes: [], side: null } }));
    const id = cur.activeSessionId!;
    expect(nextActions(cur, content, ctx.now, null)[0]).toMatchObject({ kind: "ronde", sessionId: id });
    cur = { ...practice(save, ctx, ["femur.L"]), progress: { "tibia.L": { ...practice(save, ctx, ["tibia.L"]).progress["tibia.L"], open: true } } };
    const kinds = nextActions(cur, content, ctx.now, null);
    expect(kinds[0]).toMatchObject({ kind: "oefenen", buildingId: "skelet", preset: { kind: "fouten" } });
    expect(kinds.some((a) => a.label.startsWith("Spaar voor"))).toBe(true);
  });
});

describe("route", () => {
  const belly = routes.find((r) => r.routeId === "het-begon-ergens-anders")!;
  it("geeft elk patiëntfeit een label en een herkomst", () => {
    for (const r of routes) for (const v of r.variants) for (const key of Object.keys(v.facts)) expect(FACTS[r.routeId]?.[key]?.label, `${r.routeId}: ${key}`).toBeTruthy();
  });
  it("toont het antwoord van de patiënt, scheidt verteld van vastgesteld en bewaart de eerste rangorde", () => {
    const { ctx, save } = world();
    const run = { ...must(startRoute({ ...save, buildings: Object.fromEntries(belly.requiredBuildings.map((b) => [b, save.buildings.skelet])) }, belly, ctx.now, 0, false)) };
    let cur = must(advance(run, belly, ctx.now, "a"));
    const of = () => cur.routeRuns[belly.routeId];
    expect(lastReply(belly, of())).toBe("Dan begin ik bij gisteravond.");
    expect(dossierOf(belly, of(), "verteld").map((f) => f.label)).toEqual(["Plek waar de pijn begon", "Verloop", "Plek van de pijn nu"]);
    expect(dossierOf(belly, of(), "vastgesteld")).toEqual([]);
    expect(rankingOf(belly, of())).toEqual([]);
    const rank = belly.nodes.rangorde;
    if (rank.kind !== "opdracht") throw new Error("rangorde");
    cur = { ...cur, routeRuns: { [belly.routeId]: { ...of(), nodeId: "rangorde", visited: [...of().visited, "rangorde"] } } };
    cur = must(answerNode(cur, belly, { hypothesen: { kind: "order", order: ["b", "a", "c"] }, gegeven: { kind: "choice", optionId: "b" } }, false));
    expect(lastReply(belly, of())).toBeNull();
    expect(rankingOf(belly, of())[0]).toBe("Een andere of nog onbekende oorzaak");
    cur = must(advance(cur, belly, ctx.now));
    cur = must(advance(cur, belly, ctx.now, "a"));
    expect(dossierOf(belly, of(), "vastgesteld")).toContainEqual({ label: "CRP", value: "42 mg/L" });
    expect(talksOf(belly, of()).map((t) => t.title)).toEqual(["De eerste vraag", "Wat wil je hierna weten?"]);
  });
});
