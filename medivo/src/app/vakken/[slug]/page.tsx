import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FileText, GraduationCap, Landmark, Lock, Star } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { courseCards, isForSale } from "@/components/course/course-sections";
import { StudyProgress } from "@/components/course/study-progress";
import { CourseAbout } from "@/components/course/course-about";
import { CourseReview } from "@/components/course/course-review";
import { VisitBeacon } from "@/components/course/visit-beacon";
import { InviteButton } from "@/components/invite-button";
import { EmptyState } from "@/components/empty-state";
import { getCourse, getTopicsWithSummary, getTopicTree } from "@/lib/data/catalog";
import { getCourseOverview, getCoursePreview, getCourseProgress } from "@/lib/data/learning";
import { getMyReview, getPublishedReviews } from "@/lib/data/reviews";
import { getInvitation } from "@/lib/referrals";
import { courseImage } from "@/lib/course-visuals";
import { container, buyHref, contentSoon, coursePrice, euro, loadLabel, pricing, yearLabel } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { courseLabel, getCourseSeo } from "@/lib/course-seo";
import { siteUrl } from "@/lib/env";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  if (!course) return {};
  const label = courseLabel(course.title, course.slug);
  const { exams, summaries, questions } = await getCourseOverview(course.id);
  // Nothing made yet: listed already, but without promising content that isn't there.
  if (!exams && !summaries && !questions)
    return {
      title: `${label}: oefententamens en samenvatting (binnenkort)`,
      description: `${label} uit ${yearLabel(course.studyYear).toLowerCase()} van de bachelor Geneeskunde aan de ${course.university}. Oefententamens, oefenvragen, samenvatting en leerdoelen voor dit vak komen binnenkort op MijnMedivo.`,
      alternates: { canonical: `/vakken/${course.slug}` },
    };
  return {
    title: `${label}: oefententamens op basis van oude tentamenvragen`,
    description: `${label}, ${yearLabel(course.studyYear).toLowerCase()} Geneeskunde ${course.place}: complete oefententamens op basis van oude tentamenvragen, oefenvragen per onderwerp met uitleg, samenvatting, leerdoelen en flashcards.`,
    alternates: { canonical: `/vakken/${course.slug}` },
  };
}

