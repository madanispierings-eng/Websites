"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, Lock } from "lucide-react";
import { saveResult, saveRound } from "@/app/selectie-geneeskunde-leiden/actions";
import { Button } from "@/components/ui/button";
import { getPart, isCorrect, makeSet, type PartId, type SelQuestion } from "@/lib/selectie";
import { addGuestRound, GUEST_STEP, guestKey, guestRounds, type GuestRound } from "@/lib/selectie/guest";
import { NEEDED, passMark, roundQuestions, ROUNDS, roundSize, stepName, STEPS, targetSeconds } from "@/lib/selectie/ladder";
import { inTime, nextRound, openStep, passed, stepState, todayCount, type RoundResult } from "@/lib/selectie/rounds";
import type { Standing } from "@/lib/selectie/server";
import { cn } from "@/lib/utils";
import { AccountGate } from "./account-gate";
import { AccountNote } from "./account-note";
import { QuestionView, toggle } from "./question-view";
import { ReviewList, type Answers } from "./review-list";
import { StandingNote } from "./standing-note";
import { TimedSection } from "./timed-section";
import { clock, newSeed, readLocal, writeLocal } from "./use-timer";

const nr = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const card = "rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7";

type Stage =
  | { name: "start" } | { name: "account" }
  | { name: "ronde"; step: number; round: number; questions: SelQuestion[] }
  | { name: "rondeklaar"; result: RoundResult; opened: boolean; questions: SelQuestion[]; answers: Answers; saved: boolean | "laden" }
  | { name: "toets"; seed: number; questions: SelQuestion[] }
  | { name: "toetsklaar"; questions: SelQuestion[]; answers: Answers; seconds: number; standing?: Standing | null | "laden" };

type SectionLink = { id: string; title: string; levels: number[] };

