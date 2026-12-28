"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import type { DataTable } from "@/lib/city/types";
import { MotionFigure, PauseButton } from "../Motion";
import type { Motion } from "../motions";
import { TableView } from "../TableView";
import { arrange, closest, nl, optionVerdict, TREND, TREND_SIGN } from "../text";
import { FOUT, GOED, Mark, SOFT, TILE } from "../ui";
import type { StepProps } from "./types";

const row = "flex min-h-11 w-full items-start gap-3 px-4 py-3";
const live = "cursor-pointer hover:border-[var(--stad-action)] has-checked:border-[var(--stad-action)] has-checked:bg-[var(--stad-action-soft)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--stad-action)]";
const box = "mt-0.5 size-5 shrink-0 accent-[var(--stad-action)] outline-none";

export function ChoiceStepView({ step, value, onChange, order, disabled, result, labelledBy, motions, reducedMotion }: StepProps<"choice"> & { /** Bewegend beeld per optie. */ motions: ReadonlyMap<string, Motion> | null; reducedMotion: boolean }) {
  const name = useId();
  const [playing, setPlaying] = useState(true);
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid gap-2">
      <p className={cn("text-sm", SOFT)}>{result ? (step.accepted.length > 1 ? "Jouw keuze en de juiste antwoorden" : "Jouw keuze en het juiste antwoord") : "Kies één antwoord."}</p>
      {motions && !reducedMotion && <PauseButton playing={playing} onToggle={() => setPlaying(!playing)} className="mb-1 justify-self-start" />}
      <div className={cn("grid gap-2", motions && "@xl:auto-cols-fr @xl:grid-flow-col @xl:gap-3")}>
        {arrange(step.options, order).map((o) => {
          const chosen = value?.optionId === o.id;
          const good = step.accepted.includes(o.id);
          const motion = motions?.get(o.id);
          return (
            <label key={o.id} className={cn(TILE, row, motions && cn("p-3", reducedMotion || result ? "flex-wrap" : "items-center @xl:flex-wrap @xl:content-start @xl:items-start"), !disabled && live, result && (good ? GOED : chosen && FOUT))}>
              {motion && <span className={reducedMotion || result ? "w-full" : "w-36 shrink-0 @xl:w-full"}><MotionFigure motion={motion} playing={playing} reducedMotion={reducedMotion} marked={result !== null} /></span>}
              <input type="radio" name={name} className={box} checked={chosen} disabled={disabled} onChange={() => onChange({ kind: "choice", optionId: o.id })} />
              <span className="min-w-0 flex-1">
                {nl(o.label)}
                {result && (good || chosen) && <span className="block"><Mark good={good}>{good ? (chosen ? "Jouw keuze, juist" : "Juist") : "Jouw keuze"}</Mark></span>}
                {result && o.detail && <span className={cn("mt-1 block text-sm", SOFT)}>{nl(o.detail)}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export function multiHelp(step: StepProps<"multi">["step"]) {
  if (step.min && step.min === step.max) return `Kies er precies ${step.min}.`;
  const parts = [step.min && step.min > 1 ? `minstens ${step.min}` : "", step.max ? `hoogstens ${step.max}` : ""].filter(Boolean).join(" en ");
  return `Kies alles wat klopt${parts ? `, ${parts}` : ""}. Alleen een volledig juiste selectie telt.`;
}

/** Verwijzen de opties naar regels van de tabel, dan markeer je de regels in de tabel zelf. */
export const marksRows = (step: StepProps<"multi">["step"], table?: DataTable) => Boolean(table && step.options.every((o) => table.rows.some((r) => r.id === o.id)));

export function MultiStepView({ step, value, onChange, order, disabled, result, labelledBy, table }: StepProps<"multi"> & { table?: DataTable }) {
  const chosen = value?.optionIds ?? [];
  const full = step.max !== undefined && chosen.length >= step.max;
  const toggle = (id: string) => onChange({ kind: "multi", optionIds: chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id] });
  const good = result ? closest(step.accepted, chosen, (a, b) => a === b) : [];
  const help = <p className={cn("text-sm", SOFT)}>{result ? "Jouw selectie en de juiste selectie" : `${multiHelp(step)} Nu ${chosen.length} gekozen.`}</p>;
  if (table && marksRows(step, table)) {
    return (
      <div className="grid gap-2">
        {help}
        <TableView table={table} select={{ allowed: step.options.map((o) => o.id), chosen, full, disabled, verdict: result ? (id, on) => optionVerdict(step.accepted, good, id, on) : null, onToggle: toggle }} />
      </div>
    );
  }
  return (
    <div role="group" aria-labelledby={labelledBy} className="grid gap-2">
      {help}
      {arrange(step.options, order).map((o) => {
        const on = chosen.includes(o.id);
        const right = good.includes(o.id);
        const verdict = result && optionVerdict(step.accepted, good, o.id, on);
        return (
          <label key={o.id} className={cn(TILE, row, !disabled && live, result && (right ? GOED : on && FOUT))}>
            <input type="checkbox" className={box} checked={on} disabled={disabled || (full && !on)} onChange={() => toggle(o.id)} />
            <span className="min-w-0 flex-1">
              {nl(o.label)}
              {verdict && <span className="block"><Mark good={verdict.good}>{verdict.text}</Mark></span>}
              {result && o.detail && <span className={cn("mt-1 block text-sm", SOFT)}>{nl(o.detail)}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function PredictStepView({ step, value, onChange, disabled, result }: StepProps<"predict">) {
  const name = useId();
  const values = value?.values ?? {};
  return (
    <div className="grid gap-3">
      {step.variables.map((v, n) => {
        const good = step.accepted[v.id].includes(values[v.id]);
        return (
          <fieldset key={v.id} className={cn(TILE, "grid gap-2 px-3 pb-3 pt-2", result && (good ? GOED : FOUT))}>
            <legend className="float-left font-medium">{nl(v.label)}</legend>
            <div className="clear-both grid grid-cols-3 gap-2">
              {(["up", "down", "same"] as const).map((t) => (
                <label key={t} className={cn("flex min-h-14 flex-col items-center justify-center rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper)] px-1 py-1 text-center text-sm", !disabled && live, disabled && values[v.id] === t && "border-2 border-[var(--stad-ink)] font-semibold")}>
                  <input type="radio" name={`${name}${n}`} className="sr-only" checked={values[v.id] === t} disabled={disabled} onChange={() => onChange({ kind: "predict", values: { ...values, [v.id]: t } })} />
                  <span aria-hidden className="text-lg leading-none">{TREND_SIGN[t]}</span>
                  {TREND[t]}
                </label>
              ))}
            </div>
            {result && <Mark good={good}>{good ? "Juist voorspeld" : `Dit ${step.accepted[v.id].map((t) => TREND[t]).join(" of ")}`}</Mark>}
          </fieldset>
        );
      })}
    </div>
  );
}
