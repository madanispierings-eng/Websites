import { describe, expect, it } from "vitest";
import { restAfter, tempo } from "@/components/city/scene/ambient";
import { offeredPlots, tileReport } from "@/components/city/scene/geometry";
import { showsMain, stageShots } from "@/components/city/task/stage";
import { describe as describeAnswer, isFreeOrder, nl, optionVerdict, roundingNote } from "@/components/city/task/text";
import { buildContentIndex } from "@/lib/city/content";
import { fixtures } from "@/lib/city/fixtures";
import { decorationProblem, layoutOf } from "@/lib/city/map";
import { loadPacks } from "@/lib/city/packs";
import { newBuilding, newSave } from "@/lib/city/save";
import type { Question, TaskStep } from "@/lib/city/types";

const questions = [...buildContentIndex(await loadPacks(), "preview").questions.values()];
const NOW = "2027-01-04T10:00:00.000Z";
const only = (...ids: string[]) => (id: string) => ids.includes(id);

describe("werkblad", () => {
  it("toont bij 'terugvinden' beide beelden al bij de eerste stap, zonder dat het tweede aan te tikken is", () => {
    const list = questions.filter((q) => q.id.includes(".terugvinden."));
    expect(list.length).toBeGreaterThanOrEqual(200);
    for (const q of list) {
      const [first, second] = q.steps;
      expect(showsMain(q), q.id).toBe(true);
      expect(stageShots(q, only(first.id)), q.id).toEqual([{ step: second, open: false }]);
      expect(stageShots(q, only(first.id, second.id)), q.id).toEqual([{ step: second, open: true }]);
    }
  });
  it("heeft bij elke beeldopdracht vanaf stap 1 alle beelden waar een stap naar verwijst", () => {
    for (const q of questions.filter((x) => x.modeId === "01" || x.modeId === "05")) {
      const shown = [showsMain(q) ? q.mediaId : undefined, ...stageShots(q, only(q.steps[0].id)).map((x) => x.step.mediaId)].filter(Boolean);
      const needed = new Set([q.mediaId, ...q.steps.map((s) => (s.kind === "hotspot" ? s.mediaId : undefined))].filter(Boolean));
      expect(new Set(shown), q.id).toEqual(needed);
      expect(shown.length, q.id).toBe(needed.size);
    }
  });
  it("houdt een latere stap op hetzelfde beeld dicht tot die aan de beurt is", () => {
    const spot = (id: string, mediaId: string): TaskStep => ({ id, kind: "hotspot", mediaId, prompt: "", accepted: ["x"] });
    const q: Question = { ...questions[0], modeId: "01", mediaId: undefined, highlight: undefined, steps: [spot("a", "m1"), spot("b", "m1"), spot("c", "m2")] };
    expect(stageShots(q, only("a")).map((x) => [x.step.id, x.open])).toEqual([["a", true], ["c", false]]);
    expect(stageShots(q, only("a", "b")).map((x) => [x.step.id, x.open])).toEqual([["a", true], ["b", true], ["c", false]]);
  });
  it("herkent een vrije rangorde, waar geen oordeel bij past", () => {
    const step: TaskStep = { id: "rang", kind: "order", prompt: "", items: ["a", "b", "c"].map((id) => ({ id, label: id })), required: ["a", "b", "c"], before: [] };
    expect(isFreeOrder(step)).toBe(true);
    expect(isFreeOrder({ ...step, before: [["c", "a"]] })).toBe(false);
    // Moet je ook kiezen welke kaarten meedoen, dan is er wel iets te beoordelen.
    expect(isFreeOrder({ ...step, required: ["a", "b"] })).toBe(false);
  });
  it("noemt een optie uit een andere goede combinatie niet zonder meer fout", () => {
    const accepted = [["oefenen", "brace"], ["oefenen", "tape"]];
    const good = accepted[0];
    expect(optionVerdict(accepted, good, "oefenen", false)).toEqual({ text: "Gemist", good: true });
    expect(optionVerdict(accepted, good, "brace", true)).toEqual({ text: "Gekozen, juist", good: true });
    expect(optionVerdict(accepted, good, "tape", true)).toEqual({ text: "Past niet in deze combinatie", good: false });
    expect(optionVerdict(accepted, good, "tape", false)).toEqual({ text: "Kan ook, in een andere combinatie", good: null });
    expect(optionVerdict(accepted, good, "gips", true)).toEqual({ text: "Hoort er niet bij", good: false });
    expect(optionVerdict(accepted, good, "gips", false)).toBeNull();
  });
  it("houdt achtervoegsels en woorden als p-waarde op één regel en laat gewone koppeltekens met rust", () => {
    expect(nl("Het achtervoegsel (-itis) en de p-waarde")).toBe("Het achtervoegsel (\u2011itis) en de p\u2011waarde");
    expect(nl("Het vlies ([[wandvlies (peritoneum parietale)|x]])")).toBe("Het vlies (wandvlies, peritoneum parietale)");
    expect(nl("renine-angiotensine en [[bot|os]] -12")).toBe("renine-angiotensine en bot -12");
  });
  it("zet geen punt vlak voor een puntkomma als hele zinnen achter elkaar staan", () => {
    const step: TaskStep = { id: "s", prompt: "", criterion: "", errorTag: "x", feedback: {}, kind: "multi", options: [{ id: "a", label: "Rechts is jouw rechterkant." }, { id: "b", label: "Het dijbeen is een bot." }], accepted: [["a", "b"]] } as unknown as TaskStep;
    expect(describeAnswer(step, { kind: "multi", optionIds: ["a", "b"] })).toBe("Rechts is jouw rechterkant; Het dijbeen is een bot.");
  });
  it("schrijft elke afrondregel als gewone zin", () => {
    const notes = [...questions, ...fixtures.map((f) => f.question)].flatMap((q) => q.steps).flatMap((s) => (s.kind === "number" ? [roundingNote(s.rounding)] : []));
    expect(notes.length).toBeGreaterThan(20);
    for (const n of notes) { expect(n).not.toMatch(/\.\.|Afronden: Rond/); expect(n).toMatch(/\. Komma en punt mogen allebei\.$/); }
    expect(roundingNote("op één decimaal in liter")).toBe("Afronden: op één decimaal in liter. Komma en punt mogen allebei.");
  });
});

