import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FileText, GraduationCap, Landmark, Lock } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { courseSections } from "@/components/course/course-sections";
import { StudyProgress } from "@/components/course/study-progress";
import { VisitBeacon } from "@/components/course/visit-beacon";
import { EmptyState } from "@/components/empty-state";
import { getCourse, getTopicsWithSummary, getTopicTree } from "@/lib/data/catalog";
import { getCourseOverview, getCourseProgress } from "@/lib/data/learning";
import { courseImage } from "@/lib/course-visuals";
import { container, coursePrice, ecLabel, pricing, yearLabel } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  if (!course) return {};
  return {
    title: course.title,
    description: `${course.title} (${yearLabel(course.studyYear).toLowerCase()}, bachelor Geneeskunde Leiden): samenvatting, leerdoelen, oude tentamens, flashcards en oefenvragen.`,
    alternates: { canonical: `/vakken/${course.slug}` },
  };
}

export default async function CoursePage({ params }: Props) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const [overview, allTopics, withSummary, viewer, progress] = await Promise.all([
    getCourseOverview(course.id),
    getTopicTree(course.id),
    getTopicsWithSummary(course.id),
    getViewer(),
    getCourseProgress(course.id),
  ]);
  // Topics that only group exam questions have no summary to link to; leave them out (unless none has one yet).
  const topics = withSummary.size ? allTopics.filter((t) => withSummary.has(t.id)) : allTopics;
  const base = `/vakken/${course.slug}`;
  const image = courseImage(course.slug);
  const locked = !overview.hasAccess;
  const price = coursePrice();
  // The five standard sections, plus the kernmedicatielijst as a card when the course has one.
  const cards = [
    ...courseSections.map((s) => ({ key: s.key as string, title: s.title, body: s.body, image: s.image, n: s.count(overview), countLabel: s.countLabel })),
    ...(overview.coreMeds > 0
      ? [{
          key: "kernmedicatie",
          title: "Kernmedicatielijst",
          body: "De kernmedicatie van dit vak, als flashcards of met uitleg.",
          image: "/images/onderdelen/kernmedicatie.webp",
          n: overview.coreMeds,
          countLabel: (x: number) => `${x} ${x === 1 ? "middel" : "middelen"}`,
        }]
      : []),
    ...(overview.disorders > 0
      ? [{
          key: "ziektebeelden",
          title: "Ziektebeelden",
          body: "Alle ziektebeelden van het vak, met uitleg op het niveau dat je moet kennen, flashcards en oefencasussen.",
          image: "/images/onderdelen/ziektebeelden.webp",
          n: overview.disorders,
          countLabel: (x: number) => `${x} ${x === 1 ? "ziektebeeld" : "ziektebeelden"}`,
        }]
      : []),
    ...(overview.anatomyUnits > 0
      ? [{
          key: "anatomie",
          title: "Anatomie",
          body: "Per practicum: wat je moet kennen, en oefenen op anatomische platen.",
          image: "/images/onderdelen/anatomie.webp",
          n: overview.anatomyUnits,
          countLabel: (x: number) => `${x} ${x === 1 ? "practicum" : "practica"}`,
        }]
      : []),
  ];

  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      {viewer ? <VisitBeacon courseId={course.id} /> : null}
      <Breadcrumbs items={[{ href: "/vakken", label: "Vakken" }, { label: course.title }]} />

      {/* Course hero: the course photograph on the right, the title on solid navy on the left. */}
      <section className="relative mt-5 overflow-hidden rounded-2xl bg-navy text-white">
        <div className="absolute inset-y-0 right-0 w-full sm:w-[62%]">
          <Image src={image.src} alt="" fill priority sizes="(min-width: 640px) 62vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/65 sm:via-navy/85 sm:to-navy/30 lg:via-navy/55 lg:to-navy/0" aria-hidden="true" />
        </div>
        <div className="relative max-w-2xl px-6 py-10 sm:px-10 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/75">{yearLabel(course.studyYear)}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] sm:text-[2.75rem] sm:leading-[1.1]">{course.title}</h1>
          <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem] font-medium text-white/90">
            <li className="inline-flex items-center gap-2"><GraduationCap className="size-[1.1rem]" aria-hidden="true" />{ecLabel(course.ec)}</li>
            <li className="inline-flex items-center gap-2"><Landmark className="size-[1.1rem]" aria-hidden="true" />{course.university}</li>
            <li className="inline-flex items-center gap-2"><FileText className="size-[1.1rem]" aria-hidden="true" />{yearLabel(course.studyYear)}</li>
          </ul>
          <p className="mt-5 max-w-xl leading-relaxed text-white/90">
            {course.description ??
              `Studiemateriaal voor ${course.title}, ${yearLabel(course.studyYear).toLowerCase()} van de ${course.program.charAt(0).toLowerCase()}${course.program.slice(1)} aan de ${course.university}.`}
          </p>
          {locked ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={viewer ? "/dashboard" : "/registreren"}
                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-white/90"
              >
                Koop dit vak
              </Link>
              <p className="text-sm text-white/80">
                {price.original ? (
                  <>
                    <span className="mr-1.5 rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-white">Lanceerkorting {price.percent}%</span>
                    <span className="line-through opacity-70">{price.original}</span> <span className="font-semibold text-white">{price.price}</span>
                  </>
                ) : (
                  <span className="font-semibold text-white">{price.price}</span>
                )}{" "}
                · {pricing.singleCourseTerms}
              </p>
            </div>
          ) : null}
          {locked ? (
            <p className="mt-3 text-xs text-white/60">{pricing.availability}</p>
          ) : null}
        </div>
      </section>

      {/* The course sections; the kernmedicatielijst joins as a card when the course has one.
          On wide screens all cards sit on one row (as many columns as there are cards). */}
      <section
        aria-label="Onderdelen"
        style={{ "--cards": cards.length > 6 ? Math.ceil(cards.length / 2) : cards.length } as CSSProperties}
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:[grid-template-columns:repeat(var(--cards),minmax(0,1fr))]"
      >
        {cards.map((s) => (
          <Link
            key={s.key}
            href={`${base}/${s.key}`}
            className="group flex overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow-card)] transition-shadow max-sm:flex-row sm:flex-col hover:shadow-[var(--shadow-lift)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue"
          >
            <div className="relative shrink-0 overflow-hidden bg-sky max-sm:w-28 sm:aspect-[16/7]">
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              {locked ? (
                <span
                  className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/95 text-navy shadow-[var(--shadow-card)]"
                  title="Beschikbaar na aankoop van dit vak"
                >
                  <Lock className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">Beschikbaar na aankoop van dit vak</span>
                </span>
              ) : null}
            </div>
            <div className="flex min-w-0 flex-1 flex-col px-4 pb-4 pt-3.5 max-sm:py-3">
              <h2 className="font-semibold leading-snug text-navy">{s.title}</h2>
              <p className="mt-1 text-sm text-muted-ink">{s.body}</p>
              <p className="mt-auto flex items-center justify-between gap-3 pt-4 max-sm:pt-2 text-xs font-medium text-muted-ink">
                {s.n > 0 ? s.countLabel(s.n) : "Wordt voorbereid"}
                <span className="grid size-8 place-items-center rounded-full bg-sky text-navy transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none">
                  <ChevronRight className="size-4" aria-hidden="true" />
                </span>
              </p>
            </div>
          </Link>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
        <section aria-labelledby="onderwerpen-titel" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
          <h2 id="onderwerpen-titel" className="text-lg font-semibold text-navy">Inhoud per onderwerp</h2>
          {topics.length ? (
            <ol className="mt-4 space-y-2">
              {topics.map((t, i) => (
                <li key={t.id}>
                  <Link
                    href={`${base}/samenvatting#${t.slug}`}
                    className="group flex items-center gap-4 rounded-lg border border-line px-3 py-2.5 text-[0.95rem] text-navy transition-colors hover:border-[#c3d3e6] hover:bg-canvas"
                  >
                    <span className="grid h-7 min-w-9 place-items-center rounded-md bg-sky px-2 text-sm font-semibold tabular-nums text-blue">{i + 1}</span>
                    <span className="flex-1">{t.title}</span>
                    <ChevronRight className="size-4 shrink-0 text-navy/50 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="De onderwerpen worden voorbereid" className="mt-4">
              De inhoud van dit vak wordt nog samengesteld en gecontroleerd. Zodra onderwerpen zijn gepubliceerd, verschijnen ze hier.
            </EmptyState>
          )}
        </section>

        <StudyProgress progress={progress} courseTitle={course.title} courseSlug={course.slug} base={base} />
      </div>
    </main>
  );
}
