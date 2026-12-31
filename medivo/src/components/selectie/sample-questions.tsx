"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { selectionPath } from "@/lib/site";
import { cn } from "@/lib/utils";

const samples = [
  { id: "cijferreeksen", name: "Cijferreeksen", ask: "Welk getal komt hierna? 3, 7, 15, 31, 63, …", options: ["95", "126", "127", "131"], answer: ["127"], why: "De sprongen zijn 4, 8, 16 en 32 en verdubbelen dus steeds. De volgende sprong is 64, en 63 + 64 = 127." },
  { id: "rekenvaardigheid", name: "Rekenvaardigheid", ask: "Welk getal ontbreekt? 18 × … = 306", options: ["16", "17", "18", "19"], answer: ["17"], why: "18 × 10 = 180, dan blijft er 126 over. 18 × 7 = 126, dus samen is het 17." },
  { id: "woordanalogieen", name: "Woordanalogieën", ask: "Thermometer staat tot temperatuur, zoals weegschaal staat tot …", options: ["kilogram", "gewicht", "keuken", "balans"], answer: ["gewicht"], why: "Een thermometer is een instrument dat temperatuur meet. Een weegschaal meet gewicht. Kilogram is de eenheid en niet wat je meet." },
  { id: "woordrelaties", name: "Woordrelaties", ask: "Welke twee woorden betekenen ongeveer hetzelfde, of juist het tegenovergestelde?", options: ["moedig", "gierig", "laf", "netjes"], answer: ["moedig", "laf"], why: "Moedig en laf zijn elkaars tegenovergestelde. De andere woorden hebben geen verband met elkaar." },
];

type Sample = (typeof samples)[number];

/** One question: choosing the answer (or both answers) shows at once whether it is right, with the explanation. */
function SampleCard({ s }: { s: Sample }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const right = chosen.length === s.answer.length && chosen.every((o) => s.answer.includes(o));
  const choose = (o: string) => {
    const next = chosen.includes(o) ? chosen.filter((c) => c !== o) : [...chosen, o];
    setChosen(next);
    if (next.length === s.answer.length) setOpen(true);
  };
  return (
    <li className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
      <h3 className="font-semibold text-blue">{s.name}</h3>
      <p id={`voorbeeld-${s.id}`} className="mt-2 text-lg font-medium text-navy">{s.ask}</p>
      <div role="group" aria-labelledby={`voorbeeld-${s.id}`} className="mb-5 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {s.options.map((o) => {
          const picked = chosen.includes(o), good = open && s.answer.includes(o), wrong = open && picked && !good;
          return (
            <button
              key={o}
              type="button"
              disabled={open}
              aria-pressed={picked}
              onClick={() => choose(o)}
              className={cn(
                "flex min-h-12 items-center justify-center gap-1.5 rounded-lg border border-navy/25 bg-white px-2 py-2 font-medium tabular-nums text-navy transition-colors",
                !open && "hover:border-blue hover:bg-sky",
                !open && picked && "border-blue bg-sky",
                good && "border-success bg-success text-white",
                wrong && "border-destructive text-destructive",
              )}
            >
              {good ? <Check className="size-4 shrink-0" aria-hidden="true" /> : wrong ? <X className="size-4 shrink-0" aria-hidden="true" /> : null}
              {o}
            </button>
          );
        })}
      </div>
      <div className="mt-auto border-t border-line pt-4">
        {open ? null : <button type="button" onClick={() => setOpen(true)} className="py-1 font-semibold text-blue hover:underline">Bekijk het antwoord</button>}
        <div aria-live="polite">
          {/* Always in the page, so the explanation is there for search engines too. */}
          <div hidden={!open}>
            <p className="leading-relaxed text-navy/90"><strong>{chosen.length === s.answer.length ? (right ? "Goed! " : "Helaas. ") : ""}Het is {s.answer.join(" en ")}.</strong> {s.why}</p>
            <Link href={`${selectionPath}/oefenen/${s.id}`} className="mt-2 inline-block py-1 font-semibold text-blue hover:underline">Oefen {s.name.toLowerCase()}</Link>
          </div>
        </div>
      </div>
    </li>
  );
}

/** Example questions in the page itself: visitors can try the test at once, without starting a round. */
export function SampleQuestions() {
  return <ul className="mt-8 grid gap-5 lg:grid-cols-2">{samples.map((s) => <SampleCard key={s.id} s={s} />)}</ul>;
}
