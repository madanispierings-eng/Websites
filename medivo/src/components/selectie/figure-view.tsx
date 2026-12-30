import { cn } from "@/lib/utils";
import type { Figure } from "@/lib/selectie/types";

/** Drawn at one scale everywhere, because in some questions the size of a piece decides the answer. */
export function FigureView({ fig, label, className }: { fig: Figure; label: string; className?: string }) {
  return (
    <svg viewBox={`-3 -3 ${fig.w + 6} ${fig.h + 6}`} role="img" aria-label={label} className={cn("w-auto max-w-full [--u:6rem] sm:[--u:7rem]", className)} style={{ height: `calc(var(--u) * ${(fig.h + 6) / 106})` }} fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
      {fig.marks.map((m, i) => (
        <path key={i} d={m.d} fill={m.fill ? "currentColor" : "none"} strokeWidth={m.w ?? 2} />
      ))}
    </svg>
  );
}
