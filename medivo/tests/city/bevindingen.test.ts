import { describe, expect, it } from "vitest";
import skelet from "@/lib/city/data/media/skelet.json";
import { gapPlan, weakestPart } from "@/lib/city/advice";
import { buildContentIndex, targetsOf } from "@/lib/city/content";
import { knowledgeEntitlement } from "@/lib/city/economy";
import { checkStep, evaluate, parseNumber } from "@/lib/city/evaluate";
import { coverageOf, knownTargets } from "@/lib/city/knowledge";
import { loadPacks } from "@/lib/city/packs";
import { emptyProgress, isDue, recordAttempt } from "@/lib/city/review";
import { exportSave, importSave, newSave } from "@/lib/city/save";
import { targetsInFilter } from "@/lib/city/selection";
import { answerSlot, completeSession, questionOf, replaceSlot, startRound } from "@/lib/city/sessions";
import { scenarios } from "@/app/stad/teststand/scenarios";
import type { NumberStep, Question, Save, TextStep } from "@/lib/city/types";
import { must, play, practice, reply, world } from "./helpers";

const real = buildContentIndex(await loadPacks(), "preview");
const questions = [...real.questions.values()];
const textStep = (id: string, stepId = "naam") => real.questions.get(id)!.steps.find((s): s is TextStep => s.kind === "text" && s.id === stepId)!;
const types = (id: string, text: string) => checkStep(textStep(id), { kind: "text", text }).passed;
const number = (value: number, tolerance: number): NumberStep => ({ id: "n", kind: "number", prompt: "", value, tolerance, unit: "", rounding: "" });
const judge = (s: NumberStep, raw: string) => checkStep(s, { kind: "number", raw, unit: "" });

describe("nakijken", () => {
  it("leest 1.800 als 1800 en als 1,8, en 1.234.567 als miljoenen", () => {
    expect(judge(number(1800, 0), "1.800").passed).toBe(true);
    expect(judge(number(1.8, 0), "1.800").passed).toBe(true);
    expect(judge(number(180, 0), "1.800").passed).toBe(false);
    expect(judge(number(500, 0), "0.500").passed).toBe(false);
    expect(parseNumber("1.234.567")).toBe(1234567);
  });
  it("noemt alleen vlak buiten de precisie een afrondingsfout", () => {
    const say = (value: number, tolerance: number, raw: string) => evaluate({ steps: [{ ...number(value, tolerance), errors: { afronding: "rond", waarde: "denk" } }] }, { n: { kind: "number", raw, unit: "" } }).firstError!.feedback;
    expect(say(16.6667, 0.5, "17,5")).toBe("rond");
    expect(say(310, 0.5, "300")).toBe("denk");
    expect(say(127.25, 0.05, "128")).toBe("denk");
  });
  it("struikelt niet over een lidwoord", () => {
    const s: TextStep = { id: "a", kind: "text", prompt: "", accepted: ["schouderblad"] };
    for (const text of ["het schouderblad", "Een schouderblad", "schouderblad"]) expect(checkStep(s, { kind: "text", text }).passed).toBe(true);
    for (const text of ["het", "de", "het sleutelbeen"]) expect(checkStep(s, { kind: "text", text }).passed).toBe(false);
  });
});

