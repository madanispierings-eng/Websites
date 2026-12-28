"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Language, LearningTarget } from "@/lib/city/types";
import { cn } from "@/lib/utils";

export const nf = new Intl.NumberFormat("nl-NL");
export const coins = (n: number) => `${nf.format(n)} ${n === 1 ? "munt" : "munten"}`;
export const plural = (n: number, one: string, many: string) => `${nf.format(n)} ${n === 1 ? one : many}`;

export function targetName(t: Pick<LearningTarget, "nameNl" | "nameLa">, lang: Language) {
  if (lang === "nl" || !t.nameLa) return t.nameNl;
  if (lang === "la") return t.nameLa;
  return t.nameNl.toLowerCase() === t.nameLa.toLowerCase() ? t.nameNl : `${t.nameNl} (${t.nameLa})`;
}

type Look = "actie" | "gewoon" | "stil" | "gevaar";
const LOOKS: Record<Look, string> = {
  actie: "bg-(--stad-action) text-(--stad-action-ink) hover:bg-[#0c5a4d]",
  gewoon: "bg-(--stad-paper-3) text-(--stad-ink) hover:bg-[#cfddd8]",
  stil: "bg-transparent text-(--stad-ink) hover:bg-(--stad-paper-2)",
  gevaar: "bg-(--stad-fout-soft) text-(--stad-fout) hover:bg-[#f2d5ce]",
};
export function Btn({ look = "gewoon", className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-4 py-2 text-[15px] leading-tight font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98] motion-reduce:transform-none",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--stad-action) disabled:cursor-not-allowed disabled:bg-(--stad-paper-2) disabled:text-(--stad-ink-soft)",
        LOOKS[look], className,
      )}
      {...rest}
    />
  );
}

/** Keuzeknop met aan/uit-stand, voor filters en instellingen. */
export function Pick({ on, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean }) {
  return (
    <button
      type="button" aria-pressed={on}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-[10px] border-2 px-3 py-1.5 text-left text-[15px] leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--stad-action) disabled:opacity-50",
        on ? "border-(--stad-action) bg-(--stad-action-soft) font-semibold" : "border-transparent bg-(--stad-paper-2) hover:bg-(--stad-paper-3)", className,
      )}
      {...rest}
    >{children}</button>
  );
}

export function Bar({ value, max, label, tone = "action" }: { value: number; max: number; label: string; tone?: "action" | "coin" }) {
  const part = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} className="h-2.5 overflow-hidden rounded-full bg-(--stad-paper-3)">
      <div className={cn("h-full w-full origin-left transition-transform duration-500 motion-reduce:transition-none", tone === "coin" ? "bg-(--stad-coin)" : "bg-(--stad-action)")} style={{ transform: `scaleX(${part})` }} />
    </div>
  );
}

export const Coin = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0", className)} aria-hidden="true">
    <circle cx="10" cy="10" r="9" fill="var(--stad-coin)" /><circle cx="10" cy="10" r="6.4" fill="#f3cf70" />
    <path d="M7 13V7.4L10 11l3-3.6V13" fill="none" stroke="var(--stad-coin-ink)" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

/** Paneel: onderaan op mobiel, rechts op desktop. De stad erachter blijft bestuurbaar. */
export function Panel({ title, sub, onClose, children, footer }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, [title]);
  return (
    <section
      aria-label={title}
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}
      className="stad-paneel absolute inset-x-0 bottom-0 z-30 flex max-h-[72dvh] flex-col rounded-t-[18px] bg-(--stad-paper) shadow-[0_-6px_30px_rgba(18,38,58,0.18)] md:inset-x-auto md:top-20 md:right-4 md:bottom-4 md:max-h-none md:w-[410px] md:rounded-[18px] md:shadow-[0_8px_36px_rgba(18,38,58,0.2)]"
    >
      <header className="flex items-start gap-3 px-5 pt-4 pb-3">
        <div className="min-w-0 flex-1">
          <h2 ref={head} tabIndex={-1} className="font-[family-name:var(--font-fraunces)] text-[24px] leading-tight font-semibold text-balance outline-none">{title}</h2>
          {sub && <p className="mt-1 text-[15px] text-(--stad-ink-soft)">{sub}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Sluit paneel" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-[10px] hover:bg-(--stad-paper-2) focus-visible:outline-3 focus-visible:outline-(--stad-action)">
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true"><path d="M4.5 4.5l11 11m0-11l-11 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">{children}</div>
      {footer && <footer className="border-t border-(--stad-paper-3) px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</footer>}
    </section>
  );
}

export const H3 = ({ children }: { children: ReactNode }) => <h3 className="mt-6 mb-2 text-[17px] font-semibold first:mt-0">{children}</h3>;

/** Knop die een uitleg open- en dichtvouwt. */
export function Fold({ summary, children, open }: { summary: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-[10px] bg-(--stad-paper-2)">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-[10px] px-3 py-2 text-[15px] focus-visible:outline-3 focus-visible:outline-(--stad-action) [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">{summary}</span>
        <svg viewBox="0 0 20 20" className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true"><path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </summary>
      <div className="px-3 pb-3 text-[15px]">{children}</div>
    </details>
  );
}
