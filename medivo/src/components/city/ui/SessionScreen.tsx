"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getBuilding } from "@/lib/city/catalog";
import { MIN_ROUND_FOR_REPEATS } from "@/lib/city/economy";
import { evaluate } from "@/lib/city/evaluate";
import { answerSlot, cancelSession, completeSession, EXAM_BLOCK, pauseSession, questionOf, replaceSlot, savePartial } from "@/lib/city/sessions";
import type { Evaluation, Save, Slot, TaskResponse } from "@/lib/city/types";
import { TaskRunner } from "../task/TaskRunner";
import { localize, regionNamer } from "./names";
import { Bar, Btn, coins, focusStart, nf, plural } from "./parts";
import { ReportLink } from "./ReportLink";
import { lostRepeats } from "./rounds";
import type { ReadyCity } from "./useCity";

const TITLES = { oefenen: "Oefenronde", fouten: "Mijn fouten", herhalen: "Herhalen", mix: "Mix van gebouwen", proeve: "Proeve", praktijk: "Praktijkuitdaging" } as const;

/** Schermvullende ronde; de stadsbediening is weg. Elk antwoord en elke tussenstand wordt meteen bewaard. */
export function SessionScreen({ city, sessionId, reducedMotion, onLeave, onDone }: { city: ReadyCity; sessionId: string; reducedMotion: boolean; onLeave: () => void; onDone: (s: Save) => void }) {
  const { save, content, act } = city;
  const s = save.sessions[sessionId];
  const lang = save.settings.language;
  const [judged, setJudged] = useState<{ slot: Slot; response: TaskResponse; evaluation: Evaluation } | null>(null);
  const [rest, setRest] = useState(false);
  const [asking, setAsking] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const exam = s?.type === "proeve";
  const open = s?.slots.find((x) => !s.attempts[x.slotId]) ?? null;
  const slot = judged?.slot ?? open;
  const question = slot ? questionOf(content, slot) : null;
  const task = useMemo(() => (question ? localize(question, lang, content.targets.get(question.targetId)) : null), [question, lang, content]);
  const nameOf = useMemo(() => regionNamer(content, lang), [content, lang]);

  // Bij elke nieuwe opdracht begint de speler bovenaan, ook met een schermlezer.
  useEffect(() => { top.current?.scrollTo({ top: 0 }); focusStart(top.current, "article h2"); }, [slot?.slotId, slot?.questionId, rest, asking]);
  if (!s) return null;

  const main = s.slots.filter((x) => !x.isCorrection);
  const answered = main.filter((x) => s.attempts[x.slotId]).length;
  const finish = async () => {
    if (finishing) return;
    setFinishing(true);
    const next = await act((v, ctx) => completeSession(v, ctx, sessionId));
    setFinishing(false);
    if (next) onDone(next);
  };
  const submit = async (response: TaskResponse, assisted: boolean, skipped = false) => {
    if (!slot || judged || !question) return;
    const next = await act((v, ctx) => answerSlot(v, ctx, { sessionId, slotId: slot.slotId, response, assisted, skipped }));
    if (!next) return;
    if (!exam) {
      const a = next.sessions[sessionId].attempts[slot.slotId];
      setJudged({ slot, response: a.response, evaluation: evaluate(localize(question, lang), a.response, { assisted: a.assisted }) });
      return;
    }
    const done = next.sessions[sessionId].slots.filter((x) => next.sessions[sessionId].attempts[x.slotId]).length;
    if (done % EXAM_BLOCK === 0 && done < main.length) setRest(true);
  };
  const forward = () => { const last = !open; setJudged(null); if (last) void finish(); };
  const leave = async () => { await act((v, ctx) => pauseSession(v, ctx, sessionId)); onLeave(); };
  const drop = async () => { await act((v, ctx) => cancelSession(v, ctx, sessionId)); onLeave(); };

  const position = slot ? main.findIndex((x) => x.slotId === (slot.corrects ?? slot.slotId)) + 1 : main.length;
  const title = exam ? `Proeve ${getBuilding(s.buildingIds[0]).title}` : TITLES[s.type];
  const lost = asking ? lostRepeats(save, content, s) : { count: 0, coins: 0 };
  const absent = slot && city.missing.includes(slot.buildingId);
  const blocks = Math.ceil(main.length / EXAM_BLOCK);

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-(--stad-paper)" role="region" aria-label={title}>
      <header className="flex items-center gap-3 border-b border-(--stad-paper-3) px-4 py-2 md:px-6">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.9375rem] font-semibold">{title}{slot && s.buildingIds.length > 1 ? `: ${getBuilding(slot.buildingId).title}` : ""}</p>
          <div className="mt-1 flex items-center gap-3">
            <div className="w-full max-w-72"><Bar value={answered} max={main.length} label="Voortgang van de ronde" /></div>
            <span className="shrink-0 text-[0.875rem] tabular-nums text-(--stad-ink-soft)">{slot?.isCorrection ? "Herkansing" : `${nf.format(position)} van ${nf.format(main.length)}`}{exam ? ` · blok ${Math.min(blocks, Math.floor(answered / EXAM_BLOCK) + 1)}/${blocks}` : ""}</span>
          </div>
        </div>
        <Btn look="stil" onClick={() => setAsking(true)}>Stoppen</Btn>
      </header>

      <div ref={top} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-6">
          {asking ? (
            <Choice title="Even stoppen?" text={exam ? "Je antwoorden zijn bewaard. Je gaat later verder met precies dezelfde vragen." : `Je hebt ${plural(answered, "vraag", "vragen")} beantwoord.${lost.count ? ` Rond je nu af, dan ${lost.count === 1 ? "levert 1 goede herhaling" : `leveren ${nf.format(lost.count)} goede herhalingen`} geen munten op (${coins(lost.coins)}). Dat gebeurt pas vanaf ${MIN_ROUND_FOR_REPEATS} begrippen per gebouw.` : ""}`}>
              <Btn look="actie" onClick={leave}>Bewaren en naar de stad</Btn>
              {!exam && answered > 0 && <Btn onClick={() => { setAsking(false); void finish(); }}>Nu afronden met {plural(answered, "vraag", "vragen")}</Btn>}
              <Btn onClick={() => setAsking(false)}>Doorgaan</Btn>
              <Btn look="gevaar" onClick={drop}>{exam ? "Proeve annuleren zonder beloning" : "Ronde weggooien"}</Btn>
            </Choice>
          ) : rest && open ? (
            <Choice title={`Blok ${Math.floor(answered / EXAM_BLOCK)} van ${blocks} is klaar`} text={`Nog ${nf.format(main.length - answered)} opdrachten. De uitslag volgt na het inleveren van de hele proeve.`}>
              <Btn look="actie" onClick={() => setRest(false)}>Volgend blok</Btn>
              <Btn onClick={leave}>Pauzeren</Btn>
            </Choice>
          ) : !slot ? (
            <Choice title={exam ? "Alle vragen beantwoord" : "Ronde klaar"} text={exam ? "Lever je proeve in om de uitslag en de uitleg per vraag te zien." : "Bekijk hoe het ging."}>
              <Btn look="actie" onClick={finish} disabled={finishing}>{exam ? "Proeve inleveren" : "Naar het resultaat"}</Btn>
              {exam && <Btn onClick={leave}>Later inleveren</Btn>}
            </Choice>
          ) : absent ? (
            <Choice title="Deze opdracht kon niet laden" text={`De oefenstof van ${getBuilding(slot.buildingId).title} ontbreekt nu door een verbindingsprobleem. Je antwoorden zijn bewaard.`}>
              <Btn look="actie" onClick={() => location.reload()}>Opnieuw laden</Btn>
              <Btn onClick={leave}>Bewaren en naar de stad</Btn>
            </Choice>
          ) : !task ? (
            <Choice title="Deze opdracht is vervallen" text="De inhoud is intussen bijgewerkt. Je krijgt een andere opdracht over hetzelfde begrip, zonder scoreverlies.">
              <Btn look="actie" onClick={() => act((v, ctx) => replaceSlot(v, ctx, sessionId, slot.slotId))}>Andere opdracht</Btn>
              <Btn onClick={leave}>Bewaren en naar de stad</Btn>
            </Choice>
          ) : (
            <>
              <TaskRunner
                key={slot.slotId + slot.questionId}
                taskKey={slot.slotId + slot.questionId} task={task} optionOrder={slot.optionOrder} media={content.media}
                initial={judged ? null : s.partial?.slotId === slot.slotId ? s.partial : null}
                onPartial={(p) => void act((v, ctx) => savePartial(v, ctx, sessionId, { slotId: slot.slotId, ...p }), true)}
                onSubmit={(r, assisted) => void submit(r, assisted)}
                onSkip={() => void submit({}, false, true)}
                onUnusable={() => void act((v, ctx) => replaceSlot(v, ctx, sessionId, slot.slotId))}
                allowHint={!exam} evaluation={judged?.evaluation ?? null} submitted={judged?.response ?? null}
                submitLabel={exam ? "Antwoord vastleggen" : undefined} reducedMotion={reducedMotion} regionName={nameOf}
              />
              {judged && (
                <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 bg-(--stad-paper) py-3">
                  <ReportLink questionId={question!.id} version={question!.version} />
                  <Btn look="actie" autoFocus onClick={forward} disabled={finishing} className="min-w-40">{open ? "Volgende" : "Naar het resultaat"}</Btn>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Choice({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="mx-auto max-w-lg py-10">
      <h2 ref={ref} tabIndex={-1} className="text-[1.625rem] leading-tight font-semibold outline-none">{title}</h2>
      <p className="mt-2 mb-6 text-[1rem]">{text}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}
