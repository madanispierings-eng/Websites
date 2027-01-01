import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpenText, ListChecks, Target } from "lucide-react";
import { CourseSubheader } from "@/components/course/course-subheader";
import { EmptyState } from "@/components/empty-state";
import { getCourse, getLearningObjectives, getQuestionCounts, getTopicTree } from "@/lib/data/catalog";
import { getCompletedObjectives, getObjectiveExplanations } from "@/lib/data/learning";
import { ObjectiveExplanation } from "@/components/objectives/objective-explanation";
import { courseLabel } from "@/lib/course-seo";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { ContentWatermark } from "@/components/content-watermark";
import { cn } from "@/lib/utils";
import { ObjectiveItem } from "./objective-item";
import { ObjectivesProgressProvider, ObjectivesProgressSummary } from "./objectives-progress";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  // Nothing made yet: listed already, but without promising content that isn't there.
  if (course && !(await getLearningObjectives(course.id)).length) {
    const label = courseLabel(course.title, course.slug);
    return { title: `Leerdoelen ${label} (binnenkort)`, description: `Uitgewerkte leerdoelen voor ${label} (Geneeskunde ${course.place}) komen binnenkort op MijnMedivo.`, alternates: { canonical: `/vakken/${course.slug}/leerdoelen` } };
  }
  return course ? { title: `Leerdoelen ${courseLabel(course.title, course.slug)}`, description: `Alle leerdoelen van ${courseLabel(course.title, course.slug)} (Geneeskunde ${course.place}) per thema, uitgewerkt met uitleg en video's.`, alternates: { canonical: `/vakken/${course.slug}/leerdoelen` } } : {};
}

export default async function ObjectivesPage({ params }: Props) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const [objectives, topics, completed, viewer, counts, explanations] = await Promise.all([
    getLearningObjectives(course.id),
    getTopicTree(course.id),
    getCompletedObjectives(),
    getViewer(),
    getQuestionCounts(course.id),
    getObjectiveExplanations(course.id),
  ]);
  const path = `/vakken/${course.slug}/leerdoelen`;
  const hasExplanations = explanations.size > 0;
  const groups = topics
    .map((t) => {
      const ids = new Set([t.id, ...t.children.map((c) => c.id)]);
      const items = objectives.filter((o) => ids.has(o.topicId));
      // Sub-group by source (e.g. per hoorcollege), keeping the given order. One group = render flat.
      const subs: { source: string; items: typeof items }[] = [];
      for (const o of items) {
        const key = o.source ?? "";
        const last = subs[subs.length - 1];
        if (last && last.source === key) last.items.push(o);
        else subs.push({ source: key, items: [o] });
      }
      return { topic: t, items, subs };
    })
    .filter((g) => g.items.length);

  return (
    <main id="inhoud" className="flex-1">
      <CourseSubheader
        course={course}
        active="leerdoelen"
        title="Leerdoelen"
        heading={`Leerdoelen ${courseLabel(course.title, course.slug)}`}
        intro={
          hasExplanations
            ? "Klap een leerdoel open voor de uitgewerkte uitleg. Vink het af zodra je het beheerst."
            : "Alle leerdoelen op een rij. Vink af wat je beheerst; met toegang tot het vak lees je bij elk leerdoel de uitgewerkte uitleg."
        }
      />
      <div className={cn(container, "relative py-8 lg:py-10")}>
        <ContentWatermark viewer={viewer} />
        {groups.length ? (
          <ObjectivesProgressProvider initialCompleted={[...completed]} objectiveIds={objectives.map((o) => o.id)}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="space-y-5">
              {groups.map(({ topic, items, subs }, i) => (
                <section key={topic.id} id={topic.slug} aria-labelledby={`${topic.slug}-titel`} className="scroll-mt-24 rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 id={`${topic.slug}-titel`} className="text-lg font-semibold text-navy">
                      <span className="mr-2 tabular-nums text-muted-ink">{i + 1}</span>{topic.title}
                    </h2>
                    <div className="flex gap-2 text-sm">
                      <Link href={`/vakken/${course.slug}/samenvatting#${topic.slug}`} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-blue hover:bg-sky">
                        <BookOpenText className="size-4" aria-hidden="true" /> Samenvatting
                      </Link>
                      {counts[topic.id] || topic.children.some((c) => counts[c.id]) ? (
                        <Link href={`/vakken/${course.slug}/oefenen?onderwerp=${topic.id}`} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-blue hover:bg-sky">
                          <ListChecks className="size-4" aria-hidden="true" /> Oefenen
                        </Link>
                      ) : null}
                    </div>
                  </div>
                  {subs.length > 1 ? (
                    <div className="mt-3 space-y-5">
                      {subs.map((s, k) => (
                        <div key={k}>
                          {s.source ? <h3 className="text-sm font-semibold text-blue">{s.source}</h3> : null}
                          <ul className="mt-1 divide-y divide-line">
                            {s.items.map((o) => (
                              <ObjectiveItem
                                key={o.id}
                                id={o.id}
                                body={o.body}
                                canTrack={Boolean(viewer)}
                                path={path}
                                explanation={explanations.has(o.id) ? <ObjectiveExplanation id={o.id} explanation={explanations.get(o.id)!} /> : undefined}
                              />
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="mt-2 divide-y divide-line">
                      {items.map((o) => (
                        <ObjectiveItem
                          key={o.id}
                          id={o.id}
                          body={o.body}
                          canTrack={Boolean(viewer)}
                          path={path}
                          explanation={explanations.has(o.id) ? <ObjectiveExplanation id={o.id} explanation={explanations.get(o.id)!} /> : undefined}
                        />
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)]">
                <h2 className="font-semibold text-navy">Jouw voortgang</h2>
                {viewer ? (
                  <>
                    <ObjectivesProgressSummary />
                  </>
                ) : (
                  <p className="mt-1 text-sm text-muted-ink">
                    <Link href={`/inloggen?volgende=${encodeURIComponent(path)}`} className="font-medium text-blue hover:underline">Log in</Link> om leerdoelen af te vinken en je voortgang te bewaren.
                  </p>
                )}
              </div>
            </aside>
          </div>
          </ObjectivesProgressProvider>
        ) : (
          <EmptyState icon={Target} title="De leerdoelen worden voorbereid">
            Leerdoelen worden pas gepubliceerd als ze zijn gecontroleerd. Ze verschijnen hier per onderwerp.
          </EmptyState>
        )}
      </div>
    </main>
  );
}
