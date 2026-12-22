import Link from "next/link";
import { Clock } from "lucide-react";
import { contentSoon, container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

/** The parts of a course. While a course is in `contentSoon`, only admins see them; everyone else sees a short notice. */
export default async function CoursePartsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!contentSoon.includes(slug)) return children;
  const viewer = await getViewer();
  if (viewer?.role === "admin") return children;
  return (
    <main id="inhoud" className={cn(container, "flex-1 py-12 lg:py-16")}>
      <section className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-sky text-navy">
          <Clock className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-navy">Inhoud binnenkort beschikbaar</h1>
        <p className="mt-3 leading-relaxed text-muted-ink">
          We leggen de laatste hand aan de inhoud van dit vak. Zodra alles klaarstaat, vind je hier de samenvatting, oefenvragen, oefententamens en flashcards.
        </p>
        <Link
          href={`/vakken/${slug}`}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-navy px-5 font-semibold text-white transition-colors hover:bg-navy/90"
        >
          Terug naar het vak
        </Link>
      </section>
    </main>
  );
}
