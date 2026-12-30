"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { saveResult } from "@/app/selectie-geneeskunde-leiden/actions";
import { Button } from "@/components/ui/button";
import { isCorrect, makeSet, parts, type PartId } from "@/lib/selectie";
import type { Standings } from "@/lib/selectie/server";
import { cn } from "@/lib/utils";
import { ReviewList, type Answers } from "./review-list";
import { StandingNote } from "./standing-note";
import { TimedSection, type SectionState } from "./timed-section";
import { newSeed, readLocal, writeLocal } from "./use-timer";
import { WorkedExample } from "./worked-example";

const key = "medivo-selectie-proeftoets";
type Done = { part: PartId; seed: number; answers: Answers; seconds: number };
type Run = { half: boolean; seeds: number[]; done: Done[]; running: SectionState | null };

const itemsOf = (i: number, half: boolean) => (half ? parts[i].items / 2 : parts[i].items);
const secondsOf = (i: number, half: boolean) => parts[i].minutes * (half ? 30 : 60);

/** All eight parts in order, each with its own clock; the run is kept on the device so a reload loses nothing. */
export function MockTest() {
  const [run, setRun] = useState<Run | null>(null);
  const [saved, setSaved] = useState<Run | null>(null);
  const [standing, setStanding] = useState<Standings | null | "laden" | undefined>();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => setSaved(readLocal<Run | null>(key, null)), []);

  const step = run?.done.length ?? -1;
  const screen = `${step}-${Boolean(run?.running)}`;
  useEffect(() => { if (step >= 0) top.current?.scrollIntoView({ block: "start" }); }, [screen, step]);

  const update = (next: Run | null) => { setRun(next); writeLocal(key, next && next.done.length < parts.length ? next : null); };
  const start = (half: boolean) => { setStanding(undefined); update({ half, seeds: parts.map(newSeed), done: [], running: null }); };
  const questions = useMemo(
    () => (run && step < parts.length ? makeSet(parts[step].id, itemsOf(step, run.half), run.seeds[step]) : []),
    [run?.seeds, run?.half, step], // eslint-disable-line react-hooks/exhaustive-deps -- the set depends on the seed only
  );

  const finish = async (answers: Answers, seconds: number) => {
    if (!run) return;
    const done = [...run.done, { part: parts[step].id, seed: run.seeds[step], answers, seconds }];
    update({ ...run, done, running: null });
    if (done.length < parts.length || !done.some((d) => Object.values(d.answers).some((a) => a.length))) return;
    setStanding("laden");
    setStanding(await saveResult({ type: "proeftoets", half: run.half, sections: done }).catch(() => null));
  };

  if (!run) {
    return (
      <div className="space-y-5">
        {saved ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent-blue/40 bg-sky p-5">
            <p className="text-navy">Je hebt nog een toets openstaan. Je bent bij {parts[saved.done.length].title.toLowerCase()}.</p>
            <div className="flex gap-2"><Button onClick={() => setRun(saved)}>Ga verder</Button><Button variant="outline" onClick={() => { setSaved(null); writeLocal(key, null); }}>Verwijderen</Button></div>
          </div>
        ) : null}
        <div className="grid gap-5 md:grid-cols-2">
          {[{ half: false, title: "Hele toets", time: "8 onderdelen met elk een eigen tijd, samen 102 minuten", text: "Alle onderdelen op volle lengte. Doe deze op een laptop, op een rustige plek, met pen en kladpapier." }, { half: true, title: "Halve toets", time: "8 onderdelen met elk een eigen tijd, samen 51 minuten", text: "De helft van de vragen in de helft van de tijd, dus in hetzelfde tempo. Geschikt als eerste meting of voor doordeweeks." }].map((t) => (
            <div key={t.title} className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
              <h2 className="text-xl font-semibold text-navy">{t.title}</h2>
              <p className="mt-1 font-medium text-blue">{t.time}</p>
              <p className="mb-6 mt-3 leading-relaxed text-muted-ink">{t.text}</p>
              <Button size="lg" variant={t.half ? "outline" : "default"} className="mt-auto self-start" onClick={() => start(t.half)}>Start de {t.title.toLowerCase()}</Button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (step >= parts.length) return <div ref={top} className="scroll-mt-24"><MockResult run={run} standing={standing} onAgain={() => { setSaved(null); update(null); }} /></div>;

  const part = parts[step];
  return (
    <div ref={top} className="scroll-mt-24">
      <p className="mb-3 text-sm font-medium text-muted-ink">Onderdeel {step + 1} van {parts.length}</p>
      {run.running ? (
        <TimedSection key={step} title={part.title} questions={questions} seconds={secondsOf(step, run.half)} initial={run.running}
          onProgress={(running) => writeLocal(key, { ...run, running })} onDone={(a, s) => void finish(a, s)} />
      ) : (
        <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
          <h2 className="text-2xl font-semibold text-navy">{part.title}</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-navy">{part.task}</p>
          <p className="mt-2 text-muted-ink">{itemsOf(step, run.half)} vragen in {String(secondsOf(step, run.half) / 60).replace(".", ",")} minuten. Een fout antwoord kost geen punten. De klok loopt nog niet.</p>
          <WorkedExample key={part.id} q={makeSet(part.id, 3, 27, 1)[1]} />
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button size="lg" onClick={() => update({ ...run, running: { answers: {}, stars: [], at: 0, left: secondsOf(step, run.half) } })}>Start de klok</Button>
            <p className="text-sm text-muted-ink">{step ? "Neem gerust even pauze." : "Na elk onderdeel kun je even pauzeren."}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function MockResult({ run, standing, onAgain }: { run: Run; standing: Standings | null | "laden" | undefined; onAgain: () => void }) {
  const rows = useMemo(() => run.done.map((d, i) => {
    const questions = makeSet(d.part, itemsOf(i, run.half), d.seed);
    return { ...d, title: parts[i].title, questions, total: questions.length, correct: questions.filter((q, k) => isCorrect(q, d.answers[k])).length, filled: questions.filter((q, k) => d.answers[k]?.length === q.answer.length).length };
  }), [run]);
  const [open, setOpen] = useState(0);
  const better = (part: PartId) => {
    const b = standing && standing !== "laden" ? standing.parts[part]?.betterThan : null;
    return b == null ? null : <span className="block font-medium text-navy">beter dan {b}%</span>;
  };
  const correct = rows.reduce((t, r) => t + r.correct, 0), total = rows.reduce((t, r) => t + r.total, 0);
  const weakest = [...rows].sort((a, b) => a.correct / a.total - b.correct / b.total).slice(0, 2);
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <h2 className="text-2xl font-semibold text-navy">{correct} van de {total} goed</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-muted-ink">
        Dit is geen cijfer. Bij de echte test telt hoe je scoort ten opzichte van de andere kandidaten. Gebruik dit om te zien waar je de meeste winst haalt.
      </p>
      {standing !== undefined ? <div className="mt-5"><StandingNote standing={standing === "laden" ? standing : standing?.all ?? null} /></div> : null}
      <ul className="mt-8 space-y-4">
        {rows.map((r) => (
          <li key={r.part} className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[11rem_1fr_10rem]">
            <span className="font-medium text-navy">{r.title}</span>
            <span className="h-3 overflow-hidden rounded-full bg-sky" aria-hidden="true">
              <span className="relative block h-full bg-sky-strong" style={{ width: `${(r.filled / r.total) * 100}%` }}><span className="block h-full bg-blue" style={{ width: `${r.filled ? (r.correct / r.filled) * 100 : 0}%` }} /></span>
            </span>
            <span className="text-sm tabular-nums text-muted-ink">{r.correct} goed, {r.filled} gedaan{better(r.part)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted-ink">Donkerblauw is goed. Lichtblauw is ingevuld, maar fout.</p>
      <div className="mt-8 rounded-lg bg-sky p-5">
        <h3 className="font-semibold text-navy">Hier begin je mee</h3>
        <p className="mt-1.5 leading-relaxed text-navy">
          {weakest.map((w, i) => <span key={w.part}>{i ? " en " : ""}<Link className="font-semibold text-blue underline underline-offset-2" href={`/selectie-geneeskunde-leiden/oefenen/${w.part}`}>{i ? w.title.toLowerCase() : w.title}</Link></span>)} kosten je nu de meeste punten.
          Ga daar verder in de levels en geef ze deze week extra tijd.
        </p>
      </div>
      <h3 className="mt-10 text-lg font-semibold text-navy">Bekijk je antwoorden</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {rows.map((r, i) => <button key={r.part} type="button" aria-pressed={open === i} onClick={() => setOpen(i)} className={cn("rounded-md border px-3 py-2 text-sm font-medium", open === i ? "border-accent-blue bg-sky text-navy" : "border-line text-muted-ink hover:border-accent-blue/60")}>{r.title}</button>)}
      </div>
      <div className="mt-5"><ReviewList key={open} questions={rows[open].questions} answers={rows[open].answers} /></div>
      <Button size="lg" variant="outline" className="mt-8" onClick={onAgain}>Nieuwe toets</Button>
    </div>
  );
}
