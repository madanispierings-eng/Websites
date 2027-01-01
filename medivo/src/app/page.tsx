import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, MessageCircleQuestion } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { FaqList } from "@/components/faq-list";
import { HeroReviews } from "@/components/hero-reviews";
import { Reveal } from "@/components/reveal";
import { SelectionTeaser } from "@/components/selectie/home-teaser";
import { UniversityChoice } from "@/components/university-choice";
import { Button } from "@/components/ui/button";
import { getCourses } from "@/lib/data/catalog";
import { getPublishedReviews } from "@/lib/data/reviews";
import { faq } from "@/lib/faq";
import { siteUrl } from "@/lib/env";
import { container, selectionOpen, selectionPath, site } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { getEnvironment, localize } from "@/lib/universities";
import { cn } from "@/lib/utils";

const highlights = [
  "Complete oefententamens, gebaseerd op oude tentamenvragen",
  "Samenvattingen, flashcards en oefenvragen met uitleg",
  "Leerdoelen per vak uitgewerkt, met uitlegvideo's erbij",
  "Je voortgang per onderwerp, zodat je je zwakke punten ziet",
];

// Tells search engines the site's name, so a search for "MijnMedivo" shows this site with its own name.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "MijnMedivo",
      alternateName: ["Medivo", "Mijn Medivo", "mijnmedivo.nl"],
      inLanguage: "nl-NL",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "MijnMedivo",
      alternateName: ["Medivo", "Mijn Medivo"],
      url: siteUrl,
      logo: `${siteUrl}/mijnmedivo-mark.png`,
      description: site.description,
      sameAs: site.socials.map((s) => s.href),
    },
  ],
};

export default async function HomePage() {
  const [allCourses, published, viewer, { all, current }] = await Promise.all([getCourses(), getPublishedReviews(), getViewer(), getEnvironment()]);
  const inLeiden = current?.key === "leiden";
  const photo = inLeiden ? { src: "/images/leiden-universiteit.webp", alt: "Historisch universiteitsgebouw van baksteen aan het water in Leiden" } : current?.image;
  const courses = allCourses.filter((c) => c.university === current?.name);
  const approved = published.map((r) => ({ text: r.body, who: `${r.displayName ?? "Student Geneeskunde"} · ${r.courseTitle}`, stars: Math.round(r.rating / 2) }));
  const showSelection = selectionOpen || viewer?.role === "admin";
  const years = [1, 2, 3].map((y) => ({ year: y, courses: courses.filter((c) => c.studyYear === y) }));

  const jsonLd = <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />;

  if (!current)
    return (
      <main id="inhoud" className="flex-1">
        {jsonLd}
        <UniversityChoice universities={all} courses={allCourses} selection={showSelection} />
      </main>
    );

  return (
    <main id="inhoud">
      {jsonLd}
      {/* Hero */}
      <section className="relative flex flex-col overflow-hidden bg-gradient-to-b from-[#eef4fb] to-canvas lg:block">
        {photo ? <div className="relative order-1 aspect-[16/11] w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[54%]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(min-width: 1024px) 54vw, 100vw"
            className="object-cover object-[60%_50%] [mask-image:linear-gradient(to_bottom,black_55%,transparent)] lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
          />
          {/* Only over the quiet sky of the Leiden photograph; over a building it cannot be read. */}
          {inLeiden ? (
            <p
              aria-hidden="true"
              className="absolute right-4 top-4 rotate-[-8deg] text-right font-hand text-[1.3rem] leading-[1.05] text-navy sm:right-6 sm:top-6 sm:text-[1.7rem] lg:right-12 lg:top-10"
            >
              Samen
              <br />
              naar succes
              <br />
              in Leiden!
            </p>
          ) : null}
        </div> : null}
        <div className={cn(container, "relative order-2 grid gap-10 pb-8 lg:mt-0 lg:grid-cols-2 lg:gap-0 lg:pb-28 lg:pt-16", photo ? "-mt-10 pt-0 sm:-mt-14" : "pt-10")}>
          <div className="relative z-10 max-w-xl lg:py-10">
            <Reveal>
              <h1 className="text-[2.4rem] font-bold leading-[1.06] tracking-[-0.03em] text-navy sm:text-5xl lg:text-[3.3rem] xl:text-[3.6rem]">
                De complete studieplek voor <span className="text-blue">{inLeiden ? "Leiden Geneeskunde" : `Geneeskunde ${current.place}`}</span>
              </h1>
            </Reveal>
            <Reveal delay={0.06}>
              <p className="mt-5 text-lg leading-relaxed text-muted-ink">
                Samenvattingen, leerdoelen, oefententamens en oefenvragen voor alle vakken van de bachelor Geneeskunde aan de{" "}
                {current.name}.
              </p>
              <ul className="mt-6 space-y-2.5">
                {highlights.map((h) => (
                  <li key={h} className="flex items-center gap-3 text-[0.95rem] text-navy/85">
                    <Check className="size-[1.1rem] shrink-0 text-success" strokeWidth={2.5} aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 px-6 text-[0.95rem] font-semibold">
                  <Link href={current.path}>
                    Bekijk alle vakken <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                {showSelection && inLeiden ? (
                  <Button asChild size="lg" variant="outline" className="h-12 border-navy/25 bg-white px-6 text-[0.95rem] font-semibold text-navy">
                    <Link href={selectionPath}>Oefen voor de selectie</Link>
                  </Button>
                ) : null}
              </div>
              {/* The reviews are about the Leiden courses. */}
              {inLeiden ? <HeroReviews approved={approved} /> : null}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Free preparation for the selection */}
      {showSelection && inLeiden ? <SelectionTeaser /> : null}

      {/* Courses by year */}
      <section className={cn(container, "py-16 lg:py-24")} aria-labelledby="vakken-titel">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="vakken-titel" className="text-3xl font-bold tracking-[-0.02em] text-navy sm:text-4xl">
              Alle vakken van de bachelor
            </h2>
            <p className="mt-3 text-muted-ink">Alle vakken van jaar 1 tot en met jaar 3, per studiejaar geordend.</p>
          </div>
          <Link href={current.path} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue hover:underline">
            Naar het vakkenoverzicht <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {years.map(({ year, courses }) => (
          <div key={year} className="mt-10">
            <h3 className="text-xl font-semibold text-navy">Jaar {year}</h3>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <CourseCard key={c.id} course={c} showYear={false} titleAs="h4" />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-white" aria-labelledby="faq-titel">
        <div className={cn(container, "grid gap-10 py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:py-24")}>
          <div>
            <h2 id="faq-titel" className="text-3xl font-bold tracking-[-0.02em] text-navy sm:text-4xl">Veelgestelde vragen</h2>
            <p className="mt-3 text-muted-ink">Staat je vraag er niet bij?</p>
            <Link href="/veelgestelde-vragen" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue hover:underline">
              Alle vragen bekijken <MessageCircleQuestion className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <FaqList items={faq.flatMap((g) => g.items).slice(0, 5).map((f) => ({ q: localize(f.q, current), a: localize(f.a, current) }))} />
        </div>
      </section>
    </main>
  );
}
