"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { saveResult } from "@/app/selectie-geneeskunde-leiden/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getDay, type Slide, type TestQuestion } from "@/lib/selectie/dagen";
import type { Standing } from "@/lib/selectie/server";
import { isCorrect, type SelQuestion } from "@/lib/selectie/types";
import { cn } from "@/lib/utils";
import { AccountGate } from "./account-gate";
import { LineChart } from "./line-chart";
import { ReviewList, type Answers } from "./review-list";
import { StandingNote } from "./standing-note";
import { TimedSection } from "./timed-section";
import { clock, readLocal, useTimer, writeLocal } from "./use-timer";

const asQuestion = (t: TestQuestion): SelQuestion => ({ part: "college", level: 2, prompt: t.q, options: t.options.map((text) => ({ text })), answer: [t.right], explain: `${t.explain} (College ${t.lecture})` });

/** Pass mark at 55% correct, rising in a straight line to a 10; an indication, Leiden does not publish its own. */
const grade = (correct: number, total: number) => {
  const p = correct / total;
  return (p < 0.55 ? 1 + (4.5 * p) / 0.55 : 5.5 + (4.5 * (p - 0.55)) / 0.45).toFixed(1).replace(".", ",");
};

/** A practice education day: three lectures you see once, group questions, and the final test without notes. */
export function EducationDayRunner({ dayId, signedIn, next }: { dayId: string; signedIn: boolean; next: string }) {
  const day = getDay(dayId)!;
  const key = `medivo-selectie-dag-${day.id}`;
  // 0-2 lectures, 3 tasks, 4 before the test, 5 test, 6 result
  const [step, setStep] = useState(-1);
  const [notes, setNotes] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [standing, setStanding] = useState<Standing | null | "laden" | undefined>();
  const questions = useMemo(() => day.test.questions.map(asQuestion), [day]);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => setNotes(readLocal(key, "")), [key]);
  useEffect(() => { if (step >= 0) top.current?.scrollIntoView({ block: "start" }); }, [step]);
  const note = (v: string) => { setNotes(v); writeLocal(key, v || null); };

  const finish = async (a: Answers, seconds: number) => {
    setAnswers(a); setStep(6);
    if (!Object.values(a).some((x) => x.length)) return;
    setStanding("laden");
    setStanding(await saveResult({ type: "dag", id: day.id, answers: a, seconds }).then((s) => s?.all ?? null, () => null));
  };

  const steps = [...day.lectures.map((l, i) => `College ${i + 1}: ${l.title}`), "Groepsopdracht", "Eindtoets"];
  if (step < 0) {
    return (
      <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
        <h2 className="text-xl font-semibold text-navy">Het programma</h2>
        <ol className="mt-4 divide-y divide-line">
          {steps.map((s, i) => <li key={s} className="flex justify-between gap-4 py-3 text-navy"><span>{s}</span><span className="shrink-0 text-muted-ink">{i < 3 ? `${day.lectures[i].minutes} min` : i === 3 ? "ongeveer 30 min" : `${day.test.minutes} min`}</span></li>)}
        </ol>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted-ink">
          Je ziet elk college één keer. Bij de eindtoets heb je geen aantekeningen, net als op de onderwijsdag. Typ dus niet alles over: <a href="#aantekeningen" className="font-medium text-blue underline underline-offset-2 hover:text-navy">zo maak je handige aantekeningen</a>. Het eerste college kun je zonder account bekijken.
        </p>
        <Button size="lg" className="mt-6" onClick={() => setStep(0)}>Begin met college 1</Button>
      </div>
    );
  }
  return (
    <div ref={top} className="scroll-mt-24">
      <ol className="mb-5 grid grid-cols-5 gap-1.5" aria-label="Voortgang">
        {steps.map((s, i) => <li key={s} aria-current={Math.min(step, 4) === i ? "step" : undefined}><span className={cn("block h-1.5 rounded-full", i <= step ? "bg-blue" : "bg-sky-strong")} /><span className="mt-1.5 block truncate text-xs text-muted-ink max-sm:sr-only">{i < 3 ? `College ${i + 1}` : s}</span></li>)}
      </ol>
      {step >= 1 && !signedIn ? (
        <AccountGate next={next} title="Maak een gratis account om verder te gaan" text="Je hebt het eerste college gezien. Met een gratis account maak je de hele dag af, inclusief de eindtoets met uitleg." />
      ) : step <= 2 ? (
        <LectureView key={step} index={step} title={day.lectures[step].title} slides={day.lectures[step].slides} minutes={day.lectures[step].minutes} notes={notes} onNotes={note} onDone={() => setStep(step + 1)} />
      ) : step === 3 ? (
        <Tasks tasks={day.tasks} notes={notes} onNotes={note} onDone={() => setStep(4)} />
      ) : step === 4 ? (
        <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
          <h2 className="text-2xl font-semibold text-navy">Eindtoets</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-navy">{questions.length} vragen in {day.test.minutes} minuten. Leg je aantekeningen weg. Beantwoord nu eerst elk leerdoel dat je opschreef uit je hoofd. Dat kost een paar minuten en haalt de stof terug.</p>
          <Button size="lg" className="mt-6" onClick={() => setStep(5)}>Start de toets</Button>
        </div>
      ) : step === 5 ? (
        <TimedSection title={`Eindtoets ${day.title.toLowerCase()}`} questions={questions} seconds={day.test.minutes * 60} onDone={(a, s) => void finish(a, s)} />
      ) : (
        <DayResult questions={questions} test={day.test.questions} answers={answers} standing={standing} onAgain={() => { setStep(-1); setStanding(undefined); note(""); }} />
      )}
    </div>
  );
}

