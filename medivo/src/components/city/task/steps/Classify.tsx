"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { arrange, nl } from "../text";
import { BTN_QUIET, DragGhost, FOUT, GOED, Grip, Mark, SOFT, TILE, useDrag } from "../ui";
import type { StepProps } from "./types";

/** vakken = kolommen; bord = groot bord in kwadranten; overdracht = rijen onder elkaar met de beginletter. */
export type BinLook = "vakken" | "bord" | "overdracht";

export function ClassifyStepView({ step, value, onChange, order, disabled, result, labelledBy, look }: StepProps<"classify"> & { look: BinLook }) {
  const root = useRef<HTMLDivElement>(null);
  const next = useRef<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const items = arrange(step.items, order);
  const bins = value?.bins ?? {};
  const loose = items.filter((i) => !bins[i.id]);
  const binLabel = (id: string) => nl(step.bins.find((b) => b.id === id)?.label ?? "");
  const lay = (id: string, bin: string | null) => {
    const rest = Object.fromEntries(Object.entries(bins).filter(([k]) => k !== id));
    onChange({ kind: "classify", bins: bin ? { ...rest, [id]: bin } : rest });
    setSaid(`${nl(items.find((i) => i.id === id)!.label)} ligt ${bin ? `in ${binLabel(bin)}` : "weer op de stapel"}.`);
    setHeld(null);
  };
  // De knop "Leg hier" verdwijnt; de focus gaat naar de volgende losse kaart, of anders naar de gelegde kaart.
  const press = (id: string, bin: string | null) => {
    const at = loose.findIndex((i) => i.id === id), follow = at < 0 ? undefined : (loose[at + 1] ?? loose[at - 1]);
    lay(id, bin);
    next.current = `[data-kaart="${items.findIndex((i) => i.id === (follow?.id ?? id))}"]`;
  };
  useEffect(() => {
    if (next.current) root.current?.querySelector<HTMLElement>(next.current)?.focus();
    next.current = null;
  }, [value]);
  const { drag, grab } = useDrag(root, (item, zone) => lay(items[item].id, zone < 0 ? null : step.bins[zone].id));

  const card = (i: (typeof items)[number]) => {
    const index = items.indexOf(i);
    const good = result ? step.accepted[i.id].includes(bins[i.id]) : false;
    if (disabled) return (
      <li key={i.id} className={cn(TILE, "px-3 py-2", result && (good ? GOED : FOUT))}>
        {nl(i.label)}
        {result && <span className="block"><Mark good={good}>{good ? "Juist" : `Hoort bij ${step.accepted[i.id].map((b) => `“${binLabel(b)}”`).join(" of ")}`}</Mark></span>}
      </li>
    );
    return (
      <li key={i.id} onPointerDown={grab(index)} className={cn(TILE, "flex select-none items-center", held === i.id && "border-2 border-[var(--stad-action)] bg-[var(--stad-action-soft)]", drag?.item === index && "opacity-40")}>
        <Grip />
        <button type="button" data-kaart={index} aria-pressed={held === i.id} className="min-h-11 flex-1 rounded-[10px] py-2 pr-3 text-left" onClick={() => setHeld(held === i.id ? null : i.id)}>{nl(i.label)}</button>
      </li>
    );
  };

  return (
    <div ref={root} className="grid gap-4" aria-labelledby={labelledBy} role="group">
      {!disabled && <p className={cn("text-sm", SOFT)}>Tik een kaart aan en daarna het vak, of sleep de kaart. {loose.length ? `Nog ${loose.length} van ${items.length} te leggen.` : "Alle kaarten liggen in een vak."}</p>}
      {!disabled && loose.length > 0 && (
        <ul data-drop={-1} className="grid gap-2 rounded-[10px] bg-[var(--stad-paper-2)] p-3 @xl:grid-cols-2 @4xl:grid-cols-3">{loose.map(card)}</ul>
      )}
      <div className={cn("grid gap-3", look === "bord" && "gap-0 overflow-hidden rounded-[10px] border-2 border-[var(--stad-kade)] @md:grid-cols-2", look === "overdracht" && "@3xl:grid-cols-2", look === "vakken" && (step.bins.length % 3 === 0 ? "@2xl:grid-cols-3" : "@md:grid-cols-2"))}>
        {step.bins.map((b, n) => {
          const inside = items.filter((i) => bins[i.id] === b.id);
          const title = nl(b.label);
          return (
            <div key={b.id} data-drop={n} className={cn("min-w-0 p-3", look === "bord" ? "@md:min-h-36 border-[var(--stad-kade)] bg-[var(--stad-ivoor)] outline outline-1 outline-[var(--stad-kade)]" : "rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper-2)]", look === "vakken" && "@md:min-h-36", look === "overdracht" && "grid grid-cols-[2.5rem_1fr] gap-3", drag?.over === n && "bg-[var(--stad-action-soft)]")}>
              {look === "overdracht" && <span aria-hidden className="text-3xl font-semibold leading-none text-[var(--stad-action)]">{n < 4 && title.charAt(0)}</span>}
              <div className="grid content-start gap-2">
                <p className="font-medium">{title}</p>
                {inside.length > 0 && <ul className="grid gap-2">{inside.map(card)}</ul>}
                {!disabled && held && bins[held] !== b.id && <button type="button" className={cn(BTN_QUIET, "border-[var(--stad-action)]")} aria-label={`Leg de gekozen kaart in ${title}`} onClick={() => press(held, b.id)}>Leg hier</button>}
                {!held && inside.length === 0 && <p className={cn("text-sm", SOFT)}>{disabled ? "Geen kaarten" : "Nog leeg"}</p>}
              </div>
            </div>
          );
        })}
      </div>
      {!disabled && held && bins[held] && <button type="button" className={cn(BTN_QUIET, "justify-self-start")} onClick={() => press(held, null)}>Terug op de stapel</button>}
      <p className="sr-only" role="status">{said}</p>
      <DragGhost drag={drag} label={(i) => nl(items[i].label)} />
    </div>
  );
}
