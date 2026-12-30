import { ChevronDown } from "lucide-react";
import { makeSet, type PartId } from "@/lib/selectie";
import type { Block } from "@/lib/selectie/theorie";
import { FigureView } from "./figure-view";
import { WorkedExample } from "./worked-example";

const text = "max-w-2xl leading-relaxed text-navy/90";

/** The explanation of one technique: text, worked examples, tables, figures and a question to try. */
export function TheoryBlocks({ part, blocks }: { part: PartId; blocks: Block[] }) {
  return (
    <div className="mt-3 space-y-5">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p": return <p key={i} className={text}>{b.text}</p>;
          case "list": return <ul key={i} className={`${text} list-disc space-y-1.5 pl-5 marker:text-accent-blue`}>{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
          case "table": return (
            <div key={i} className="max-w-2xl overflow-x-auto rounded-lg border border-line bg-white" tabIndex={0} role="region" aria-label={b.head.join(", ")}>
              <table className="w-full text-left text-[0.95rem]">
                <thead className="bg-sky text-navy"><tr>{b.head.map((h, k) => <th key={k} scope="col" className="px-3 py-2.5 font-semibold sm:px-4">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">{b.rows.map((r, k) => <tr key={k}>{r.map((c, m) => <td key={m} className="px-3 py-2.5 align-top tabular-nums text-navy/90 sm:px-4">{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
          case "sum": return (
            <div key={i} className="max-w-2xl rounded-lg bg-sky p-4 sm:p-5">
              <p className="text-lg font-semibold tabular-nums text-navy">{b.prompt}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 leading-relaxed tabular-nums text-navy/90">{b.lines.map((l) => <li key={l}>{l}</li>)}</ol>
            </div>
          );
          case "row": return (
            <div key={i} className="max-w-2xl rounded-lg bg-sky p-4 sm:p-5">
              <ol className="flex flex-wrap items-end gap-y-3 tabular-nums" aria-label="Reeks met de stappen ertussen">
                {[...b.row, b.next].map((n, k) => (
                  <li key={k} className="flex items-end">
                    {k ? <span className="min-w-9 px-1.5 text-center text-sm font-medium text-blue">{b.steps[k - 1]}</span> : null}
                    <span className={k === b.row.length ? "rounded-md bg-navy px-2 text-lg font-semibold text-white" : "text-lg font-semibold text-navy"}>{n}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 leading-relaxed text-navy/90">{b.text}</p>
            </div>
          );
          case "figs": return (
            <ul key={i} className={b.items.length === 4 ? "grid max-w-4xl grid-cols-2 gap-4 lg:grid-cols-4" : "grid max-w-3xl gap-4 sm:grid-cols-3"}>
              {b.items.map((f) => (
                <li key={f.label + f.text} className="rounded-lg border border-line bg-white p-4 text-navy">
                  <FigureView fig={f.fig} label={f.label} className="mx-auto" />
                  <p className="mt-3 text-[0.95rem] leading-relaxed">{f.text}</p>
                </li>
              ))}
            </ul>
          );
          case "try": return (
            <details key={i} className="group max-w-3xl">
              <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-lg border border-navy/25 bg-white px-4 py-2 font-semibold text-navy hover:bg-sky [&::-webkit-details-marker]:hidden">
                Probeer het zelf <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <WorkedExample q={makeSet(part, 1, b.seed, b.step)[0]} />
            </details>
          );
        }
      })}
    </div>
  );
}
