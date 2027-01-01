import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { chooseUniversity } from "@/app/universiteit-actions";
import type { Course } from "@/lib/data/types";
import { container, selectionPath } from "@/lib/site";
import type { VisibleUniversity } from "@/lib/universities";
import { cn } from "@/lib/utils";

/** First screen for someone who has not chosen a university yet. */
export function UniversityChoice({ universities, courses, selection }: { universities: VisibleUniversity[]; courses: Course[]; selection: boolean }) {
  return (
    <section className={cn(container, "py-10 lg:py-16")} aria-labelledby="keuze-titel">
      <h1 id="keuze-titel" className="max-w-3xl text-[2.2rem] font-bold leading-[1.08] tracking-[-0.03em] text-navy sm:text-5xl">Waar studeer je Geneeskunde?</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-ink">Kies je universiteit. Daarna zie je de vakken van jouw opleiding.</p>
      <form action={chooseUniversity} className={cn("mt-8 grid gap-4 sm:gap-5 md:grid-cols-3 lg:mt-10", universities.length > 3 && "lg:grid-cols-4")}>
        {universities.map((u, i) => {
          const n = courses.filter((c) => c.university === u.name).length;
          return (
            <button
              key={u.key}
              name="universiteit"
              value={u.key}
              className="group flex overflow-hidden rounded-xl border border-line bg-white text-left shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue md:flex-col"
            >
              <span className="relative block w-32 shrink-0 overflow-hidden bg-sky md:aspect-[4/3] md:w-full">
                {u.image ? <Image
                  src={u.image.src} alt="" fill priority={i < 3} sizes="(min-width: 768px) 33vw, 130px"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                /> : (
                  <span className="absolute inset-0 grid place-items-center p-3 text-center text-sm font-semibold text-blue md:text-2xl">{u.hospital.replace(/^het /, "")}</span>
                )}
              </span>
              <span className="flex flex-1 items-center justify-between gap-3 p-4 md:items-end md:p-5">
                <span>
                  <span className="block text-lg font-semibold leading-snug text-navy">{u.name}</span>
                  <span className="mt-1 block text-sm text-muted-ink">{n} vakken{u.hidden ? " · nog niet openbaar" : ""}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-navy/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-navy motion-reduce:transition-none" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </form>
      {selection ? (
        <p className="mt-8 text-navy">
          Studeer je nog niet? <Link href={selectionPath} className="font-semibold text-blue hover:underline">Oefen gratis voor de selectie in Leiden</Link>
        </p>
      ) : null}
    </section>
  );
}