describe("planning en voortgang", () => {
  it("een herhaling is vanaf het begin van de dag aan de beurt", () => {
    const p = { ...emptyProgress("t", "skelet"), nextReviewAt: new Date(2027, 0, 5, 21, 30).toISOString() };
    expect(isDue(p, new Date(2027, 0, 4, 23, 59).toISOString())).toBe(false);
    expect(isDue(p, new Date(2027, 0, 5, 0, 0).toISOString())).toBe(true);
  });
  it("goed met een aanwijzing is geen fout en geen zelfstandig succes; fout met een aanwijzing blijft fout", () => {
    const now = "2027-01-04T10:00:00.000Z";
    const helped = recordAttempt(emptyProgress("t", "skelet"), true, "q", now, true);
    expect(helped).toMatchObject({ attempts: 1, assisted: 1, wrongCount: 0, open: false, independentCorrect: 0, firstIndependentSuccessAt: null, nextReviewAt: null });
    expect(recordAttempt(emptyProgress("t", "skelet"), false, "q", now, true)).toMatchObject({ wrongCount: 1, open: true });
    const w = world();
    let s = must(startRound(w.save, w.ctx, { type: "oefenen", count: 1, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds: ["femur.L"] } }));
    const id = s.activeSessionId!;
    const slot = s.sessions[id].slots[0];
    s = must(answerSlot(s, w.ctx, { sessionId: id, slotId: slot.slotId, response: reply(w.content.questions.get(slot.questionId)!, true), assisted: true }));
    expect(must(completeSession(play(s, w.ctx, id), w.ctx, id)).progress["femur.L"]).toMatchObject({ wrongCount: 0, open: false, firstIndependentSuccessAt: null });
  });
  it("wijst geen onderdeel met één misser of een hoge score aan als zwak", () => {
    const part = (scope: string, correct: number, total: number) => ({ buildingId: "skelet", scope, title: scope, correct, total });
    expect(weakestPart([part("a", 2, 3), part("b", 5, 5)])).toBeNull();
    expect(weakestPart([part("a", 8, 10), part("b", 5, 5)])).toBeNull();
    expect(weakestPart([part("a", 2, 4), part("b", 5, 5)])?.weak.scope).toBe("a");
  });
  it("het beloofde aantal nieuwe begrippen is genoeg, welke het ook zijn", () => {
    const w = world();
    const all = targetsOf(w.content, "skelet").filter((t) => t.core);
    // Per gebied een paar botten weglaten: dan mist één gebied zijn minimum en hangt de spreidingsbonus van de keuze af.
    const without = (left: Record<string, number>) => Object.entries(left).flatMap(([region, n]) => { const own = all.filter((t) => t.regionId === `skelet.${region}`); return own.slice(0, own.length - n); });
    for (const [known, missing] of [[all.slice(0, 40), 120], [all.slice(0, 150), 100], [without({ 1: 8, 2: 1, 3: 1, 4: 1, 5: 0, 6: 1 }), 150], [without({ 1: 1, 2: 8, 3: 1, 4: 1, 5: 0, 6: 1 }), 150]] as const) {
      const s: Save = { ...practice(w.save, w.ctx, known.map((t) => t.id)), balance: 1000 - missing };
      const plan = gapPlan(s, w.content, "spieren").fresh!;
      expect(plan.buildingId).toBe("skelet");
      const now = knownTargets(s, w.content, "skelet");
      const open = all.filter((t) => !now.has(t.id));
      for (const region of [1, 2, 3, 4, 5, 6]) for (const flip of [1, -1]) {
        const pick = [...open].sort((a, b) => flip * (Number(b.regionId === `skelet.${region}`) - Number(a.regionId === `skelet.${region}`))).slice(0, plan.count);
        const then = new Set([...now, ...pick.map((t) => t.id)]);
        const paid = s.rewards.skelet?.paidKnowledgeEntitlement ?? 0;
        expect(knowledgeEntitlement("skelet", then.size, coverageOf(w.content, "skelet", then).spread) - paid, `${known.length}/${missing} gebied ${region}`).toBeGreaterThanOrEqual(missing);
      }
    }
  });
});

