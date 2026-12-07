import type { ReactNode } from "react";
import { container } from "@/lib/site";
import { cn } from "@/lib/utils";

export type LegalSection = { title: string; items: ReactNode[] };

/** A legal text (terms, privacy, disclaimer): numbered articles with numbered clauses. */
export function LegalDoc({
  title,
  updated,
  intro,
  sections,
  numbered = true,
}: {
  title: string;
  updated: string;
  intro?: ReactNode;
  sections: LegalSection[];
  numbered?: boolean;
}) {
  return (
    <main id="inhoud" className={cn(container, "flex-1 py-10 lg:py-14")}>
      <article className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">{title}</h1>
        <p className="mt-3 text-sm text-muted-ink">Laatst bijgewerkt: {updated}</p>
        {intro ? <div className="mt-6 space-y-3 leading-relaxed text-muted-ink">{intro}</div> : null}
        {sections.map((s, i) => (
          <section key={s.title} className="mt-9">
            <h2 className="text-xl font-semibold text-navy">
              {numbered ? `Artikel ${i + 1}. ` : ""}
              {s.title}
            </h2>
            <ol className="mt-3 list-none space-y-2.5 leading-relaxed text-muted-ink">
              {s.items.map((item, k) => (
                <li key={k} className={cn(numbered && s.items.length > 1 && "grid grid-cols-[2.6rem_1fr]")}>
                  {numbered && s.items.length > 1 ? <span className="text-navy/70 tabular-nums">{i + 1}.{k + 1}</span> : null}
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </article>
    </main>
  );
}