function Notes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-[var(--shadow-card)] sm:p-5">
      <label htmlFor="aantekeningen" className="font-semibold text-navy">Je aantekeningen</label>
      <p className="mt-1 text-sm text-muted-ink">Op papier mag ook. Dit blijft op je eigen apparaat.</p>
      <Textarea id="aantekeningen" value={value} onChange={(e) => onChange(e.target.value)} className="mt-3 min-h-40 bg-white lg:min-h-72" placeholder="Begin met de leerdoelen. Daarna in je eigen woorden: oorzaak → gevolg, getallen, verschillen, uitzonderingen" />
    </div>
  );
}

function LectureView({ index, title, slides, minutes, notes, onNotes, onDone }: { index: number; title: string; slides: Slide[]; minutes: number; notes: string; onNotes: (v: string) => void; onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [over, setOver] = useState(false);
  const left = useTimer(minutes * 60, () => setOver(true));
  const last = at === slides.length - 1;
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label={title} className="rounded-xl border border-line bg-white shadow-[var(--shadow-card)]">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 sm:px-8">
          <h2 className="font-semibold text-navy">College {index + 1}: {title}</h2>
          <p className="shrink-0 rounded-md bg-sky px-3 py-1.5 font-semibold tabular-nums text-navy" role="timer" aria-label={`Nog ${clock(left)}`}>{clock(left)}</p>
        </header>
        {over ? (
          <div className="px-5 py-10 sm:px-8"><p className="max-w-xl leading-relaxed text-navy">De tijd voor dit college is om. Op de onderwijsdag gaat de docent dan ook verder. Kijk of je aantekeningen kloppen en ga door.</p></div>
        ) : <div className="min-h-80 px-5 py-7 sm:px-8 sm:py-9" aria-live="polite"><SlideView slide={slides[at]} /></div>}
        <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-8">
          <p className="text-sm tabular-nums text-muted-ink">{over ? "" : `Dia ${at + 1} van ${slides.length}`}</p>
          {over || last ? <Button size="lg" onClick={onDone}>{index < 2 ? `Naar college ${index + 2}` : "Naar de groepsopdracht"}</Button> : <Button size="lg" onClick={() => setAt(at + 1)}>Volgende dia <ArrowRight aria-hidden="true" /></Button>}
        </footer>
      </section>
      <Notes value={notes} onChange={onNotes} />
    </div>
  );
}

