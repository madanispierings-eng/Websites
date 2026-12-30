"use client";

import { useState } from "react";
import { isCorrect, type SelQuestion } from "@/lib/selectie/types";
import { cn } from "@/lib/utils";
import { QuestionView } from "./question-view";

export type Answers = Record<number, number[]>;

/** Every question of a finished test as a numbered square; choosing one shows the worked answer. */
export function ReviewList({ questions, answers }: { questions: SelQuestion[]; answers: Answers }) {
  const [open, setOpen] = useState(() => Math.max(0, questions.findIndex((q, i) => answers[i]?.length && !isCorrect(q, answers[i]))));
  const q = questions[open];
  return (
    <div>
      <p className="text-sm text-muted-ink">Kies een nummer. Groen is goed, rood is fout en wit is niet ingevuld.</p>
      <ol className="mt-3 flex flex-wrap gap-1.5">
        {questions.map((x, i) => {
          const done = Boolean(answers[i]?.length), good = isCorrect(x, answers[i]);
          return (
            <li key={i}>
              <button type="button" onClick={() => setOpen(i)} aria-current={open === i ? "true" : undefined}
                aria-label={`Vraag ${i + 1}, ${good ? "goed" : done ? "fout" : "niet ingevuld"}`}
                className={cn("size-9 rounded-md border text-xs font-semibold tabular-nums", good ? "border-success/40 bg-success-soft text-success-ink" : done ? "border-danger/40 bg-danger-soft text-danger" : "border-line bg-white text-muted-ink", open === i && "ring-2 ring-navy")}>
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 rounded-xl border border-line p-4 sm:p-6">
        <p className="mb-5 text-sm font-medium text-muted-ink">Vraag {open + 1}{answers[open]?.length ? "" : ", niet ingevuld"}</p>
        <QuestionView q={q} given={answers[open] ?? []} reveal />
        <p className="mt-5 max-w-2xl whitespace-pre-line leading-relaxed text-navy"><strong>Uitleg.</strong> {q.explain}</p>
      </div>
    </div>
  );
}