/** One part: ten levels of practice rounds with explanation, and the whole part as a test. */
export function PartPractice({ partId, signedIn, rounds: initial, today, next, sections }: { partId: PartId; signedIn: boolean; rounds: RoundResult[]; today: string; next: string; sections: SectionLink[] }) {
  const part = getPart(partId)!;
  const [rounds, setRounds] = useState(initial);
  const [stage, setStage] = useState<Stage>({ name: "start" });
  const open = openStep(partId, rounds);
  const [chosen, setChosen] = useState<number | null>(null);
  const step = chosen ?? (signedIn ? open : GUEST_STEP);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    top.current?.scrollIntoView({ block: "start" });
  }, [stage.name]);
  // Without an account the rounds are kept on the device. Once there is one, they move to it, for every part at once.
  useEffect(() => {
    const kept = readLocal<GuestRound[]>(guestKey, []);
    if (!kept.length) return;
    if (!signedIn) return setRounds(guestRounds(kept, partId));
    writeLocal(guestKey, null);
    setRounds((x) => [...guestRounds(kept, partId), ...x]);
    void (async () => {
      const failed: GuestRound[] = [];
      for (const r of [...kept].reverse()) if (!(await saveRound({ part: r.part, step: r.step, round: r.round, answers: r.answers, seconds: r.seconds }).catch(() => false))) failed.unshift(r);
      if (failed.length) writeLocal(guestKey, failed);
    })();
  }, [signedIn, partId]);

  const startRound = (s: number) => {
    if (!signedIn && s > GUEST_STEP) return setStage({ name: "account" });
    const round = nextRound(partId, s, rounds);
    setStage({ name: "ronde", step: s, round, questions: roundQuestions(partId, s, round) });
  };
  const finishRound = async (s: Extract<Stage, { name: "ronde" }>, answers: Answers, seconds: number) => {
    const result: RoundResult = { part: partId, step: s.step, round: s.round, correct: s.questions.filter((q, i) => isCorrect(q, answers[i])).length, seconds, at: new Date().toISOString() };
    const all = [result, ...rounds];
    setRounds(all);
    setChosen(null);
    setStage({ name: "rondeklaar", result, opened: openStep(partId, all) > open, questions: s.questions, answers, saved: signedIn ? "laden" : true });
    if (!signedIn) return writeLocal(guestKey, addGuestRound(readLocal<GuestRound[]>(guestKey, []), { ...result, answers }));
    const saved = await saveRound({ part: partId, step: s.step, round: s.round, answers, seconds }).catch(() => false);
    setStage((x) => (x.name === "rondeklaar" && x.result === result ? { ...x, saved } : x));
  };
  const startTest = () => {
    if (!signedIn) return setStage({ name: "account" });
    const seed = newSeed();
    setStage({ name: "toets", seed, questions: makeSet(partId, part.items, seed) });
  };
  const finishTest = async (seed: number, questions: SelQuestion[], answers: Answers, seconds: number) => {
    const some = Object.values(answers).some((a) => a.length);
    setStage({ name: "toetsklaar", questions, answers, seconds, standing: some ? "laden" : undefined });
    if (!some) return;
    const standing = await saveResult({ type: "onderdeel", section: { part: partId, seed, answers, seconds } }).then((s) => s?.all ?? null, () => null);
    setStage((s) => (s.name === "toetsklaar" && s.questions === questions ? { ...s, standing } : s));
  };

  return (
    <div ref={top} className="scroll-mt-24">
      {stage.name === "start" ? (
        <div className="space-y-5">
          {signedIn ? null : <AccountNote next={next} text="Level 1 oefen je zonder account. Met een gratis account slaan we je voortgang op en kun je alle tien de levels maken." />}
          <Ladder guest={!signedIn} part={partId} rounds={rounds} open={open} step={step} today={today} theory={`${next}/theorie`} sections={sections} onStep={(s) => (!signedIn && s > GUEST_STEP ? setStage({ name: "account" }) : setChosen(s))} onStart={() => startRound(step)} />
          <div className={cn(card, "flex flex-col items-start justify-between gap-4 md:flex-row md:items-center")}>
            <div>
              <h2 className="text-xl font-semibold text-navy">Toets dit onderdeel</h2>
              <p className="mt-1.5 max-w-xl leading-relaxed text-muted-ink">{part.items} vragen in {part.minutes} minuten, van makkelijk naar moeilijk. Je ziet pas na afloop hoe je het deed en waar je staat tegenover andere oefenaars.</p>
            </div>
            <Button size="lg" variant="outline" className="shrink-0" onClick={startTest}>Start de toets</Button>
          </div>
        </div>
      ) : stage.name === "account" ? (
        <AccountGate next={next} title="Ga verder met een gratis account" text="Zonder account kun je level 1 oefenen. Met een gratis account slaan we je voortgang op, kun je alle tien de levels maken en doe je mee aan de toetsen. Je betaalt niets." onBack={() => setStage({ name: "start" })} />
      ) : stage.name === "ronde" ? (
        <Round part={partId} step={stage.step} questions={stage.questions} two={part.pick === 2} onDone={(a, s) => void finishRound(stage, a, s)} />
      ) : stage.name === "rondeklaar" ? (
        <RoundDone stage={stage} guestNext={signedIn ? null : next} rounds={rounds} today={today} onNext={() => startRound(openStep(partId, rounds))} onBack={() => setStage({ name: "start" })} />
      ) : stage.name === "toets" ? (
        <TimedSection title={part.title} questions={stage.questions} seconds={part.minutes * 60} onDone={(a, s) => void finishTest(stage.seed, stage.questions, a, s)} />
      ) : (
        <TestDone stage={stage} part={part.title} onAgain={() => setStage({ name: "start" })} />
      )}
    </div>
  );
}

