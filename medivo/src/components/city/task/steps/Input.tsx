"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { parseNumber } from "@/lib/city/evaluate";
import { calculate, fmt, nl, roundingNote, type Token } from "../text";
import { BTN_QUIET, FOUT, GOED, SOFT } from "../ui";
import type { StepProps } from "./types";

const field = "min-h-11 w-full rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper)] px-3 text-base placeholder:text-[var(--stad-ink-soft)] disabled:opacity-100";
const plain = { autoComplete: "off", autoCorrect: "off", autoCapitalize: "none", spellCheck: false } as const;

export function TextStepView({ step, value, onChange, disabled, result, labelledBy }: StepProps<"text">) {
  const help = useId();
  return (
    <div className="grid gap-2">
      <input {...plain} type="text" aria-labelledby={labelledBy} aria-describedby={help} className={cn(field, result && (result.passed ? GOED : FOUT))} value={value?.text ?? ""} disabled={disabled} placeholder={step.placeholder && nl(step.placeholder)} onChange={(e) => onChange({ kind: "text", text: e.target.value })} />
      {!disabled && <p id={help} className={cn("text-sm", SOFT)}>Hoofdletters en accenten maken niet uit. De spelling wel.</p>}
    </div>
  );
}

interface NumberProps extends StepProps<"number"> { tokens: Token[]; onTokens: (t: Token[]) => void; withSheet: boolean }

export function NumberStepView({ step, value, onChange, disabled, result, labelledBy, tokens, onTokens, withSheet }: NumberProps) {
  const name = useId();
  const units = [step.unit, ...(step.altUnits ?? []).map((u) => u.unit)].sort((a, b) => a.localeCompare(b, "nl"));
  const only = units.length === 1 ? units[0] : "";
  const now = { raw: value?.raw ?? "", unit: value?.unit || only };
  const unreadable = now.raw.trim() !== "" && parseNumber(now.raw) === null;
  return (
    <div className="grid gap-4">
      {withSheet && !disabled && <Sheet tokens={tokens} onTokens={onTokens} onUse={(n) => onChange({ kind: "number", ...now, raw: fmt(n) })} />}
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-36 flex-1 gap-1 text-sm font-medium">
          Uitkomst
          <input {...plain} type="text" inputMode="decimal" aria-describedby={labelledBy} aria-invalid={unreadable} className={cn(field, "tabular-nums", result && (result.passed ? GOED : FOUT))} value={now.raw} disabled={disabled} onChange={(e) => onChange({ kind: "number", ...now, raw: e.target.value })} />
        </label>
        {only ? <span className="flex min-h-11 items-center">{only}</span> : (
          <fieldset className="grid gap-1">
            <legend className="mb-1 text-sm font-medium">Eenheid</legend>
            <div className="flex flex-wrap gap-2">
              {units.map((u) => (
                <label key={u} className={cn(BTN_QUIET, "min-w-11 cursor-pointer has-checked:border-[var(--stad-action)] has-checked:bg-[var(--stad-action-soft)] has-focus-visible:outline-2 has-focus-visible:outline-[var(--stad-action)]")}>
                  <input type="radio" name={name} className="sr-only" checked={now.unit === u} disabled={disabled} onChange={() => onChange({ kind: "number", ...now, unit: u })} />
                  {u}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>
      <p className={cn("text-sm", SOFT)} role={unreadable ? "status" : undefined}>
        {unreadable ? "Vul alleen een getal in, met een komma of punt." : roundingNote(step.rounding)}
      </p>
    </div>
  );
}

const SIGNS = ["+", "−", "×", "÷", "(", ")"] as const;

/** Kladregel: bouw de formule uit tabelwaarden en eigen getallen. Telt niet mee in het oordeel. */
function Sheet({ tokens, onTokens, onUse }: { tokens: Token[]; onTokens: (t: Token[]) => void; onUse: (n: number) => void }) {
  const [own, setOwn] = useState("");
  const outcome = calculate(tokens);
  const ownValue = parseNumber(own);
  const add = () => { if (ownValue !== null) { onTokens([...tokens, { value: ownValue, label: fmt(ownValue) }]); setOwn(""); } };
  return (
    <div className="grid gap-3 rounded-[10px] bg-[var(--stad-paper-2)] p-3">
      <p className="font-medium">Formule</p>
      <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-[10px] border border-dashed border-[var(--stad-kade)] bg-[var(--stad-paper)] p-2" aria-live="polite">
        {tokens.length === 0 && <span className={cn("text-sm", SOFT)}>Tik een waarde in de tabel aan, of voeg zelf een getal toe.</span>}
        {tokens.map((t, i) => <span key={i} className={cn("text-sm", typeof t === "object" ? "rounded-md bg-[var(--stad-action-soft)] px-2 py-1" : "px-1 text-lg")}>{typeof t === "object" ? t.label : t}</span>)}
      </div>
      <div className="grid grid-cols-6 gap-1">
        {SIGNS.map((s) => <button key={s} type="button" className={cn(BTN_QUIET, "px-0 text-lg")} aria-label={{ "+": "plus", "−": "min", "×": "keer", "÷": "gedeeld door", "(": "haakje openen", ")": "haakje sluiten" }[s]} onClick={() => onTokens([...tokens, s])}>{s}</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <input {...plain} inputMode="decimal" aria-label="Eigen getal" placeholder="Eigen getal" className={cn(field, "w-32 flex-1")} value={own} onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <button type="button" className={BTN_QUIET} disabled={ownValue === null} onClick={add}>Voeg toe</button>
        <button type="button" className={BTN_QUIET} disabled={!tokens.length} onClick={() => onTokens(tokens.slice(0, -1))}>Wis laatste</button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="tabular-nums" aria-live="polite">{outcome === null ? "Formule is nog niet af" : `= ${fmt(outcome)}`}</span>
        <button type="button" className={BTN_QUIET} disabled={outcome === null} onClick={() => onUse(outcome!)}>Neem uitkomst over</button>
      </div>
    </div>
  );
}
