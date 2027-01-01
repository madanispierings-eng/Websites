import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { container, loadLabel } from "@/lib/site";
import { getUniversities } from "@/lib/universities";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./_components/ui";

export const metadata: Metadata = { title: "Beheer", robots: { index: false, follow: false } };

const tables = [
  ["topics", "Onderwerpen"],
  ["summaries", "Samenvattingen"],
  ["learning_objectives", "Leerdoelen"],
  ["questions", "Vragen"],
  ["exams", "Tentamens"],
  ["profiles", "Gebruikers"],
] as const;

export default async function AdminPage() {
  const supabase = (await createClient())!;
  const counts = await Promise.all(
    tables.map(async ([table, label]) => {
      const { count } = await supabase.from(table).select("*", { count: "exact", head: true });
      return { label, count: count ?? 0 };
    }),
  );
  const { count: openMessages } = await supabase
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .is("handled_at", null);
  const { count: newReviews } = await supabase
    .from("course_reviews")
    .select("id", { count: "exact", head: true })
    .eq("status", "nieuw");
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title, slug, study_year, ec, weeks, status, topics(count), questions(count), curriculum_versions!inner(programs!inner(universities!inner(name)))")
    .order("study_year")
    .order("sort_order");

  type Row = { id: string; title: string; slug: string; study_year: number; ec: number | null; weeks: number | null; curriculum_versions: { programs: { universities: { name: string } } }; status: "draft" | "published" | "archived"; topics: { count: number }[]; questions: { count: number }[] };

  const all = (courses ?? []) as unknown as Row[], nameOf = (c: Row) => c.curriculum_versions.programs.universities.name;
  const groups = (await getUniversities()).flatMap((u) => [1, 2, 3].map((year) => ({ u, year, rows: all.filter((c) => nameOf(c) === u.name) })));

  return (
    <main id="inhoud" className={cn(container, "flex-1 py-10")}>
      <h1 className="text-3xl font-bold tracking-[-0.02em] text-navy">Beheer</h1>
      <p className="mt-2 max-w-2xl text-muted-ink">
        Kies een vak om onderwerpen, samenvattingen, leerdoelen, tentamens en oefenvragen toe te voegen.
      </p>

      <Link
        href="/admin/berichten"
        className="mt-6 inline-flex items-center gap-3 rounded-xl border border-line bg-white px-5 py-3 font-medium text-navy hover:bg-canvas"
      >
        Berichten via het contactformulier
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums", openMessages ? "bg-blue text-white" : "bg-canvas text-muted-ink")}>
          {openMessages ?? 0} open
        </span>
        <ChevronRight className="size-4 text-navy/50" aria-hidden="true" />
      </Link>
      <Link
        href="/admin/reviews"
        className="mt-3 inline-flex sm:ml-3 items-center gap-3 rounded-xl border border-line bg-white px-5 py-3 font-medium text-navy hover:bg-canvas"
      >
        Reviews van studenten
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums", newReviews ? "bg-blue text-white" : "bg-canvas text-muted-ink")}>
          {newReviews ?? 0} nieuw
        </span>
        <ChevronRight className="size-4 text-navy/50" aria-hidden="true" />
      </Link>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {counts.map((c) => (
          <div key={c.label} className="rounded-xl border border-line bg-white p-4">
            <dt className="text-xs text-muted-ink">{c.label}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-navy">{c.count}</dd>
          </div>
        ))}
      </dl>

      {groups.map(({ u, year, rows }) => (
        <section key={`${u.key}-${year}`} className="mt-10" aria-labelledby={`${u.key}-jaar-${year}`}>
          {year === 1 ? <h2 className="mb-5 text-xl font-bold text-navy">{u.name}</h2> : null}
          <h3 id={`${u.key}-jaar-${year}`} className="text-sm font-semibold uppercase tracking-[0.08em] text-muted-ink">Jaar {year}</h3>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {rows.filter((c) => c.study_year === year).map((c) => (
              <li key={c.id}>
                <Link href={`/admin/vakken/${c.slug}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-canvas">
                  <span className="min-w-0 flex-1 font-medium text-navy">{c.title}</span>
                  <span className="text-xs text-muted-ink">{loadLabel(c)}</span>
                  <span className="text-xs tabular-nums text-muted-ink">
                    {c.topics[0]?.count ?? 0} onderwerpen · {c.questions[0]?.count ?? 0} vragen
                  </span>
                  <StatusBadge status={c.status} />
                  <ChevronRight className="size-4 text-navy/50" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
