import { Breadcrumbs } from "@/components/breadcrumbs";
import { getCourses } from "@/lib/data/catalog";
import { container } from "@/lib/site";
import type { University } from "@/lib/universities";
import { cn } from "@/lib/utils";
import { CourseBrowser } from "./course-browser";

/** All courses of one university, by study year. */
export async function CourseOverviewPage({ university, jaar }: { university: University; jaar?: string }) {
  const courses = (await getCourses()).filter((c) => c.university === university.name);
  const year = Number(jaar);
  const initialYear = [1, 2, 3].includes(year) ? year : null;

  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-10 pt-6 lg:pb-14")}>
      <Breadcrumbs back items={[{ label: "Vakken" }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">
        Alle vakken Geneeskunde {university.place}
      </h1>
      <p className="mt-3 max-w-2xl text-muted-ink">
        Kies een vak en ga naar de samenvattingen, leerdoelen, oefententamens en oefenvragen.
      </p>
      <CourseBrowser courses={courses} initialYear={initialYear} />
      {courses.some((c) => c.ec === null && c.weeks) ? (
        <p className="mt-10 text-xs text-muted-ink">De opleiding geeft geen studiepunten (EC) per blok. Daarom staat bij elk vak hoeveel weken het duurt.</p>
      ) : courses.some((c) => c.ec === null) ? (
        <p className="mt-10 text-xs text-muted-ink">
          Bij &lsquo;Geen EC per vak&rsquo; geeft de opleiding alleen studiepunten (EC) voor meerdere vakken samen.
        </p>
      ) : null}
    </main>
  );
}
