import { cn } from "@/lib/utils";

/**
 * The shared layout for a fact sheet (a medication, a disease): a tinted header with the name,
 * a "De kern" line, then each part in its own card, with "Let op" in amber.
 */
export function SheetHeader({ title, subtitle, children, className, italic }: { title: string; subtitle?: React.ReactNode; children?: React.ReactNode; className?: string; italic?: boolean }) {
  return (
    <div className={cn("flex items-start gap-3 bg-sky px-4 py-4 sm:px-6", className)}>
      <div className="min-w-0 flex-1">
        <p className={cn("text-xl font-bold leading-tight text-navy sm:text-2xl", italic && "italic")}>{title}</p>
        {subtitle ? <div className="mt-1 text-[0.95rem] text-navy/80">{subtitle}</div> : null}
      </div>
      {children}
    </div>
  );
}

export function KernBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-sky px-4 py-3 sm:flex-row sm:items-baseline sm:gap-5">
      <p className="shrink-0 font-bold text-blue">De kern</p>
      <div className="text-[0.95rem] leading-relaxed text-navy">{children}</div>
    </div>
  );
}

export function SheetCard({ title, tone = "plain", children }: { title?: string; tone?: "plain" | "warn"; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4", tone === "warn" ? "border-warn-line bg-warn-soft" : "border-line bg-white")}>
      {title ? <h3 className="text-lg font-bold leading-snug text-navy">{title}</h3> : null}
      <div className={cn("text-[0.95rem] leading-relaxed text-navy", title && "mt-1.5")}>{children}</div>
    </section>
  );
}

export function SheetBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-3 text-left", className)}>{children}</div>;
}

/** Splits markup on "### Kop" lines into an optional intro and titled sections. */
export function splitSections(text: string): { intro: string; sections: { title: string; body: string }[] } {
  const parts = text.split(/^###\s+/m);
  const intro = parts[0].trim();
  const sections = parts.slice(1).map((p) => {
    const nl = p.indexOf("\n");
    return nl === -1 ? { title: p.trim(), body: "" } : { title: p.slice(0, nl).trim(), body: p.slice(nl + 1).trim() };
  });
  return { intro, sections };
}

/** Sections that are warnings get the amber card. */
export const isWarning = (title: string) => /^(let op|alarmsignalen|valkuilen|pas op)/i.test(title);