describe("selectie en vraagversies", () => {
  it("telt zonder beeldvragen alleen begrippen met een tekstvariant", () => {
    const base = newSave("preview", "x", "2027-01-04T10:00:00.000Z");
    const s = { ...base, settings: { ...base.settings, textOnly: true } };
    for (const [buildingId, modeId] of [["skelet", "01"], ["skelet", "05"], ["fysio", "06"], ["organen", undefined]] as const) {
      const found = targetsInFilter(real, { buildingIds: [buildingId], scopes: [], side: null, modeId }, s);
      expect(found.every((t) => real.questionsByTarget.get(t.id)!.some((q) => q.textOnly && (!modeId || q.modeId === modeId))), buildingId).toBe(true);
    }
    expect(targetsInFilter(real, { buildingIds: ["fysio"], scopes: [], side: null, modeId: "06" }, s)).toEqual([]);
  });
  it("een vraag die tijdens de ronde is vernieuwd geldt als vervallen en is te vervangen", () => {
    const w = world();
    const s = must(startRound(w.save, w.ctx, { type: "oefenen", count: 1, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds: ["femur.L"] } }));
    const id = s.activeSessionId!;
    const slot = s.sessions[id].slots[0];
    const q: Question = { ...w.content.questions.get(slot.questionId)!, version: 2 };
    const content = { ...w.content, questions: new Map([...w.content.questions, [q.id, q]]), questionsByTarget: new Map([...w.content.questionsByTarget, ["femur.L", [q]]]) };
    expect(questionOf(w.content, slot)).not.toBeNull();
    expect(questionOf(content, slot)).toBeNull();
    const next = must(replaceSlot(s, { ...w.ctx, content }, id, slot.slotId)).sessions[id].slots[0];
    expect(questionOf(content, next)).toEqual(q);
  });
  it("de Regelkamer kiest een scenario met doorgerekende grafiek als die er is", () => {
    const base = newSave("preview", "x", "2027-01-04T10:00:00.000Z");
    base.buildings.fysio = { ...base.buildings.skelet, buildingId: "fysio" };
    const ctx = { content: real, now: "2027-01-04T10:00:00.000Z", id: () => "r", seed: () => 7 };
    const s = must(startRound(base, ctx, { type: "oefenen", count: 21, filter: { buildingIds: ["fysio"], scopes: [], side: null, modeId: "03" } })).sessions.r;
    for (const slot of s.slots) {
      const choices = real.questionsByTarget.get(slot.targetId)!.filter((q) => q.modeId === "03" && q.figures?.length);
      if (choices.length) expect(real.questions.get(slot.questionId)!.figures?.length, slot.questionId).toBeGreaterThan(0);
    }
  });
});

describe("save inlezen", () => {
  const w = world();
  const good = practice(w.save, w.ctx, ["femur.L", "femur.R", "sternum"]);
  const broken = (change: (s: Save) => unknown) => {
    const s = JSON.parse(JSON.stringify(good)) as Save;
    change(s);
    return importSave(exportSave(s), "preview");
  };
  it("neemt een heel spel ongewijzigd over", () => {
    expect(importSave(exportSave(good), "preview")).toEqual({ ok: true, value: good });
    const ctx = { content: real, now: "2027-01-04T10:00:00.000Z", id: () => crypto.randomUUID(), seed: () => 7 };
    for (const x of scenarios) {
      const s = x.create(ctx);
      expect(importSave(exportSave(s), "preview"), x.id).toEqual({ ok: true, value: s });
    }
  });
  it.each<[string, (s: Save) => unknown]>([
    ["een voortgang zonder teller", (s) => delete (s.progress["femur.L"] as Partial<Save["progress"][string]>).attempts],
    ["een ronde zonder opdrachten", (s) => delete (Object.values(s.sessions)[0] as Partial<Save["sessions"][string]>).slots],
    ["ontbrekende instellingen", (s) => Object.assign(s, { settings: {} })],
    ["een onbekende datum", (s) => { s.progress["femur.L"].nextReviewAt = "morgen"; }],
    ["een actieve ronde die niet bestaat", (s) => { s.activeSessionId = "weg"; }],
    ["een bouwfase die niet gekocht is", (s) => { Object.values(s.buildings)[0].activePhase = 5; }],
    ["een onbekend spaardoel", (s) => { s.goalBuildingId = "kasteel"; }],
    ["een gebouw onder een andere sleutel", (s) => { s.buildings.spieren = s.buildings.skelet; }],
  ])("weigert %s", (_, change) => expect(broken(change).ok).toBe(false));
});

