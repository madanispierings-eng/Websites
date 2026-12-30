"use client";

import { Check, X } from "lucide-react";
import { letters, type SelQuestion } from "@/lib/selectie/types";
import { cn } from "@/lib/utils";
import { FigureView } from "./figure-view";

/** A click on a third option replaces the oldest choice, so changing your mind takes one click. */
export const toggle = (given: number[], i: number, pick: number) =>
  given.includes(i) ? given.filter((x) => x !== i) : [...given, i].slice(-pick);

/** One question of the capacity test: the prompt or figure with its options, and after answering which were right. */
export function QuestionView({ q, given, onChange, reveal = false }: { q: SelQuestion; given: number[]; onChange?: (next: number[]) => void; reveal?: boolean }) {
  const figures = "fig" in q.options[0];
  const strings = q.part === "controleren";
  return (
    <div>
      {q.prompt ? (
        <p className={cn(
          "whitespace-pre-line font-semibold text-navy",
          q.part === "college" ? "text-lg leading-relaxed" : "text-center",
          q.part === "college" ? "" : strings ? "font-mono text-xl leading-loose tracking-[0.12em] sm:text-3xl" : "text-xl leading-relaxed tabular-nums sm:text-2xl",
        )}>{q.prompt}</p>
      ) : null}
      {q.figure ? (
        <div className="mx-auto w-fit rounded-xl bg-canvas px-6 py-4">
          <FigureView fig={q.figure} label="Voorbeeld" className="text-navy" />
        </div>
      ) : null}
      <ul className={cn("mt-6 grid gap-2.5", figures ? (q.options.length === 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-3") : strings ? "grid-cols-2" : q.part === "woordrelaties" ? "grid-cols-1 sm:grid-cols-2" : q.part === "college" ? "grid-cols-1" : "grid-cols-1 sm:mx-auto sm:max-w-md")}>
        {q.options.map((o, i) => {
          const chosen = given.includes(i), right = q.answer.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={chosen}
                disabled={reveal || !onChange}
                onClick={() => onChange?.(toggle(given, i, q.answer.length))}
                className={cn(
                  "relative flex h-full min-h-12 w-full items-center gap-3 rounded-lg border bg-white px-4 py-3 text-left text-[0.95rem] font-medium text-navy transition-colors disabled:cursor-default",
                  figures && "flex-col justify-center px-3 pb-3 pt-7",
                  !reveal && (chosen ? "border-accent-blue bg-sky ring-1 ring-accent-blue" : "border-line hover:border-accent-blue/60"),
                  reveal && right && "border-success bg-success-soft",
                  reveal && !right && chosen && "border-danger bg-danger-soft",
                  reveal && !right && !chosen && "border-line",
                )}
              >
                {reveal && !figures && (right || chosen) ? null : <span className={cn("w-3 shrink-0 text-sm font-semibold uppercase text-muted-ink", figures && "absolute left-3 top-2")} aria-hidden={figures ? undefined : "true"}>{letters[i]}</span>}
                {"fig" in o ? <FigureView fig={o.fig} label={`Figuur ${letters[i]}`} /> : <span className="min-w-0 flex-1 tabular-nums">{o.text}</span>}
                {reveal && (right || chosen) ? (
                  <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full text-white", right ? "bg-success-ink" : "bg-danger", figures ? "absolute right-2 top-2" : "order-first -mx-1")}>
                    {right ? <Check className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
                    <span className="sr-only">{right ? "juist" : "jouw antwoord, onjuist"}</span>
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
