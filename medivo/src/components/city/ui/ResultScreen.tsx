"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { currentGoal, gapPlan, partScores, weakestPart } from "@/lib/city/advice";
import { getBuilding } from "@/lib/city/catalog";
import { priceOf } from "@/lib/city/economy";
import { evaluate } from "@/lib/city/evaluate";
import { coverageOf, knownTargets, LEVEL_NAMES, missingForRoute } from "@/lib/city/knowledge";
import { partTally, questionOf } from "@/lib/city/sessions";
import type { Attempt, Slot } from "@/lib/city/types";
import { fillLanguage } from "@/lib/city/packs/skelet/language";
import { TaskRunner } from "../task/TaskRunner";
import type { PracticePreset } from "./PracticePanel";
import { localize, regionNamer, targetName, theBuilding } from "./names";
import { Btn, coins, H3, nf, plural } from "./parts";
import { ReportLink } from "./ReportLink";
import type { ReadyCity } from "./useCity";

export function ResultScreen({ city, sessionId, onCity, onPractice, onBuild }: { city: ReadyCity; sessionId: string; onCity: () => void; onPractice: (buildingId: string, preset: PracticePreset) => void; onBuild: () => void }) {
  const { save, content } = city;
  const head = useRef<HTMLHeadingElement>(null);
  const late = save.sessions[sessionId]?.feedback === "achteraf";
  const [all, setAll] = useState(late);
  useEffect(() => { head.current?.focus(); }, []);
  const s = save.sessions[sessionId];
  const parts = useMemo(() => (s ? partScores(s, content) : []), [s, content]);
  const tally = useMemo(() => (s && late ? partTally(s, content) : []), [s, late, content]);
  if (!s?.result) return null;
  const r = s.result;
  const exam = s.type === "proeve";
  // Een Oefenmix over vijf gebouwen hoeft niet vijf keer te melden dat er niets is verdiend.
  const paid = late ? r.payouts.filter((p) => p.knowledgeCoins + p.repeatCoins + p.topUp > 0 || p.newTargets.length > 0 || p.levelAfter > p.levelBefore) : r.payouts;
  const goal = currentGoal(save, content);
  const plan = goal ? gapPlan(save, content, goal) : null;
  const advice = weakestPart(parts);
  const lang = save.settings.language;
  const rows = s.slots.filter((x) => !x.isCorrection && (late || s.attempts[x.slotId]));
  const wrong = rows.filter((x) => s.attempts[x.slotId]?.verdict !== "zelfstandig");
  const shown = all ? rows : wrong;
  const only = s.buildingIds.length === 1 ? s.buildingIds[0] : null;

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-(--stad-paper)" role="region" aria-label="Resultaat">
      <div className="mx-auto w-full max-w-3xl px-5 pt-8 pb-28 md:pt-12">
        <h2 ref={head} tabIndex={-1} className="font-[family-name:var(--font-fraunces)] text-[1.875rem] leading-[1.12] font-semibold text-balance outline-none md:text-[2.375rem]">
          {r.perfectExam ? (only === "skelet" ? "Skelet compleet" : `${getBuilding(only!).title} compleet`) : late ? `Oefenmix: ${r.correct} van ${r.total} goed` : exam ? `${r.correct} van ${r.total} goed` : `${r.correct}/${r.total} meteen goed`}
        </h2>
        <p className="mt-3 text-[1.0625rem]">
          {late ? <>{s.clock?.leftMs === 0 && "De tijd is om. "}{plural(r.total - (r.unanswered ?? 0), "vraag", "vragen")} beantwoord{r.unanswered ? <>, {nf.format(r.unanswered)} niet beantwoord</> : ""}</> : exam ? (r.correct === r.total ? <>Alle {nf.format(r.total)} goed</> : <>{nf.format(r.total - r.correct)} niet goed</>) : <>{r.recovered} hersteld · {r.stillWrong} nog lastig</>}{r.assisted > 0 && <> · {r.assisted} met hulp</>} · +{coins(r.coins)}
        </p>
        {r.perfectExam && only === "skelet" && <p className="mt-2 text-[1rem]">Je museum krijgt een goudkleurige vitrine.</p>}

        {late && (
          <section aria-label="Uitslag per onderdeel">
            {s.buildingIds.filter((b) => tally.some((p) => p.buildingId === b)).map((b) => (
              <div key={b} className="mt-6">
                <H3>{only ? "Per onderdeel" : `Per onderdeel: ${getBuilding(b).title}`}</H3>
                <ul className="divide-y divide-(--stad-paper-3) text-[1rem]">
                  {tally.filter((p) => p.buildingId === b).map((p) => <li key={p.scope} className="flex justify-between gap-4 py-2"><span className="min-w-0 wrap-anywhere">{p.title}</span><span className="shrink-0 text-right tabular-nums">{p.correct} van {p.total} goed{p.unanswered > 0 && <span className="block text-[0.875rem] text-(--stad-ink-soft)">{p.unanswered} niet beantwoord</span>}</span></li>)}
                </ul>
              </div>
            ))}
            {r.unanswered ? <p className="mt-3 text-[0.9375rem] text-(--stad-ink-soft)">Niet beantwoorde vragen veranderen je voortgang en je foutenlijst niet.</p> : null}
          </section>
        )}

        <div className="mt-6 space-y-3">
          {paid.map((p) => {
            const cov = coverageOf(content, p.buildingId, knownTargets(save, content, p.buildingId));
            const missing = missingForRoute(cov);
            const via = save.rewards[p.buildingId]?.routeVia;
            return (
              <div key={p.buildingId} className="rounded-[14px] bg-(--stad-paper-2) px-4 py-4 text-[1rem]">
                <p className="text-[1.125rem] font-semibold">{getBuilding(p.buildingId).title}</p>
                <p className="mt-1">{plural(p.newTargets.length, "nieuw begrip", "nieuwe begrippen")}, {nf.format(cov.known)}/{nf.format(cov.total)} gekend.</p>
                <p className="mt-1">{p.knowledgeCoins > 0 && `${coins(p.knowledgeCoins)} voor nieuwe kennis. `}{p.repeatCoins > 0 && `${coins(p.repeatCoins)} voor ${plural(p.repeatTargets.length, "herhaling", "herhalingen")}. `}{p.topUp > 0 && `${coins(p.topUp)} aanvulling voor je eerste aankoop.`}{!p.knowledgeCoins && !p.repeatCoins && !p.topUp && "Deze ronde leverde geen munten op."}</p>
                {p.levelAfter > p.levelBefore && <p className="mt-1 font-semibold">Kennisniveau {p.levelAfter}: {LEVEL_NAMES[p.levelAfter]}.</p>}
                {p.routeAchieved && <p className="mt-1 font-semibold">Kennisroute behaald. {via === "proeve" ? "In één proeve behaald." : "Verspreid geleerd."}</p>}
                {exam && !save.rewards[p.buildingId]?.routeAchievedAt && missing.length > 0 && (
                  <div className="mt-2"><p>Voor de kennisroute ontbreekt nog:</p><ul className="mt-1 list-disc space-y-1 pl-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul><p className="mt-2">Je kunt dit verspreid aanvullen in gewone rondes, of doorgaan met sparen.</p></div>
                )}
              </div>
            );
          })}
        </div>

        {goal && plan && <p className="mt-5 text-[1rem]">{plan.missing === 0 ? `Je hebt genoeg munten voor ${theBuilding(getBuilding(goal).title)}.` : `${nf.format(save.balance)} van ${nf.format(priceOf(goal))} munten voor ${theBuilding(getBuilding(goal).title)}.`}</p>}
        {advice && (
          <div className="mt-5 rounded-[14px] bg-(--stad-action-soft) px-4 py-4">
            <p className="text-[1rem]">Je haalde {advice.weak.correct}/{advice.weak.total} op {lower(advice.weak.title)}{advice.strong ? ` en ${advice.strong.correct}/${advice.strong.total} op ${lower(advice.strong.title)}` : ""}.</p>
            <Btn look="actie" className="mt-3" onClick={() => onPractice(advice.weak.buildingId, { scopes: [advice.weak.scope], count: 5 })}>Vijf vragen over {lower(advice.weak.title)}</Btn>
          </div>
        )}

        <h3 className="mt-9 text-[1.25rem] font-semibold">{all ? "Alle vragen" : wrong.length ? "Nog eens bekijken" : "Alles meteen goed"}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {rows.length > 0 && <Btn onClick={() => setAll(!all)}>{all ? "Alleen wat niet goed ging" : `Alle ${rows.length} vragen tonen`}</Btn>}
          {wrong.length > 0 && only && <Btn onClick={() => onPractice(only, { targetIds: [...new Set(wrong.map((x) => x.targetId))], label: "Wat in deze ronde niet lukte", count: 9999 })}>Oefen deze {wrong.length}</Btn>}
        </div>
        <ul className="mt-3 divide-y divide-(--stad-paper-3)">
          {shown.map((x) => {
            const q = questionOf(content, x);
            const t = content.targets.get(x.targetId);
            const a = s.attempts[x.slotId];
            const first = q && a ? evaluate(q, a.response, { assisted: a.assisted }).firstError : null;
            return (
              <li key={x.slotId} className="py-4 text-[1rem]">
                <p className="font-semibold">{t ? targetName(t, lang) : "Vervallen begrip"} <span className="font-normal text-(--stad-ink-soft)">{!a ? "niet beantwoord" : a.verdict === "zelfstandig" ? "goed" : a.verdict === "met-hulp" ? "met hulp" : a.skipped ? "overgeslagen" : "niet goed"}</span></p>
                {q && <p className="mt-1">{fillLanguage(q.explanation, lang)}</p>}
                {first?.feedback && <p className="mt-1 text-(--stad-ink-soft)">{fillLanguage(first.feedback, lang)}</p>}
                {q && <p className="mt-1 text-[0.875rem] text-(--stad-ink-soft)">Bron: {q.sourceIds.map((id) => content.sources.get(id)?.title).filter(Boolean).join("; ")}. Concept, nog niet medisch beoordeeld.</p>}
                {late && q && a && <Look city={city} slot={x} attempt={a} />}
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  {t && <Btn look="stil" className="-ml-4" onClick={() => onPractice(t.buildingId, { targetIds: [t.id], label: targetName(t, lang), count: 5 })}>Oefen dit begrip</Btn>}
                  {q && <ReportLink questionId={q.id} version={q.version} />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="fixed inset-x-0 bottom-0 bg-(--stad-paper) px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(18,38,58,0.1)]">
        <div className="mx-auto flex max-w-3xl gap-2">
          {plan?.missing === 0 && goal ? <><Btn onClick={onCity}>Naar de stad</Btn><Btn look="actie" className="flex-1" onClick={onBuild}>Kies een gebouw</Btn></>
            : <>{only && <Btn onClick={() => onPractice(only, { scopes: s.filter.scopes })}>Nog een ronde</Btn>}<Btn look="actie" className="flex-1" onClick={onCity}>Naar de stad</Btn></>}
        </div>
      </div>
    </div>
  );
}
/** De vraag zelf met het gegeven en het goede antwoord; pas opgebouwd als je hem opent. */
function Look({ city, slot, attempt }: { city: ReadyCity; slot: Slot; attempt: Attempt }) {
  const { save, content } = city;
  const [open, setOpen] = useState(false);
  const lang = save.settings.language;
  const q = questionOf(content, slot);
  if (!q) return null;
  return (
    <>
      <Btn className="mt-2" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Verberg de vraag" : "Bekijk vraag en antwoord"}</Btn>
      {open && (
        <div className="mt-3 rounded-[14px] border-2 border-(--stad-paper-3) px-3 py-4 md:px-4">
          <TaskRunner taskKey={slot.slotId} task={localize(q, lang, content.targets.get(q.targetId))} optionOrder={slot.optionOrder} media={content.media} onSubmit={() => {}} allowHint={false}
            evaluation={evaluate(localize(q, lang), attempt.response)} submitted={attempt.response} reducedMotion={save.settings.reducedMotion} regionName={regionNamer(content, lang)} />
        </div>
      )}
    </>
  );
}
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
