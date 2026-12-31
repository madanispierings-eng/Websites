import type { Metadata } from "next";
import { getCourses } from "@/lib/data/catalog";
import { container } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CourseBrowser } from "./course-browser";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Alle vakken Geneeskunde Leiden: oefententamens en samenvattingen",
  description: "Kies je vak van de bachelor Geneeskunde in Leiden, per studiejaar. Met oefententamens op basis van oude tentamenvragen, samenvattingen, leerdoelen en flashcards.",
  alternates: { canonical: "/vakken" },
};

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ jaar?: string }> }) {
  const [courses, { jaar }] = await Promise.all([getCourses(), searchParams]);
  const year = Number(jaar);
  const initialYear = [1, 2, 3].includes(year) ? year : null;

  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-10 pt-6 lg:pb-14")}>
      <Breadcrumbs back items={[{ label: "Vakken" }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">
        Alle vakken Geneeskunde Leiden
      </h1>
      <p className="mt-3 max-w-2xl text-muted-ink">
        Kies een vak en ga naar de samenvattingen, leerdoelen, oefententamens en oefenvragen.
      </p>
      <CourseBrowser courses={courses} initialYear={initialYear} />
      {courses.some((c) => c.ec === null) ? (
        <p className="mt-10 text-xs text-muted-ink">
          Bij &lsquo;EC volgt&rsquo; is het aantal studiepunten nog niet gecontroleerd en daarom nog niet vermeld.
        </p>
      ) : null}
    </main>
  );
}