describe("inhoud", () => {
  it("neemt gangbare namen van gewrichten aan, in het Nederlands en Latijn", () => {
    const q = (id: string) => questions.find((x) => x.id === `gewricht.${id}.4`)!.id;
    for (const [id, names] of Object.entries({
      sacroiliaca: ["sacro-iliacale gewricht", "art. sacroiliaca"], acromioclavicularis: ["gewricht tussen schoudertop en sleutelbeen", "art. acromioclavicularis"],
      "radioulnaris-proximalis": ["PRU-gewricht", "art. radio-ulnaris proximalis"], coxae: ["coxofemoraal gewricht", "het heupgewricht"],
      "interphalangealis-3": ["proximaal interphalangeaal gewricht", "proximale interfalangeale gewricht"], "metatarsophalangealis-1": ["metatarsophalangeaal gewricht"],
    })) for (const name of names) expect(types(q(id), name), `${id}: ${name}`).toBe(true);
    expect(types(q("coxae"), "kniegewricht")).toBe(false);
  });
  it("keurt een orgaan of buikgebied met de verkeerde zijde niet goed", () => {
    expect([types("organen.ren.3", "rechternier"), types("organen.ren.3", "nier"), types("organen.ren.3", "linkernier")]).toEqual([true, true, false]);
    expect([types("organen.ureter.3", "linkerureter"), types("organen.ureter.3", "rechterureter")]).toEqual([true, false]);
    expect([types("organen.regio-inguinalis-l.2", "linkerlies"), types("organen.regio-inguinalis-l.2", "rechterlies")]).toEqual([true, false]);
    const wrong = evaluate({ steps: [textStep("organen.ren.3")] }, { naam: { kind: "text", text: "linkernier" } });
    expect(wrong.firstError!.feedback).toMatch(/structuur klopt, de zijde niet/);
  });
  it("neemt wandkwab en 12-vingerige darm aan", () => {
    const accepts = (targetId: string, text: string) => real.questionsByTarget.get(targetId)!.flatMap((q) => q.steps).filter((s): s is TextStep => s.kind === "text").every((s) => checkStep(s, { kind: "text", text }).passed);
    expect(accepts("organen.duodenum", "12-vingerige darm")).toBe(true);
    expect(accepts([...real.targets.values()].find((t) => t.nameLa === "lobus parietalis")!.id, "wandkwab")).toBe(true);
  });
  it("noemt de straal van een kootje niet in de omschrijving", () => {
    const asked = questions.filter((q) => q.stem.includes("Dit bot hoort bij ") && q.buildingId === "skelet");
    expect(asked.length).toBeGreaterThan(0);
    for (const q of asked) expect(q.stem, q.id).not.toMatch(/straal|eerste|tweede|derde|vierde|vijfde|\d/i);
  });
  it("schrijft het goed op", () => {
    const text = JSON.stringify(questions);
    expect(text).not.toMatch(/de sternum|sikkelvormig schot|als een tent|heupzenuw|1 punten breed/);
    expect(text).not.toMatch(/Zien in (de linker|de rechter|beide) gezichtshelft/);
    expect(skelet.filter((m) => m.orientation.includes("eerste rib"))).toEqual([]);
  });
  it("legt bij minder kalium buiten de cel de daling uit, niet de stijging", () => {
    for (const q of questions.filter((x) => x.targetId === "fysio.nernst-kalium")) {
      const move = q.stem.match(/van (\d+) naar (\d+) mmol\/L\.$/);
      if (move && q.stem.includes("Buiten de cel gaat")) expect(q.explanation).toMatch(Number(move[2]) > Number(move[1]) ? /^Meer kalium/ : /^Minder kalium/);
    }
  });
  it("geeft zonder grafiek de uitkomst van een voorspelling in woorden", () => {
    const bare = questions.filter((q) => q.modeId === "03" && !q.figures?.length);
    expect(bare.length).toBeGreaterThan(20);
    for (const q of bare) for (const s of q.steps) if (s.kind === "predict") expect(s.reveal, q.id).not.toBe("Je voorspelling staat vast.");
  });
});
