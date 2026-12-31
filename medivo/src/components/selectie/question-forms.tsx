"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { questionForms } from "@/lib/selectie/vraagvormen";
import { cn } from "@/lib/utils";

const all = questionForms.flatMap((f) => f.items.map((item, i) => ({ form: f, item, i })));

/** One statement at a time: does it fit the person described? Trains reading, not presenting yourself. */
export function QuestionForms({ onDone }: { onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const { form, item, i } = all[at], pick = answers[at], open = pick !== undefined, right = pick === item.agree;
  const last = at === all.length - 1, good = all.filter((x, n) => answers[n] === x.item.agree).length;
  return (
    <section aria-label="Vraagvormen" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <h2 className="text-2xl font-semibold text-navy">Leer de stellingen goed lezen</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-muted-ink">Je leest over een student en kiest welk antwoord bij die student past. Zo oefen je de vraagvorm, zonder dat het over jou gaat.</p>
      <div className="mt-7 grid gap-x-10 border-t border-line pt-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <ol className="hidden space-y-0.5 self-start lg:block">
          {questionForms.map((f, n) => <li key={f.id}><button type="button" aria-current={f.id === form.id ? "true" : undefined} onClick={() => setAt(all.findIndex((x) => x.form.id === f.id))} className={cn("flex w-full gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-navy hover:bg-sky", f.id === form.id && "bg-sky font-semibold")}><span className="tabular-nums text-muted-ink">{n + 1}</span>{f.title}</button></li>)}
        </ol>
        <div>
          <p className="text-sm text-muted-ink lg:hidden">Vraagvorm {questionForms.indexOf(form) + 1} van {questionForms.length}</p>
          <h3 className="mt-1 text-lg font-semibold text-navy lg:mt-0">{form.title}</h3>
          <p className="mt-1.5 max-w-2xl leading-relaxed text-navy">{form.text}</p>
          <div className="mt-6 max-w-2xl rounded-xl bg-canvas p-5 sm:p-6">
            <p className="text-sm text-muted-ink">Voorbeeld {i + 1} van {form.items.length}</p>
            <p className="mt-2 leading-relaxed text-navy">{item.person}</p>
            <p className="mt-3 text-xl font-semibold leading-snug text-navy">‘{item.statement}’</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[false, true].map((v) => (
                <button key={String(v)} type="button" disabled={open} aria-pressed={pick === v} onClick={() => setAnswers({ ...answers, [at]: v })}
                  className={cn("min-h-12 rounded-lg border bg-white px-4 font-semibold text-navy transition-colors", !open && "border-navy/25 hover:border-blue hover:bg-sky",
                    open && v === item.agree && "border-success bg-success text-white", open && v !== item.agree && (pick === v ? "border-destructive text-destructive" : "border-line"))}>{v ? "Eens" : "Oneens"}</button>
              ))}
            </div>
            <div aria-live="polite">{open ? <p className="mt-4 leading-relaxed text-navy"><strong>{right ? "Klopt." : `Net niet, het is ${item.agree ? "eens" : "oneens"}.`}</strong> {item.why}</p> : null}</div>
          </div>
          <div className="mt-6 flex max-w-2xl items-center justify-between gap-3">
            <Button variant="outline" size="lg" disabled={at === 0} onClick={() => setAt(at - 1)}>Vorige</Button>
            <Button size="lg" disabled={!open} onClick={() => (last ? onDone() : setAt(at + 1))}>{last ? "Naar de oefentest" : "Volgende"}</Button>
          </div>
          {last && open ? <p className="mt-4 leading-relaxed text-navy" role="status">Je las {good} van de {all.length} stellingen goed.</p> : null}
          <p className="mt-6 max-w-2xl border-t border-line pt-5 text-sm leading-relaxed text-muted-ink">NOA laat zelf gewone stellingen zien. De andere vormen komen vaak voor in vragenlijsten zoals deze. Of ze allemaal in de test van Leiden zitten, is niet bekend.</p>
        </div>
      </div>
    </section>
  );
}
