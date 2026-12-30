"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SelQuestion } from "@/lib/selectie/types";
import { cn } from "@/lib/utils";
import { QuestionView, toggle } from "./question-view";
import type { Answers } from "./review-list";
import { clock, useTimer } from "./use-timer";

export type SectionState = { answers: Answers; stars: number[]; at: number; left: number };

/** One timed part. Within it you can go back and star questions; when the clock ends, the part ends. */
export function TimedSection({ title, questions, seconds, initial, onProgress, onDone }: {
  title: string; questions: SelQuestion[]; seconds: number; initial?: SectionState;
  onProgress?: (s: SectionState) => void; onDone: (answers: Answers, usedSeconds: number) => void;
}) {
  const [answers, setAnswers] = useState<Answers>(initial?.answers ?? {});
  const [stars, setStars] = useState<number[]>(initial?.stars ?? []);
  const [at, setAt] = useState(initial?.at ?? 0);
  const [confirm, setConfirm] = useState(false);
  const left = useTimer(initial?.left ?? seconds, () => onDone(answers, seconds));
  const q = questions[at], given = answers[at] ?? [], last = at === questions.length - 1;
  const quick = q.part === "controleren";

  const progress = useRef(onProgress);
  useEffect(() => { progress.current = onProgress; });
  useEffect(() => { progress.current?.({ answers, stars, at, left }); }, [answers, stars, at, left]);

  const go = useCallback((i: number) => { setAt(Math.max(0, Math.min(questions.length - 1, i))); setConfirm(false); }, [questions.length]);
  const choose = (next: number[]) => {
    setAnswers((a) => ({ ...a, [at]: next }));
    if (quick && next.length && !last) go(at + 1);
  };

  // Keyboard: a-f or 1-6 choose, arrows move.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") return go(at + 1);
      if (e.key === "ArrowLeft") return go(at - 1);
      const k = e.key.toLowerCase(), i = /^[1-6]$/.test(k) ? Number(k) - 1 : "abcdef".indexOf(k);
      if (k.length === 1 && i >= 0 && i < q.options.length) choose(toggle(given, i, q.answer.length));
    };
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const filled = questions.filter((x, i) => answers[i]?.length === x.answer.length).length;
  return (
    <section aria-label={title} className="rounded-xl border border-line bg-white shadow-[var(--shadow-card)]">
      <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-navy">{title}</h2>
          <p className="text-sm tabular-nums text-muted-ink">Vraag {at + 1} van {questions.length}, {filled} ingevuld</p>
        </div>
        <p className={cn("rounded-md px-3 py-1.5 text-lg font-semibold tabular-nums", left <= 30 ? "bg-danger-soft text-danger" : "bg-sky text-navy")} role="timer" aria-label={`Nog ${clock(left)}`}>{clock(left)}</p>
      </header>
      <div className="px-4 py-6 sm:px-8 sm:py-8">
        <p className="mb-5 text-center text-sm text-muted-ink">{q.answer.length === 2 ? "Kies er twee" : quick ? "Zijn de rijen gelijk?" : "Kies er één"}</p>
        <QuestionView q={q} given={given} onChange={choose} />
      </div>
      <footer className="border-t border-line px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="lg" onClick={() => go(at - 1)} disabled={at === 0}><ChevronLeft aria-hidden="true" /><span className="max-sm:sr-only">Vorige</span></Button>
          <Button variant="ghost" size="lg" aria-pressed={stars.includes(at)} onClick={() => setStars((s) => (s.includes(at) ? s.filter((x) => x !== at) : [...s, at]))}>
            <Star className={cn(stars.includes(at) && "fill-current text-blue")} aria-hidden="true" /> {stars.includes(at) ? "Ster weghalen" : "Ster zetten"}
          </Button>
          {last ? <Button size="lg" onClick={() => setConfirm(true)}>Klaar</Button> : <Button size="lg" onClick={() => go(at + 1)}><span className="max-sm:sr-only">Volgende</span><ChevronRight aria-hidden="true" /></Button>}
        </div>
        <details className="mt-4 text-sm" open={stars.length > 0 || undefined}>
          <summary className="cursor-pointer font-medium text-blue">Overzicht van de vragen</summary>
          <ol className="mt-3 flex flex-wrap gap-1.5">
            {questions.map((x, i) => (
              <li key={i}>
                <button type="button" onClick={() => go(i)} aria-current={i === at ? "true" : undefined} aria-label={`Vraag ${i + 1}${answers[i]?.length ? ", ingevuld" : ""}${stars.includes(i) ? ", met ster" : ""}`}
                  className={cn("relative size-9 rounded-md border text-xs font-semibold tabular-nums", answers[i]?.length === x.answer.length ? "border-accent-blue/40 bg-sky text-navy" : "border-line bg-white text-muted-ink", i === at && "ring-2 ring-navy")}>
                  {i + 1}
                  {stars.includes(i) ? <Star className="absolute -right-1 -top-1 size-3.5 fill-blue text-blue" aria-hidden="true" /> : null}
                </button>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => setConfirm(true)} className="mt-4 font-semibold text-blue hover:underline">Dit onderdeel nu afronden</button>
        </details>
        {confirm ? (
          <div className="mt-4 rounded-lg bg-sky p-4" role="alert">
            <p className="text-sm text-navy">
              {filled < questions.length ? `Er staan nog ${questions.length - filled} vragen open. Een gok kost geen punten. ` : ""}
              Na het afronden kun je niet meer terug.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => onDone(answers, seconds - left)}>Afronden</Button>
              <Button variant="outline" onClick={() => setConfirm(false)}>Nog even verder</Button>
            </div>
          </div>
        ) : null}
      </footer>
    </section>
  );
}