function Ladder({ guest, part, rounds, open, step, today, theory, sections, onStep, onStart }: { guest: boolean; part: PartId; rounds: RoundResult[]; open: number; step: number; today: string; theory: string; sections: SectionLink[]; onStep: (s: number) => void; onStart: () => void }) {
  const now = stepState(part, step, rounds), done = todayCount(part, rounds, today), size = roundSize(part);
  const section = sections.find((s) => s.levels.includes(step)), fresh = !rounds.length;
  return (
    <section className={cn(card, "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")} aria-labelledby="levels">
      <div className="flex flex-col">
        {fresh ? (
          <div className="mb-7 rounded-lg bg-sky p-5">
            <h2 className="text-xl font-semibold text-navy">Begin met de theorie</h2>
            <p className="mt-2 leading-relaxed text-navy/90">Je leest hoe dit onderdeel werkt, hoe je het aanpakt en welke trucjes je tijd besparen. Daarna start je op level 1.</p>
            <Button asChild size="lg" className="mt-4"><Link href={theory}><BookOpen aria-hidden="true" /> Lees de theorie</Link></Button>
          </div>
        ) : null}
        <h2 id="levels" className="text-xl font-semibold text-navy">Level {step}: {stepName(part, step).toLowerCase()}</h2>
        <p className="mt-3 leading-relaxed text-navy/90">
          Een ronde heeft {size} vragen, met uitleg na elke vraag. Je haalt een ronde met {passMark(part)} goed, in gemiddeld {nr(targetSeconds(part, step))} seconden per vraag. De klok staat stil als je de uitleg leest.
        </p>
        <p className="mt-3 leading-relaxed text-navy/90">
          {step === STEPS ? "Dit is het hoogste level: iets sneller dan het tempo van de toets." : `Na ${NEEDED} gehaalde rondes gaat level ${step + 1} open. Een foutloze ronde binnen de tijd is ook genoeg.`}
        </p>
        <p className="mt-4 text-sm font-medium text-navy">{now.done ? "Level gehaald" : `${now.good} van ${NEEDED} rondes gehaald`}, {now.played} van de {ROUNDS} rondes gemaakt</p>
        {section ? <p className="mt-3"><Link href={`${theory}#${section.id}`} className="font-semibold text-blue hover:underline">Uitleg bij dit level: {section.title.toLowerCase()}</Link></p> : null}
        <div className="mt-6"><Button size="lg" variant={fresh ? "outline" : "default"} onClick={onStart}>Start een ronde op level {step}</Button></div>
        {done ? <p className="mt-6 text-sm text-muted-ink">Vandaag heb je {done} vragen van dit onderdeel gemaakt.</p> : null}
      </div>
      <ol className="divide-y divide-line lg:border-l lg:border-line lg:pl-8">
        <li>
          <Link href={theory} className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-2 hover:bg-canvas">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sky-strong text-navy"><BookOpen className="size-4" aria-hidden="true" /></span>
            <span className="flex-1 text-[0.95rem] font-medium text-navy">Theorie en trucjes</span>
          </Link>
        </li>
        {Array.from({ length: STEPS }, (_, i) => i + 1).map((s) => {
          const account = guest && s > GUEST_STEP, locked = !account && s > open, st = stepState(part, s, rounds);
          return (
            <li key={s}>
              <button type="button" disabled={locked} aria-current={s === step ? "step" : undefined} onClick={() => onStep(s)}
                className={cn("flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-2 text-left", s === step ? "bg-sky" : !locked && "hover:bg-canvas")}>
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums", st.done ? "bg-success-ink text-white" : locked || account ? "bg-canvas text-muted-ink" : "bg-blue text-white")}>{st.done ? <Check className="size-4" aria-label="gehaald" /> : s}</span>
                <span className={cn("flex-1 text-[0.95rem]", locked || account ? "text-muted-ink" : "font-medium text-navy")}>{stepName(part, s)}</span>
                {account ? <span className="shrink-0 text-sm text-muted-ink">met account</span> : locked ? <Lock className="size-4 shrink-0 text-muted-ink" aria-label="nog dicht" /> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Round({ part, step, questions, two, onDone }: { part: PartId; step: number; questions: SelQuestion[]; two: boolean; onDone: (a: Answers, seconds: number) => void }) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [checked, setChecked] = useState(false);
  const spent = useRef(0), since = useRef(0), took = useRef(0);
  useEffect(() => { since.current = performance.now(); }, [at]);
  const q = questions[at], given = answers[at] ?? [], good = isCorrect(q, given);
  const quick = part === "controleren", target = targetSeconds(part, step), last = at === questions.length - 1;

  const stop = () => { took.current = (performance.now() - since.current) / 1000; spent.current += took.current; };
  const forward = (a: Answers) => { if (last) onDone(a, Math.round(spent.current)); else { setAt(at + 1); setChecked(false); } };
  const choose = (n: number[]) => {
    const all = { ...answers, [at]: n };
    setAnswers(all);
    // Here speed is the skill: one tap is the answer, and only a mistake stops you.
    if (quick && n.length) { stop(); if (isCorrect(q, n)) forward(all); else setChecked(true); }
  };
  const check = () => { stop(); setChecked(true); };

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (e) => {
      if (checked || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const k = e.key.toLowerCase(), i = /^[1-6]$/.test(k) ? Number(k) - 1 : "abcdef".indexOf(k);
      if (i >= 0 && i < q.options.length) choose(toggle(given, i, q.answer.length));
    };
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return (
    <section aria-label="Oefenronde" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex items-center justify-between gap-4 text-sm text-muted-ink">
        <p className="tabular-nums">Level {step}, vraag {at + 1} van {questions.length}</p>
        <p>{two ? "Kies er twee" : quick ? "Zijn de rijen gelijk?" : "Kies er één"}</p>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-sky" aria-hidden="true"><div className="h-full rounded-full bg-accent-blue transition-[width]" style={{ width: `${((at + (checked ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <div className="mt-7"><QuestionView q={q} given={given} reveal={checked} onChange={choose} /></div>
      {checked ? (
        <div className={cn("mt-6 rounded-lg p-4 sm:p-5", good ? "bg-success-soft" : "bg-danger-soft")} role="status">
          <p className={cn("font-semibold", good ? "text-success-ink" : "text-danger")}>{good ? "Goed" : "Niet goed"}<span className="font-normal text-navy">, in {nr(took.current)} seconden (streef naar {nr(target)})</span></p>
          <p className="mt-1.5 max-w-2xl whitespace-pre-line leading-relaxed text-navy">{q.explain}</p>
        </div>
      ) : null}
      {quick && !checked ? null : (
        <div className="mt-6 flex justify-end">
          {checked ? <Button size="lg" autoFocus onClick={() => forward(answers)}>{last ? "Bekijk je resultaat" : "Volgende vraag"}</Button>
            : <Button size="lg" disabled={given.length !== q.answer.length} onClick={check}>Controleer</Button>}
        </div>
      )}
    </section>
  );
}

function RoundDone({ stage, guestNext, rounds, today, onNext, onBack }: { stage: Extract<Stage, { name: "rondeklaar" }>; guestNext: string | null; rounds: RoundResult[]; today: string; onNext: () => void; onBack: () => void }) {
  const { result: r, opened, questions, answers, saved } = stage;
  const size = questions.length, won = passed(r), accurate = r.correct >= passMark(r.part);
  const made = todayCount(r.part, rounds, today), st = stepState(r.part, r.step, rounds);
  const text = opened ? `Level ${r.step + 1} is open: ${stepName(r.part, r.step + 1).toLowerCase()}.`
    : won ? (st.done ? "Ronde gehaald. Dit level zit er goed in." : `Ronde gehaald. Haal er nog ${NEEDED - st.good} op dit level, dan gaat het volgende open.`)
    : accurate ? "Je antwoorden kloppen. Nu het tempo nog: maak een nieuwe ronde op dit level en probeer sneller te kiezen."
    : !inTime(r) ? "Kijk eerst rustig naar de uitleg hieronder. Eerst goed, daarna pas snel."
    : "Je bent snel genoeg, maar maakt nog te veel fouten. Neem iets meer tijd per vraag en lees de uitleg hieronder.";
  return (
    <section aria-label="Resultaat" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <h2 className="text-2xl font-semibold text-navy">{opened ? `Level ${r.step} gehaald` : won ? "Ronde gehaald" : "Nog niet gehaald"}</h2>
      <dl className="mt-5 grid max-w-md grid-cols-2 gap-6">
        <div><dt className="text-sm text-muted-ink">Goed</dt><dd className={cn("text-2xl font-semibold tabular-nums", accurate ? "text-success-ink" : "text-danger")}>{r.correct} van {size}</dd><dd className="text-sm text-muted-ink">nodig: {passMark(r.part)}</dd></div>
        <div><dt className="text-sm text-muted-ink">Tijd per vraag</dt><dd className={cn("text-2xl font-semibold tabular-nums", inTime(r) ? "text-success-ink" : "text-danger")}>{nr(r.seconds / size)} s</dd><dd className="text-sm text-muted-ink">streef naar {nr(targetSeconds(r.part, r.step))} s</dd></div>
      </dl>
      <p className="mt-5 max-w-2xl leading-relaxed text-navy">{text}</p>
      <p className="mt-2 text-sm text-muted-ink">Vandaag heb je {made} vragen van dit onderdeel gemaakt.</p>
      {saved === false ? <p className="mt-2 text-sm text-danger" role="status">Deze ronde kon niet worden opgeslagen. Controleer je verbinding.</p> : null}
      <div className="mt-6 flex flex-wrap gap-3"><Button size="lg" onClick={onNext}>Volgende ronde</Button><Button size="lg" variant="outline" onClick={onBack}>Naar de levels</Button></div>
      {guestNext ? <AccountNote className="mt-8 bg-canvas" next={guestNext} title={opened ? `Ga door naar level ${r.step + 1}` : undefined} text={opened ? "Met een gratis account ga je verder met de volgende levels en slaan we je voortgang op. De rondes die je op dit apparaat hebt gemaakt, nemen we mee." : "Deze ronde staat nu alleen op dit apparaat. Maak een gratis account, dan slaan we je voortgang op en kun je alle levels maken."} /> : null}
      <div className="mt-8 border-t border-line pt-6"><h3 className="mb-2 font-semibold text-navy">Bekijk je antwoorden</h3><ReviewList questions={questions} answers={answers} /></div>
    </section>
  );
}

function TestDone({ stage, part, onAgain }: { stage: Extract<Stage, { name: "toetsklaar" }>; part: string; onAgain: () => void }) {
  const { questions, answers, seconds, standing } = stage;
  const correct = questions.filter((q, i) => isCorrect(q, answers[i])).length;
  const done = questions.filter((q, i) => answers[i]?.length === q.answer.length).length;
  const accuracy = done ? correct / done : 0;
  const advice = !done ? "Je hebt nog niets ingevuld. Oefen eerst een paar levels, dan weet je wat er van je wordt gevraagd."
    : accuracy < 0.6 ? "Je hebt meer aan nauwkeurig werken dan aan snelheid. Oefen eerst verder in de levels."
    : done < questions.length * 0.6 ? "Je antwoorden kloppen meestal, maar je kwam niet ver. Ga eerder door als je vastloopt, en gok aan het eind."
    : "Je tempo en je nauwkeurigheid zijn in balans. Besteed je oefentijd nu aan een onderdeel dat je lastiger vindt.";
  return (
    <section aria-label="Resultaat" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <h2 className="text-2xl font-semibold text-navy">{correct} van de {questions.length} goed</h2>
      <p className="mt-1.5 text-muted-ink">{part}: {done} ingevuld in {clock(seconds)}, waarvan {Math.round(accuracy * 100)}% goed.</p>
      <p className="mt-4 max-w-2xl leading-relaxed text-navy">{advice}</p>
      {standing !== undefined ? <div className="mt-5 border-t border-line pt-5"><StandingNote standing={standing} /></div> : null}
      <div className="mt-6"><Button size="lg" onClick={onAgain}>Terug naar de levels</Button></div>
      <div className="mt-8 border-t border-line pt-6"><h3 className="mb-2 font-semibold text-navy">Bekijk je antwoorden</h3><ReviewList questions={questions} answers={answers} /></div>
    </section>
  );
}
