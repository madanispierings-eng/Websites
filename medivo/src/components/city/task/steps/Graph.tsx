"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { closest, nl, sameEdge } from "../text";
import { DragGhost, Grip, Mark, SOFT, TILE, useDrag, useSize } from "../ui";
import type { StepProps } from "./types";

type Box = { x: number; y: number; w: number; h: number };
type Edge = [string, string];

const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const hits = (b: Box, x: number, y: number) => x > b.x - 4 && x < b.x + b.w + 4 && y > b.y - 4 && y < b.y + b.h + 4;

/** Vloeiende lijn tussen twee kaarten; buigt uit als er een andere kaart tussen ligt. */
function route(a: Box, b: Box, others: Box[]) {
  const [p, q] = [center(a), center(b)];
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [nx, ny] = [-(q.y - p.y) / len, (q.x - p.x) / len];
  const at = (t: number, bow: number) => {
    const c = { x: (p.x + q.x) / 2 + nx * bow * 2, y: (p.y + q.y) / 2 + ny * bow * 2 };
    return { x: (1 - t) ** 2 * p.x + 2 * t * (1 - t) * c.x + t * t * q.x, y: (1 - t) ** 2 * p.y + 2 * t * (1 - t) * c.y + t * t * q.y };
  };
  const ts = Array.from({ length: 41 }, (_, i) => i / 40);
  const crossings = (bow: number) => ts.filter((t) => { const s = at(t, bow); return others.some((o) => hits(o, s.x, s.y)); }).length;
  const bow = [0, 30, -30, 60, -60, 90, -90, 130, -130].reduce((best, x) => (crossings(x) < crossings(best) ? x : best), 0);
  const seen = ts.map((t) => at(t, bow)).filter((s) => !hits(a, s.x, s.y) && !hits(b, s.x, s.y));
  const pts = seen.length > 1 ? seen : [p, q];
  const [tip, before] = [pts[pts.length - 1], pts[Math.max(0, pts.length - 4)]];
  return { d: `M${pts.map((s) => `${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join("L")}`, tip, angle: (Math.atan2(tip.y - before.y, tip.x - before.x) * 180) / Math.PI };
}

/** Kolommen naast elkaar zodra de kaarten daar breed genoeg voor zijn; anders komen de kolommen als rijen onder elkaar. */
const WIDE = {
  board: "@xl:flex-row @xl:gap-12 @xl:px-5", column: "@xl:flex @xl:flex-col @xl:justify-center", tile: "@xl:flex-row @xl:text-base", grip: "@xl:size-11 @xl:shrink-0", label: "@xl:py-2 @xl:pr-3 @xl:text-left", still: "@xl:pl-3", held: "@xl:pl-0",
};
const WIDER = {
  board: "@4xl:flex-row @4xl:gap-12 @4xl:px-5", column: "@4xl:flex @4xl:flex-col @4xl:justify-center", tile: "@4xl:flex-row @4xl:text-base", grip: "@4xl:size-11 @4xl:shrink-0", label: "@4xl:py-2 @4xl:pr-3 @4xl:text-left", still: "@4xl:pl-3", held: "@4xl:pl-0",
};

/** Verbindingen leggen: tik twee kaarten aan of sleep van de ene naar de andere. */
export function GraphStepView({ step, value, onChange, disabled, result, labelledBy }: StepProps<"graph">) {
  const uid = useId();
  const [board, size] = useSize<HTMLDivElement>();
  const list = useRef<HTMLUListElement>(null);
  const next = useRef<{ row: number; node: string } | null>(null);
  const nodeRefs = useRef(new Map<string, HTMLElement>());
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const [from, setFrom] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const edges = value?.edges ?? [];
  const same = sameEdge(step.directed);
  const label = (id: string) => nl(step.nodes.find((n) => n.id === id)?.label ?? "");
  const arrow = step.directed ? "→" : "en";
  const name = ([a, b]: Edge) => `${label(a)} ${arrow} ${label(b)}`;

  const connect = (a: string, b: string) => {
    setFrom(null);
    if (a === b || edges.some((e) => same(e, [a, b]))) return;
    onChange({ kind: "graph", edges: [...edges, [a, b]] });
    setSaid(`Verbonden: ${name([a, b])}.`);
  };
  const cut = (e: Edge) => { onChange({ kind: "graph", edges: edges.filter((x) => !same(x, e)) }); setSaid(`Losgemaakt: ${name(e)}.`); };
  // Na losmaken verdwijnt de knop; de focus gaat naar de volgende verbinding, of anders naar de kaart waar de lijn begon.
  useEffect(() => {
    if (!next.current) return;
    const { row, node } = next.current, buttons = list.current?.querySelectorAll("button") ?? [];
    next.current = null;
    (buttons[Math.min(row, buttons.length - 1)] ?? nodeRefs.current.get(node)?.querySelector("button"))?.focus();
  }, [value]);
  const { drag, grab } = useDrag(board, (item, zone) => connect(step.nodes[item].id, step.nodes[zone].id));

  const measure = useCallback(() => {
    const origin = board.current?.getBoundingClientRect();
    if (origin) setBoxes(Object.fromEntries([...nodeRefs.current].map(([id, el]) => { const r = el.getBoundingClientRect(); return [id, { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }]; })));
  }, [board]);
  useEffect(measure, [measure, size.w, size.h, disabled]);

  const good = result ? closest(step.accepted, edges, same) : [];
  const missed = good.filter((g) => !edges.some((e) => same(e, g)));
  const columns = step.nodes.every((n) => n.column === undefined) ? [step.nodes.filter((_, i) => i % 2 === 0), step.nodes.filter((_, i) => i % 2)]
    : [...new Set(step.nodes.map((n) => n.column ?? 0))].sort((a, b) => a - b).map((c) => step.nodes.filter((n) => (n.column ?? 0) === c));

  const wordy = step.nodes.some((n) => nl(n.label).length > 40);
  const wide = columns.length > 3 ? WIDER : WIDE;

  const line = (e: Edge, tone: "eigen" | "goed" | "fout" | "gemist") => {
    const [a, b] = [boxes[e[0]], boxes[e[1]]];
    if (!a || !b) return null;
    const { d, tip, angle } = route(a, b, step.nodes.filter((n) => !e.includes(n.id) && boxes[n.id]).map((n) => boxes[n.id]));
    const color = { eigen: "var(--stad-action)", goed: "var(--stad-goed)", fout: "var(--stad-fout)", gemist: "var(--stad-goed)" }[tone];
    return (
      <g key={`${uid}${step.nodes.findIndex((n) => n.id === e[0])}-${step.nodes.findIndex((n) => n.id === e[1])}`}>
        <path d={d} fill="none" stroke={color} strokeWidth={3} strokeDasharray={{ eigen: undefined, goed: undefined, fout: "8 6", gemist: "2 6" }[tone]} strokeLinecap="round" />
        {step.directed && <path d="M-10 -6L0 0L-10 6Z" fill={color} transform={`translate(${tip.x} ${tip.y}) rotate(${angle})`} />}
        {!disabled && <path d={d} fill="none" stroke="transparent" strokeWidth={22} className="cursor-pointer" style={{ pointerEvents: "stroke" }} onClick={() => cut(e)} />}
      </g>
    );
  };

  return (
    <div className="@container grid gap-4">
      {!disabled && <p className={cn("text-sm", SOFT)}>{from ? `Kies nu waar “${label(from)}” ${step.directed ? "naartoe gaat" : "bij hoort"}.` : `Tik eerst ${step.directed ? "het vertrekpunt" : "de ene kaart"} aan en dan ${step.directed ? "de bestemming" : "de andere"}, of sleep. Niet elke kaart hoeft mee te doen.`}</p>}
      <div ref={board} role="group" aria-labelledby={labelledBy} className={cn("relative flex flex-col justify-between gap-12 rounded-[10px] bg-[var(--stad-paper-2)] px-3 py-5", wide.board)} onKeyDown={(e) => { if (e.key === "Escape") setFrom(null); }}>
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          {result ? <>{missed.map((e) => line(e, "gemist"))}{edges.map((e) => line(e, good.some((g) => same(g, e)) ? "goed" : "fout"))}</> : edges.map((e) => line(e, "eigen"))}
        </svg>
        {columns.map((col, c) => (
          <div key={c} className={cn("pointer-events-none relative grid flex-1 items-center justify-items-center gap-x-3 gap-y-8", wide.column, ["", "grid-cols-1", "grid-cols-2", wordy ? "grid-cols-2" : "grid-cols-3"][col.length] ?? "grid-cols-2")}>
            {col.map((n) => {
              const index = step.nodes.indexOf(n);
              return (
                <div key={n.id} data-drop={index} ref={(el) => { if (el) nodeRefs.current.set(n.id, el); else nodeRefs.current.delete(n.id); }} onPointerDown={disabled ? undefined : grab(index)}
                  className={cn(TILE, "pointer-events-auto flex max-w-full select-none flex-col items-center text-sm hyphens-auto [overflow-wrap:anywhere]", wide.tile, (from === n.id || (drag && (drag.over === index || drag.item === index))) && "border-2 border-[var(--stad-action)] bg-[var(--stad-action-soft)]")}>
                  {!disabled && <Grip className={cn("h-7 w-full", wide.grip)} />}
                  <button type="button" disabled={disabled} aria-pressed={disabled ? undefined : from === n.id} className={cn("min-h-11 w-full min-w-11 rounded-[10px] px-2 pb-2 text-center", wide.label, disabled ? cn("pt-2", wide.still) : wide.held)} onClick={() => (from ? connect(from, n.id) : setFrom(n.id))}>{nl(n.label)}</button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {edges.length > 0 && (
        <ul ref={list} aria-label="Gelegde verbindingen" className="grid gap-1 @xl:grid-cols-2 @xl:gap-x-6">
          {edges.map((e, i) => (
            <li key={i} className="flex min-h-11 items-center justify-between gap-3">
              <span>{name(e)}</span>
              {result ? <Mark good={good.some((g) => same(g, e))}>{good.some((g) => same(g, e)) ? "Juist" : "Klopt\u00a0niet"}</Mark>
                : !disabled && <button type="button" className="min-h-11 shrink-0 whitespace-nowrap rounded-[10px] px-3 text-sm font-medium underline underline-offset-4 hover:bg-[var(--stad-paper-2)]" aria-label={`Maak los: ${name(e)}`} onClick={() => { cut(e); next.current = { row: i, node: e[0] }; }}>Maak los</button>}
            </li>
          ))}
        </ul>
      )}
      {missed.length > 0 && <p><Mark good>Gemist (stippellijn): </Mark>{missed.map(name).join("; ")}</p>}
      <p className="sr-only" role="status">{said}</p>
      <DragGhost drag={drag} label={(i) => nl(step.nodes[i].label)} />
    </div>
  );
}
