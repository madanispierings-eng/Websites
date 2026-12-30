"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { plan } from "@/lib/selectie/gids";
import { cn } from "@/lib/utils";
import { readLocal, writeLocal } from "./use-timer";

const key = "medivo-selectie-plan";

/** The week plan; ticks are kept on the device. The step for today starts open. */
export function PlanView({ today }: { today: string }) {
  const [ticked, setTicked] = useState<string[]>([]);
  useEffect(() => setTicked(readLocal<string[]>(key, [])), []);
  const current = plan.find((p) => today <= p.until)?.id;
  const flip = (id: string) => setTicked((t) => { const n = t.includes(id) ? t.filter((x) => x !== id) : [...t, id]; writeLocal(key, n); return n; });
  return (
    <ol className="divide-y divide-line rounded-xl border border-line bg-white shadow-[var(--shadow-card)]">
      {plan.map((p, i) => {
        const done = p.todo.filter((t) => ticked.includes(t.id)).length;
        return (
          <li key={p.id}>
            <details open={p.id === current} className="group">
              <summary className="grid cursor-pointer grid-cols-[2rem_1fr_auto] items-center gap-x-4 px-5 py-4 marker:content-none sm:px-7 [&::-webkit-details-marker]:hidden">
                <span className={cn("flex size-8 items-center justify-center rounded-full text-sm font-semibold", done === p.todo.length ? "bg-success-ink text-white" : p.id === current ? "bg-blue text-white" : "bg-sky-strong text-navy")}>{i + 1}</span>
                <span><span className="block font-semibold text-navy">{p.title}</span><span className="block text-sm text-muted-ink">{p.when}</span></span>
                <span className="text-sm tabular-nums text-muted-ink">{done} van {p.todo.length}</span>
              </summary>
              <div className="px-5 pb-6 sm:pl-[4.75rem] sm:pr-7">
                <p className="max-w-2xl leading-relaxed text-navy/90">{p.text}</p>
                <ul className="mt-4 space-y-3">
                  {p.todo.map((t) => (
                    <li key={t.id} className="flex items-start gap-3">
                      <input id={t.id} type="checkbox" checked={ticked.includes(t.id)} onChange={() => flip(t.id)} className="mt-1 size-4.5 shrink-0 accent-blue" />
                      <span className="leading-relaxed text-navy"><label htmlFor={t.id} className={cn(ticked.includes(t.id) && "text-muted-ink line-through")}>{t.text}</label>{t.href ? <> <Link href={t.href} aria-label={`Open: ${t.text}`} className="whitespace-nowrap font-semibold text-blue hover:underline">Openen</Link></> : null}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
