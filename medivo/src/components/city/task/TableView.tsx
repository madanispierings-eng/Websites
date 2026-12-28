"use client";

import { cn } from "@/lib/utils";
import type { DataTable } from "@/lib/city/types";
import { cellValue, nl, optionVerdict } from "./text";
import { Mark, SOFT } from "./ui";

interface Select { allowed: string[]; chosen: string[]; full: boolean; disabled: boolean; /** Na de beoordeling: het oordeel per regel. */ verdict: ((id: string, on: boolean) => ReturnType<typeof optionVerdict>) | null; onToggle: (id: string) => void }

/** Gegevenstabel. Regels zijn te markeren (`select`) of getallen over te nemen in een berekening (`onCell`). */
export function TableView({ table, select, onCell }: { table: DataTable; select?: Select; onCell?: (value: number, label: string) => void }) {
  // Een brede tabel krijgt op een telefoon minder lucht, zodat de laatste kolom in beeld blijft.
  const pad = table.columns.length > 3 ? "px-1 py-2 @md:px-3" : "px-3 py-2";
  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 font-medium">{nl(table.title)}</figcaption>
      <div className="overflow-x-auto rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper)]" tabIndex={0} role="group" aria-label={nl(table.title)}>
        <table className="w-full border-collapse text-left text-sm @lg:text-base">
          <thead>
            <tr className="border-b border-[var(--stad-kade)] bg-[var(--stad-paper-2)]">
              {select && <th className="px-3 py-2"><span className="sr-only">Markeer</span></th>}
              {table.columns.map((c) => <th key={c} scope="col" className={cn(pad, "font-medium")}>{nl(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => {
              const on = select?.chosen.includes(r.id) ?? false;
              const verdict = select?.verdict?.(r.id, on);
              return (
                <tr key={r.id} className={cn("border-b border-[var(--stad-paper-3)] last:border-0", on && "bg-[var(--stad-action-soft)]", verdict && (verdict.good ? "bg-[var(--stad-goed-soft)]" : on && "bg-[var(--stad-fout-soft)]"))}>
                  {select && (
                    <td className="p-0">
                      {select.allowed.includes(r.id) && (
                        <label className="flex size-11 items-center justify-center">
                          <input type="checkbox" className="size-5 accent-[var(--stad-action)]" aria-label={`Markeer ${nl(r.cells[0])}`} checked={on} disabled={select.disabled || (select.full && !on)} onChange={() => select.onToggle(r.id)} />
                        </label>
                      )}
                    </td>
                  )}
                  {r.cells.map((c, i) => {
                    const value = onCell && i > 0 ? cellValue(c) : null;
                    return (
                      <td key={i} className={cn(pad, "align-middle tabular-nums", i === 0 && "font-medium")}>
                        {value === null ? nl(c) : (
                          <button type="button" className="min-h-11 min-w-11 rounded-[10px] border border-[var(--stad-action)] px-3 hover:bg-[var(--stad-action-soft)]" aria-label={`Gebruik ${nl(r.cells[0])}: ${nl(c)}`} onClick={() => onCell!(value, `${nl(r.cells[0])} ${nl(c)}`)}>{nl(c)}</button>
                        )}
                        {i === 0 && verdict && <span className="block"><Mark good={verdict.good}>{verdict.text}</Mark></span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {table.note && <p className={cn("mt-2 text-sm", SOFT)}>{nl(table.note)}</p>}
    </figure>
  );
}