describe("stadsbeeld", () => {
  const start = newSave("preview", "test", NOW);
  it("biedt drie vrije kavels aan zodra het eerste gebouw te betalen is", () => {
    expect(offeredPlots({ ...start, balance: 999 })).toEqual([]);
    const plots = offeredPlots({ ...start, balance: 1200 });
    expect(new Set(plots.map((t) => `${t.col}:${t.row}`)).size).toBe(3);
    const [tile] = plots;
    expect(offeredPlots({ ...start, balance: 1200, buildings: { ...start.buildings, spieren: newBuilding("spieren", "anatomie", tile, NOW) } })).toEqual([]);
  });
  it("zegt bij het versieren welke tegel gekozen is en of die vrij is", () => {
    const { grid } = layoutOf("anatomie");
    const find = (ok: boolean) => grid.flatMap((line, row) => [...line].map((_, col) => ({ col, row }))).find((t) => !decorationProblem(start, "anatomie", t) === ok)!;
    const free = find(true), taken = find(false);
    expect(tileReport(start, "anatomie", free, "boom")).toMatch(new RegExp(`kolom ${free.col + 1}, rij ${free.row + 1}\\. Vrij gras`));
    expect(tileReport(start, "anatomie", taken, "boom")).toContain("Dit kan alleen op een vrij stuk gras.");
    const paved = { ...start, paths: [`anatomie:${free.col}:${free.row}`] };
    expect(tileReport(paved, "anatomie", free, "pad")).toContain("Enter haalt het weg");
    expect(tileReport(paved, "anatomie", free, "boom")).toContain("Hier ligt al een pad.");
  });
  it("beweegt minder naarmate een stap meer rekentijd kost, en komt dan eerder tot rust", () => {
    expect(tempo(4)).toEqual({ pace: 32, traffic: true, details: true });
    expect(tempo(25)).toEqual({ pace: 100, traffic: true, details: false });
    expect(tempo(80)).toMatchObject({ traffic: false, details: false });
    expect(restAfter(false)).toBeLessThan(restAfter(true));
  });
});
