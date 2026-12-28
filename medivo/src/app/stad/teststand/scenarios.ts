import { getBuilding } from "@/lib/city/catalog";
import { targetsOf } from "@/lib/city/content";
import { autoSpot } from "@/lib/city/map";
import { newBuilding, newSave } from "@/lib/city/save";
import { answerSlot, completeSession, pauseSession, startExam, startRound, type Ctx } from "@/lib/city/sessions";
import { flunk, solve } from "@/lib/city/solve";
import type { Result, Save } from "@/lib/city/types";

export interface Scenario { id: string; title: string; text: string; routes?: boolean; create: (ctx: Ctx) => Save }

const must = (r: Result): Save => { if (!r.ok) throw new Error(r.error); return r.value; };
const DAY = 86_400_000;
const at = (ctx: Ctx, days: number): Ctx => ({ ...ctx, now: new Date(Date.parse(ctx.now) + days * DAY).toISOString() });
const start = (ctx: Ctx) => ({ ...newSave("preview", "teststand", ctx.now), cityName: "Teststad" });
const seen = (s: Save): Save => ({ ...s, settings: { ...s.settings, introSeen: true } });

/** Speelt echte opdrachten via de spelregels; er wordt nergens een saldo ingevuld. */
function play(save: Save, ctx: Ctx, right: (targetId: string) => boolean, stopAfter = Infinity): Save {
  const id = save.activeSessionId!;
  let cur = save;
  let done = 0;
  for (;;) {
    const s = cur.sessions[id];
    const slot = s.slots.find((x) => !s.attempts[x.slotId]);
    if (!slot) return must(completeSession(cur, ctx, id));
    if (done++ >= stopAfter) return must(pauseSession(cur, ctx, id));
    const q = ctx.content.questions.get(slot.questionId)!;
    cur = must(answerSlot(cur, ctx, { sessionId: id, slotId: slot.slotId, response: slot.isCorrection || right(slot.targetId) ? solve(q) : flunk(q), assisted: false }));
  }
}
const round = (save: Save, ctx: Ctx, targetIds: string[]) =>
  play(must(startRound(save, ctx, { type: "oefenen", count: targetIds.length, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds } })), ctx, () => true);

/** Alle botten behalve een paar per gebied, zodat elk gebiedsminimum gehaald is. */
function spread(ctx: Ctx, leaveOut: Record<number, number>) {
  return getBuilding("skelet").regions.flatMap((r, i) => {
    const own = targetsOf(ctx.content, "skelet").filter((t) => t.regionId === r.id).map((t) => t.id);
    return own.slice(0, own.length - (leaveOut[i + 1] ?? 0));
  });
}
function own(save: Save, ctx: Ctx, ids: string[]): Save {
  return ids.reduce((s, id) => {
    if (s.buildings[id]) return s;
    const { districtId, tile } = autoSpot(s, getBuilding(id).districtId);
    return { ...s, buildings: { ...s.buildings, [id]: newBuilding(id, districtId, tile, ctx.now) }, districts: s.districts.includes(districtId) ? s.districts : [...s.districts, districtId] };
  }, save);
}

export const scenarios: Scenario[] = [
  { id: "nieuw", title: "Nieuwe speler", text: "Lege stad, saldo 0, nog geen uitleg gezien.", create: start },
  { id: "botten-195", title: "195 goed verspreide botten", text: "780 munten. Eén nieuw bot geeft 220 munten en de kennisroute.", create: (ctx) => seen(round(start(ctx), ctx, spread(ctx, { 1: 3, 2: 2, 3: 2, 4: 2, 6: 2 }))) },
  {
    id: "spaarder-996", title: "Spaarder met 996 munten", text: "150 botten en 396 herhalingen. Nog vier munten tot het eerste gebouw.",
    create: (ctx) => {
      const ids = spread(ctx, {}).slice(0, 150);
      let s = round(start(ctx), ctx, ids);
      for (let left = 396; left > 0; left -= 99) s = round(s, ctx, ids.slice(0, 99));
      return seen(s);
    },
  },
  { id: "proeve-klaar", title: "Voltooide proeve", text: "206/206 in één keer: 1.200 munten, gouden vitrine, kennisniveau 5.", create: (ctx) => seen(play(must(startExam(start(ctx), ctx, "skelet")), ctx, () => true)) },
  { id: "proeve-137", title: "Proeve gestopt bij vraag 137", text: "136 antwoorden bewaard, nog niets uitbetaald.", create: (ctx) => seen(play(must(startExam(start(ctx), ctx, "skelet")), ctx, () => true, 136)) },
  {
    id: "herhalen", title: "Vandaag herhalen en fouten", text: "Vier dagen geleden 40 botten geoefend, waarvan 10 fout.",
    create: (ctx) => {
      const before = at(ctx, -4);
      const ids = spread(ctx, {}).filter((_, i) => i % 5 === 0).slice(0, 40);
      const s = must(startRound(start(before), before, { type: "oefenen", count: 40, filter: { buildingIds: ["skelet"], scopes: [], side: null, targetIds: ids } }));
      return seen(play(s, before, (id) => ids.indexOf(id) % 4 !== 0));
    },
  },
  { id: "acht", title: "Alle basisgebouwen", text: "Elk speelbaar gebouw staat er, met alle kennismakingsroutes.", create: (ctx) => seen(own(play(must(startExam(start(ctx), ctx, "skelet")), ctx, () => true), ctx, [...ctx.content.packs.keys()])) },
  { id: "buikroute", title: "Teststad voor de buikroute", text: "Gesprek, organen, darm, reden, lab, beeld en chir staan er al, zonder inhoud. Speel 'Het begon ergens anders'.", routes: true, create: (ctx) => seen(own(start(ctx), ctx, ["organen", "spieren", "brein", "gesprek", "darm", "reden", "lab", "beeld", "chir"])) },
];
