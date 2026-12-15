import { ChevronDown } from "lucide-react";
import type { CourseSeo } from "@/lib/course-seo";

/**
 * "Over het tentamen" and frequently asked questions for a course. Native <details>, so the answers are in
 * the page HTML for search engines while they stay folded away for visitors.
 */
export function CourseAbout({ title, seo }: { title: string; seo: CourseSeo }) {
  if (!seo.about?.length && !seo.faq?.length) return null;
  const name = seo.code ? `${title} (${seo.code})` : title;
  return (
    <section aria-labelledby="over-tentamen" className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
      {seo.about?.length ? (
        <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
          <h2 id="over-tentamen" className="text-lg font-semibold text-navy">Oefenen voor het tentamen {name}</h2>
          <div className="mt-3 space-y-3 leading-relaxed text-navy/85">
            {seo.about.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </div>
        </div>
      ) : null}
      {seo.faq?.length ? (
        <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
          <h2 className="text-lg font-semibold text-navy">Veelgestelde vragen</h2>
          <div className="mt-2 divide-y divide-line">
            {seo.faq.map((f) => (
              <details key={f.q} className="group py-3">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[0.95rem] font-semibold text-navy [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="mt-0.5 size-4 shrink-0 text-navy/60 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-ink">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
