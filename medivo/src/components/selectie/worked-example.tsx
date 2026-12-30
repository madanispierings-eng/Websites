"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { SelQuestion } from "@/lib/selectie/types";
import { QuestionView } from "./question-view";

/** An example you can try first; the answer and the reasoning open on request. */
export function WorkedExample({ q }: { q: SelQuestion }) {
  const [given, setGiven] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
      <QuestionView q={q} given={given} onChange={setGiven} reveal={open} />
      {open ? <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line leading-relaxed text-navy" role="status"><strong>Uitleg.</strong> {q.explain}</p>
        : <div className="mt-6 text-center"><Button variant="outline" onClick={() => setOpen(true)}>{given.length ? "Controleer mijn antwoord" : "Laat het antwoord zien"}</Button></div>}
    </div>
  );
}