export default async function CoursePage({ params }: Props) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const [overview, allTopics, withSummary, viewer, progress, myReview, preview, reviews, invitation] = await Promise.all([
    getCourseOverview(course.id),
    getTopicTree(course.id),
    getTopicsWithSummary(course.id),
    getViewer(),
    getCourseProgress(course.id),
    getMyReview(course.id),
    getCoursePreview(course.id),
    getPublishedReviews(course.id),
    getViewer().then((v) => (v ? getInvitation(v.user.id) : null)),
  ]);
  // Topics that only group exam questions have no summary to link to; leave them out (unless none has one yet).
  const topics = withSummary.size ? allTopics.filter((t) => withSummary.has(t.id)) : allTopics;
  const base = `/vakken/${course.slug}`;
  const image = courseImage(course);
  const locked = !overview.hasAccess;
  const price = coursePrice(course.slug);
  const cards = courseCards(overview);
  // For sale, but the content is still being finished: the parts are shown, not yet opened (admins can open them).
  const soon = contentSoon.includes(course.slug) && viewer?.role !== "admin";
  const seo = getCourseSeo(course.slug);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: courseLabel(course.title, course.slug),
      description: seo.about?.[0] ?? `Oefententamens, oefenvragen, samenvatting en leerdoelen voor ${course.title}, bachelor Geneeskunde ${course.place}.`,
      url: `${siteUrl}${base}`,
      inLanguage: "nl",
      educationalLevel: "Bachelor Geneeskunde",
      provider: { "@type": "Organization", name: "MijnMedivo", sameAs: siteUrl },
      offers: { "@type": "Offer", category: "Paid", priceCurrency: "EUR", price: (price.cents / 100).toFixed(2), url: `${siteUrl}${base}` },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT20H" },
    },
    ...(seo.faq?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: seo.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]
      : []),
  ];

  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {viewer ? <VisitBeacon courseId={course.id} /> : null}
      <Breadcrumbs back items={[{ href: course.overviewPath, label: "Vakken" }, { label: course.title }]} />

      {/* Course hero: the course photograph on the right, the title on solid navy on the left. */}
      <section className="relative mt-5 overflow-hidden rounded-2xl bg-navy text-white">
        <div className="absolute inset-y-0 right-0 w-full sm:w-[62%]">
          <Image src={image.src} alt="" fill priority sizes="(min-width: 640px) 62vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/65 sm:via-navy/85 sm:to-navy/30 lg:via-navy/55 lg:to-navy/0" aria-hidden="true" />
        </div>
        {invitation ? (
          <InviteButton className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6" url={invitation.url} balance={invitation.balance ? euro(invitation.balance / 100) : null} invited={invitation.invited} />
        ) : null}
        <div className={cn("relative max-w-2xl px-6 py-10 sm:px-10 sm:py-12", invitation && "max-sm:pt-20")}>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/75">
            {yearLabel(course.studyYear)}
            {seo.code ? ` · ${seo.code}` : ""}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] sm:text-[2.75rem] sm:leading-[1.1]">{course.title}</h1>
          <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem] font-medium text-white/90">
            <li className="inline-flex items-center gap-2"><GraduationCap className="size-[1.1rem]" aria-hidden="true" />{loadLabel(course)}</li>
            <li className="inline-flex items-center gap-2"><Landmark className="size-[1.1rem]" aria-hidden="true" />{course.university}</li>
            <li className="inline-flex items-center gap-2"><FileText className="size-[1.1rem]" aria-hidden="true" />{yearLabel(course.studyYear)}</li>
          </ul>
          <p className="mt-5 max-w-xl leading-relaxed text-white/90">
            {course.description ??
              `Oefententamens op basis van oude tentamenvragen, oefenvragen met uitleg, de samenvatting en leerdoelen voor ${courseLabel(course.title, course.slug)}, ${yearLabel(course.studyYear).toLowerCase()} van de ${course.program.charAt(0).toLowerCase()}${course.program.slice(1)} aan de ${course.university}.`}
          </p>
          {locked && !isForSale(overview, course.slug) ? (
            <p className="mt-6 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">Binnenkort te koop</p>
          ) : locked ? (
            <div className="mt-6 flex flex-col gap-3">
              <div className="flex flex-wrap gap-3">
                <Link
                  href={buyHref(course.slug, Boolean(viewer))}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-white/90"
                >
                  Koop dit vak
                </Link>
                {preview ? (
                  <Link
                    href={`${base}/gratis-kijkje`}
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Neem een gratis kijkje
                  </Link>
                ) : null}
              </div>
              <p className="text-sm text-white/80">
                {price.original ? (
                  <>
                    <span className="mr-1.5 rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-white">Lanceerkorting {price.percent}%{price.untilLabel ? ` t/m ${price.untilLabel}` : ""}</span>
                    <span className="line-through opacity-70">{price.original}</span> <span className="font-semibold text-white">{price.price}</span>
                  </>
                ) : (
                  <span className="font-semibold text-white">{price.price}</span>
                )}{" "}
                · {pricing.singleCourseTerms}
              </p>
            </div>
          ) : null}
          {course.hidden ? (
            <p className="mt-5 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">Nog niet openbaar</p>
          ) : null}
          {soon ? (
            <p className="mt-4 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">Inhoud binnenkort beschikbaar</p>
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
        {cards.map((s) => {
          const inner = (
            <>
            <div className="relative shrink-0 overflow-hidden bg-sky max-sm:w-28 sm:aspect-[16/7]">
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              {locked && !soon ? (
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
                {soon ? "Binnenkort beschikbaar" : s.n > 0 ? s.countLabel(s.n) : "Wordt voorbereid"}
                {soon ? null : (
                  <span className="grid size-8 place-items-center rounded-full bg-sky text-navy transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none">
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </span>
                )}
              </p>
            </div>
            </>
          );
          return soon ? (
            <div key={s.key} className="group flex overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow-card)] max-sm:flex-row sm:flex-col">
              {inner}
            </div>
          ) : (
            <Link
              key={s.key}
              href={`${base}/${s.key}`}
              className="group flex overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow-card)] transition-shadow max-sm:flex-row sm:flex-col hover:shadow-[var(--shadow-lift)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue"
            >
              {inner}
            </Link>
          );
        })}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-6">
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
          {myReview ? <CourseReview courseId={course.id} courseSlug={course.slug} courseTitle={course.title} review={myReview.review} /> : null}
        </div>

        {/* min-w-0 + one minmax(0,1fr) column: the cards may never grow wider than the screen. */}
        <div className="grid min-w-0 grid-cols-1 gap-6">
          <StudyProgress progress={progress} courseTitle={course.title} courseSlug={course.slug} base={base} />
        </div>
      </div>

      {reviews.length ? (
        <section aria-labelledby="reviews-titel" className="mt-6 rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
          <h2 id="reviews-titel" className="text-lg font-semibold text-navy">Wat studenten zeggen over {course.title}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-lg border border-line bg-canvas p-4">
                <p>
                  <span className="flex gap-0.5 text-[#f5b301]" role="img" aria-label={`${Math.round(r.rating / 2)} van de 5 sterren`}>
                    {Array.from({ length: 5 }).map((_, k) => <Star key={k} className={cn("size-3.5", k < Math.round(r.rating / 2) ? "fill-current" : "text-line")} />)}
                  </span>
                </p>
                <p className="mt-2 text-[0.95rem] italic leading-relaxed text-navy/90">“{r.body}”</p>
                <p className="mt-2 text-xs font-medium text-muted-ink">{r.displayName ?? "Student Geneeskunde"}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {locked ? <CourseAbout title={course.title} seo={seo} /> : null}
    </main>
  );
}
