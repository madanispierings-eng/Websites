"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { checkStep } from "@/lib/city/evaluate";
import { arrange, nl, validOrder } from "../text";
import { BTN_QUIET, DragGhost, FOUT, GOED, Grip, Mark, SOFT, TILE, useDrag } from "../ui";
import type { StepProps } from "./types";

/** Losse kaarten links, de opgebouwde volgorde rechts. Slepen, aantikken of de knoppen omhoog en omlaag. */
export function OrderStepView({ step, value, onChange, order, disabled, result, labelledBy, rail }: StepProps<"order"> & { rail?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const next = useRef<string[]>([]);
  const [said, setSaid] = useState("");
  const items = arrange(step.items, order);
  const placed = value?.order ?? [];
  const bank = items.filter((i) => !placed.includes(i.id));
  const label = (id: string) => nl(items.find((i) => i.id === id)?.label ?? "");
  const extras = step.items.length > step.required.length;

  const put = (id: string, at: number) => {
    const rest = placed.filter((x) => x !== id);
    const from = placed.indexOf(id);
    const to = Math.max(0, Math.min(rest.length, from >= 0 && from < at ? at - 1 : at));
    onChange({ kind: "order", order: [...rest.slice(0, to), id, ...rest.slice(to)] });
    setSaid(`${label(id)} staat op plek ${to + 1}.`);
  };
  const remove = (id: string) => { onChange({ kind: "order", order: placed.filter((x) => x !== id) }); setSaid(`${label(id)} ligt weer bij de losse kaarten.`); };
  const { drag, grab } = useDrag(root, (item, zone, after) => {
    if (zone < 0) remove(items[item].id);
    else put(items[item].id, zone + (after && zone < placed.length ? 1 : 0));
  });

  // De ingedrukte knop verdwijnt of schuift op; de focus gaat dan naar de eerste plek uit dit rijtje die nog bestaat.
  const row = (id: string) => `[data-row="${items.findIndex((i) => i.id === id)}"]`;
  const loose = (id: string) => `[data-los="${items.findIndex((i) => i.id === id)}"]`;
  const shift = (id: string, by: 1 | -1) => {
    const at = placed.indexOf(id);
    put(id, by > 0 ? at + 2 : at - 1);
    next.current = [`${row(id)} [data-dir="${by > 0 ? "neer" : "op"}"]:not(:disabled)`, `${row(id)} button:not(:disabled)`];
  };
  const lay = (id: string) => {
    const at = bank.findIndex((i) => i.id === id), follow = bank[at + 1] ?? bank[at - 1];
    put(id, placed.length);
    next.current = [follow ? loose(follow.id) : `${row(id)} button:not(:disabled)`];
  };
  useEffect(() => {
    const goal = next.current.map((q) => root.current?.querySelector<HTMLElement>(q)).find(Boolean);
    next.current = [];
    goal?.focus();
  }, [value]);

  const broken = result && !result.passed && value ? checkStep(step, value).key.replace("mist:", "").split(">") : [];
  return (
    <div ref={root} className="grid gap-4">
      {!disabled && <p className={cn("text-sm", SOFT)}>Tik een kaart aan om hem achteraan te leggen, of sleep hem naar zijn plek.{extras && " Niet elke kaart hoort erin."}</p>}
      <div className={cn("grid items-start gap-4", bank.length > 0 && !disabled && "@2xl:grid-cols-2")}>
        {bank.length > 0 && !disabled && (
          <div data-drop={-1} className="grid gap-2 rounded-[10px] bg-[var(--stad-paper-2)] p-3">
            <p className="font-medium">Losse kaarten</p>
            {bank.map((i) => (
              <div key={i.id} onPointerDown={grab(items.indexOf(i))} className={cn(TILE, "flex select-none items-center", drag?.item === items.indexOf(i) && "opacity-40")}>
                <Grip />
                <button type="button" data-los={items.indexOf(i)} className="min-h-11 flex-1 rounded-[10px] py-2 pr-3 text-left hover:text-[var(--stad-action)]" onClick={() => lay(i.id)}>{nl(i.label)}</button>
              </div>
            ))}
          </div>
        )}
        <div className="grid gap-2">
          <p className="font-medium">{rail ? "Tijdlijn, vroeg boven" : "Volgorde, eerste boven"}</p>
          <ol aria-labelledby={labelledBy} className={cn("grid gap-2", rail && "relative before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-0.5 before:bg-[var(--stad-kade)]")}>
            {placed.map((id, at) => {
              const index = items.findIndex((i) => i.id === id);
              const wrong = broken.includes(id);
              const over = drag?.over === at;
              return (
                <li key={id} data-drop={at} data-row={index} className={cn("relative flex items-center gap-2 border-y-2 border-transparent", over && (drag.after ? "border-b-[var(--stad-action)]" : "border-t-[var(--stad-action)]"))}>
                  <span className={cn("z-10 flex size-8 shrink-0 items-center justify-center text-sm font-semibold tabular-nums", rail && "rounded-full border-2 border-[var(--stad-kade)] bg-[var(--stad-paper)]")}>{at + 1}</span>
                  <div onPointerDown={disabled ? undefined : grab(index)} className={cn(TILE, "flex min-w-0 flex-1 flex-wrap items-center", !disabled && "select-none", disabled && "min-h-11 px-3 py-2", drag?.item === index && "opacity-40", wrong && FOUT, result?.passed && GOED)}>
                    {!disabled && <Grip />}
                    <span className="min-w-24 flex-1 py-2">{nl(items[index]?.label ?? "")}</span>
                    {!disabled && (
                      <span className="flex">
                        <button type="button" data-dir="op" className="size-11 rounded-[10px] text-lg hover:bg-[var(--stad-paper-2)] disabled:opacity-30" disabled={at === 0} aria-label={`${label(id)} omhoog`} onClick={() => shift(id, -1)}>↑</button>
                        <button type="button" data-dir="neer" className="size-11 rounded-[10px] text-lg hover:bg-[var(--stad-paper-2)] disabled:opacity-30" disabled={at === placed.length - 1} aria-label={`${label(id)} omlaag`} onClick={() => shift(id, 1)}>↓</button>
                        <button type="button" className="size-11 rounded-[10px] text-lg hover:bg-[var(--stad-paper-2)]" aria-label={`${label(id)} terugleggen`} onClick={() => { remove(id); next.current = [loose(id)]; }}>×</button>
                      </span>
                    )}
                    {wrong && <Mark good={false}>Klopt niet</Mark>}
                  </div>
                </li>
              );
            })}
          </ol>
          {!disabled && bank.length > 0 && (
            <div data-drop={placed.length} className={cn("flex min-h-14 items-center rounded-[10px] border border-dashed border-[var(--stad-kade)] px-3 text-sm", SOFT, drag?.over === placed.length && "border-[var(--stad-action)] bg-[var(--stad-action-soft)]")}>Plek {placed.length + 1}</div>
          )}
          {disabled && placed.length === 0 && <p className={SOFT}>Niets neergelegd.</p>}
        </div>
      </div>
      {!disabled && placed.length > 0 && <button type="button" className={cn(BTN_QUIET, "justify-self-start")} onClick={() => { onChange({ kind: "order", order: [] }); next.current = ["[data-los]"]; }}>Alles terugleggen</button>}
      {result && !result.passed && (
        <div>
          <p className="font-medium">Een goede volgorde</p>
          <ol className="mt-1 list-decimal pl-6">{validOrder(step, placed).map((id) => <li key={id}>{label(id)}</li>)}</ol>
        </div>
      )}
      <p className="sr-only" role="status">{said}</p>
      <DragGhost drag={drag} label={(i) => nl(items[i].label)} />
    </div>
  );
}