function SlideView({ slide }: { slide: Slide }) {
  return (
    <>
      <h3 className="text-2xl font-semibold tracking-[-0.01em] text-navy">{slide.title}</h3>
      <div className="mt-4 max-w-2xl space-y-3 text-[1.02rem] leading-relaxed text-navy/90">{slide.body.map((b) => <p key={b}>{b}</p>)}</div>
      {slide.image ? (
        <figure className="mt-6">
          <a href={slide.image.src} target="_blank" rel="noopener" className="inline-block" aria-label="Open het beeld groot in een nieuw tabblad">
            <Image src={slide.image.src} width={slide.image.width} height={slide.image.height} alt={slide.image.alt} sizes="(min-width: 1024px) 720px, 100vw" className="max-h-[32rem] w-auto rounded-lg border border-line" />
          </a>
          <figcaption className="mt-2 text-xs text-muted-ink">Klik op het beeld om het te vergroten. Bron: <a href={slide.image.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-navy">{slide.image.credit}</a></figcaption>
        </figure>
      ) : null}
      {slide.flow ? (
        <ol className="mt-6 max-w-2xl space-y-1.5">
          {slide.flow.map((f, i) => <li key={f} className="flex items-center gap-3 rounded-lg bg-sky px-4 py-2.5 text-navy"><span className="w-4 shrink-0 font-semibold tabular-nums text-blue">{i + 1}</span>{f}</li>)}
        </ol>
      ) : null}
      {slide.table ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[26rem] text-left text-[0.95rem] text-navy">
            <thead><tr className="border-b border-navy/20">{slide.table.head.map((h, i) => <th key={i} scope="col" className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{slide.table.rows.map((r) => <tr key={r[0]} className="border-b border-line last:border-0">{r.map((c, i) => i ? <td key={i} className="py-2.5 pr-4">{c}</td> : <th key={i} scope="row" className="py-2.5 pr-4 font-medium">{c}</th>)}</tr>)}</tbody>
          </table>
        </div>
      ) : null}
      {slide.chart ? <LineChart {...slide.chart} /> : null}
    </>
  );
}

function Tasks({ tasks, notes, onNotes, onDone }: { tasks: { question: string; model: string }[]; notes: string; onNotes: (v: string) => void; onDone: () => void }) {
  const [open, setOpen] = useState<number[]>([]);
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="opdracht" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
        <h2 id="opdracht" className="text-2xl font-semibold text-navy">Groepsopdracht</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-ink">Op de onderwijsdag werk je de stof na de colleges in groepjes uit. Doe dit met iemand die ook meedoet, of ga zelf aan de slag als je daar meer uit haalt. Neem hier ongeveer 30 minuten voor. Vergelijk daarna pas met het voorbeeldantwoord en ga door tot je snapt waarom het klopt.</p>
        <ol className="mt-7 space-y-9">
          {tasks.map((t, i) => (
            <li key={t.question}>
              <label htmlFor={`opdracht-${i}`} className="block max-w-2xl font-medium leading-relaxed text-navy">{i + 1}. {t.question}</label>
              <Textarea id={`opdracht-${i}`} className="mt-3 min-h-24 bg-white" />
              {open.includes(i) ? <p className="mt-3 rounded-lg bg-sky p-4 leading-relaxed text-navy" role="status"><strong>Voorbeeldantwoord.</strong> {t.model}</p>
                : <Button variant="outline" className="mt-3" onClick={() => setOpen([...open, i])}>Bekijk het voorbeeldantwoord</Button>}
            </li>
          ))}
        </ol>
        <Button size="lg" className="mt-9" onClick={onDone}>Naar de eindtoets</Button>
      </section>
      <div className="lg:sticky lg:top-24"><Notes value={notes} onChange={onNotes} /></div>
    </div>
  );
}

function DayResult({ questions, test, answers, standing, onAgain }: { questions: SelQuestion[]; test: TestQuestion[]; answers: Answers; standing: Standing | null | "laden" | undefined; onAgain: () => void }) {
  const good = questions.map((q, i) => isCorrect(q, answers[i]));
  const correct = good.filter(Boolean).length;
  const per = [1, 2, 3].map((l) => { const own = test.map((t, i) => (t.lecture === l ? i : -1)).filter((i) => i >= 0); return { l, right: own.filter((i) => good[i]).length, n: own.length }; });
  const worst = [...per].sort((a, b) => a.right / a.n - b.right / b.n)[0];
  return (
    <section aria-label="Resultaat" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <h2 className="text-2xl font-semibold text-navy">{correct} van de {questions.length} goed, ongeveer een {grade(correct, questions.length)}</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-muted-ink">Bij dit cijfer ligt de voldoende op 55% goed. Dat is onze eigen grens. In Leiden bepaalt je plaats tussen de andere kandidaten het resultaat.</p>
      {standing !== undefined ? <div className="mt-5"><StandingNote standing={standing} /></div> : null}
      <ul className="mt-6 max-w-md space-y-2">{per.map((p) => <li key={p.l} className="flex justify-between border-b border-line pb-2 text-navy"><span>College {p.l}</span><span className="tabular-nums">{p.right} van {p.n} goed</span></li>)}</ul>
      {worst.right < worst.n ? <p className="mt-5 max-w-2xl leading-relaxed text-navy">Je verloor de meeste punten bij college {worst.l}. Leg je aantekeningen van dat college naast de uitleg hieronder. Stond het antwoord erin? Dan ging het mis bij het ophalen. Stond het er niet in? Dan kun je beter noteren.</p> : null}
      <div className="mt-8 border-t border-line pt-6"><h3 className="mb-2 text-lg font-semibold text-navy">Bekijk je antwoorden</h3><ReviewList questions={questions} answers={answers} /></div>
      <Button size="lg" variant="outline" className="mt-8" onClick={onAgain}>Dag opnieuw doen</Button>
    </section>
  );
}
