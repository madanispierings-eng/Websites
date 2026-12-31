"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { container, selectionPath } from "@/lib/site";
import { cn } from "@/lib/utils";

const row = [2, 6, 5, 15, 14];
const options = [13, 28, 42, 45];
const answer = 42;

/** Homepage: the free preparation for the selection, with one question to try right away. */
export function SelectionTeaser() {
  const [choice, setChoice] = useState<number | null>(null);
  const right = choice === answer;
  return (
    <section className="bg-navy text-white" aria-labelledby="selectie-titel">
      <div className={cn(container, "grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20")}>
        <div className="max-w-xl">
          <h2 id="selectie-titel" className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
            Gratis oefenen voor de decentrale selectie Geneeskunde Leiden
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/85">
            In 2026 viel 63% van de kandidaten af in de eerste ronde. Train alle acht onderdelen van de capaciteitentest, van makkelijk
            naar toetsniveau, en maak de hele toets op tijd.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild size="lg" className="h-12 bg-white px-6 text-[0.95rem] font-semibold text-navy hover:bg-sky">
              <Link href={selectionPath}>Start je voorbereiding <ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Link href={`${selectionPath}/toetsmodus`} className="font-semibold underline-offset-4 hover:underline">Naar de toetsmodus</Link>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-6 text-navy sm:p-8">
          <h3 id="selectie-vraag" className="text-lg font-semibold">Probeer het: welk getal komt hierna?</h3>
          <p className="mt-5 flex justify-between gap-1 text-2xl font-semibold tabular-nums sm:text-3xl">
            {row.map((n) => <span key={n}>{n}</span>)}
            <span className="text-blue">{choice === null ? "?" : answer}</span>
          </p>
          <div role="group" aria-labelledby="selectie-vraag" className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
            {options.map((n) => (
              <button
                key={n}
                type="button"
                disabled={choice !== null}
                onClick={() => setChoice(n)}
                className={cn(
                  "h-12 rounded-lg border border-navy/25 text-lg font-semibold tabular-nums transition-colors",
                  choice === null && "hover:border-blue hover:bg-sky",
                  choice !== null && n === answer && "border-success bg-success text-white",
                  choice === n && !right && "border-destructive text-destructive",
                )}
              >
                {n}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-5 min-h-[5.5rem] leading-relaxed">
            {choice === null ? (
              <p className="text-muted-ink">Zo ziet een cijferreeks eruit, een van de acht onderdelen van de test.</p>
            ) : (
              <>
                <p>
                  <strong className="inline-flex items-center gap-1.5">
                    {right ? <Check className="size-4 text-success" aria-hidden="true" /> : <X className="size-4 text-destructive" aria-hidden="true" />}
                    {right ? "Goed." : "Helaas, het is 42."}
                  </strong>{" "}
                  Het gaat om en om: keer 3, dan min 1. Dus 14 × 3 = 42.
                </p>
                <Link href={`${selectionPath}/oefenen/cijferreeksen`} className="mt-1.5 inline-block font-semibold text-blue hover:underline">
                  Oefen verder met cijferreeksen
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
