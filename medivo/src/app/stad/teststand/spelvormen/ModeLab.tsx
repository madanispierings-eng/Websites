"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "@/components/city/city.css";
import { MODES } from "@/components/city/task/modes";
import { TaskRunner } from "@/components/city/task/TaskRunner";
import { BTN_QUIET, SOFT } from "@/components/city/task/ui";
import { evaluate } from "@/lib/city/evaluate";
import type { Fixture } from "@/lib/city/fixtures";
import { rng } from "@/lib/city/random";
import { makeSlot } from "@/lib/city/selection";
import type { Evaluation, Media, TaskResponse } from "@/lib/city/types";
import { cn } from "@/lib/utils";

type Partial = { response: TaskResponse; lockedSteps: string[]; assisted: boolean };
interface Run { id: string; round: number; initial: Partial | null; done: { evaluation: Evaluation; response: TaskResponse } | null }

const KEY = "stad-spelvormenlab";
const start = (id: string, round = 0): Run => ({ id, round, initial: null, done: null });

/** Speelt per spelvorm de testopdracht. De tussenstand staat alleen in dit tabblad. */
export function ModeLab({ fixtures, media, names }: { fixtures: Fixture[]; media: Media[]; names: Record<string, string> }) {
  const [run, setRun] = useState<Run | null>(null);
  const [reduced, setReduced] = useState(false);
  const partial = useRef<Partial | null>(null);
  const map = useMemo(() => new Map(media.map((m) => [m.id, m])), [media]);

  useEffect(() => {
    const saved = sessionStorage.getItem(KEY);
    const parsed = saved ? (JSON.parse(saved) as Run) : null;
    setRun(parsed && fixtures.some((f) => f.question.id === parsed.id) ? parsed : start(fixtures[0].question.id));
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [fixtures]);
  const open = (next: Run) => { partial.current = next.initial; sessionStorage.setItem(KEY, JSON.stringify(next)); setRun(next); };

  const question = run && fixtures.find((f) => f.question.id === run.id)?.question;
  const order = useMemo(() => (question && run ? makeSlot(question, "lab", rng(run.round + 7)).optionOrder : undefined), [question, run]);

  return (
    <main className="stad min-h-svh bg-[var(--stad-paper)] px-4 py-6 font-sans md:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold">Spelvormenlab</h1>
        <p className={cn("mt-1", SOFT)}>Testinhoud. Hier levert niets munten of voortgang op.</p>
        <div className="mb-8 mt-5 flex flex-wrap items-end gap-3 border-b border-[var(--stad-paper-3)] pb-5">
          <label className="grid min-w-0 flex-1 basis-64 gap-1 text-sm font-medium">
            Spelvorm
            <select className="min-h-11 w-full rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper)] px-3 text-base" value={run?.id ?? ""} onChange={(e) => open(start(e.target.value))}>
              {fixtures.map(({ question: q }) => <option key={q.id} value={q.id}>{q.modeId} {MODES[q.modeId].title}{q.id.split(".")[2] ? ` (${q.id.split(".")[2]})` : ""}</option>)}
            </select>
          </label>
          <button type="button" className={BTN_QUIET} disabled={!run} onClick={() => run && open(start(run.id, run.round + 1))}>Opnieuw</button>
          <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5 accent-[var(--stad-action)]" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />Minder beweging</label>
        </div>
        {run && question && (
          <TaskRunner
            taskKey={`${run.id}:${run.round}`} task={question} media={map} optionOrder={order} initial={run.initial} reducedMotion={reduced} allowHint
            regionName={(id) => names[id] ?? null}
            onPartial={(p) => { partial.current = p; sessionStorage.setItem(KEY, JSON.stringify({ ...run, initial: p })); }}
            onSubmit={(response, assisted) => { const next = { ...run, initial: partial.current, done: { response, evaluation: evaluate(question, response, { assisted }) } }; sessionStorage.setItem(KEY, JSON.stringify(next)); setRun(next); }}
            evaluation={run.done?.evaluation ?? null} submitted={run.done?.response ?? null}
          />
        )}
      </div>
    </main>
  );
}
