import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bone, BookOpenText, Layers, ListChecks, Pill, Stethoscope, Target } from "lucide-react";
import { AnatomyStudio } from "@/components/anatomy/anatomy-studio";
import { ContentBlocks } from "@/components/content-blocks";
import { CourseSubheader } from "@/components/course/course-subheader";
import { DisorderStudio } from "@/components/disorders/disorder-studio";
import { MedicationStudio } from "@/components/medications/medication-studio";
import { isForSale } from "@/components/course/course-sections";
import { FlashcardStudio } from "@/components/flashcards/flashcard-studio";
import { ObjectiveExplanation } from "@/components/objectives/objective-explanation";
import { PracticeWorkspace } from "@/components/practice/practice-workspace";
import { getAnatomy, getAnatomyProgress } from "@/lib/data/anatomy";
import { getCourse, getLearningObjectives, getTopicTree } from "@/lib/data/catalog";
import { getCoreMedications, groupMedications } from "@/lib/data/core-medications";
import { getDisorderScheme, getDisorderThemes } from "@/lib/data/disorders";
import { getCourseOverview, getCoursePreview, getFreeQuestionCount, getObjectiveExplanations, getTopicStats } from "@/lib/data/learning";
import { getFlashcardDeck } from "@/lib/flashcards/server";
import { courseLabel, getCourseSeo } from "@/lib/course-seo";
import { buyHref, container, coursePrice, pricing } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { reviewFlashcard } from "../(onderdelen)/flashcards/actions";
import { finishSession, resumeSession, revealAnswer, selfGrade, startSession, submitAnswer, toggleBookmark } from "../(onderdelen)/oefenen/actions";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  if (!course) return {};
  const preview = await getCoursePreview(course.id);
  const label = courseLabel(course.title, course.slug);
  return {
    title: preview ? `Gratis: ${preview.title} · ${getCourseSeo(course.slug).code ?? course.title}` : `Gratis kijkje ${label}`,
    description: `Gratis een compleet college van ${label} (Geneeskunde ${course.place})${preview ? `, ${preview.title}` : ""}: de samenvatting met figuren, een uitgewerkt leerdoel met video, oefenvragen en flashcards.`,
    alternates: { canonical: `/vakken/${course.slug}/gratis-kijkje` },
  };
}

const listJoin = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} en ${xs[xs.length - 1]}`);

const card = "rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8";

function SectionTitle({ id, icon: Icon, kicker, title, children }: { id: string; icon: typeof Target; kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-ink">
        <Icon className="size-4" aria-hidden="true" />
        {kicker}
      </p>
      <h2 id={id} className="mt-1.5 text-2xl font-bold tracking-[-0.01em] text-navy sm:text-[1.75rem]">{title}</h2>
      {children ? <p className="mt-2 max-w-3xl leading-relaxed text-muted-ink">{children}</p> : null}
    </div>
  );
}

export default async function PreviewPage({ params }: Props) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const [preview, overview, viewer, topics] = await Promise.all([
    getCoursePreview(course.id),
    getCourseOverview(course.id),
    getViewer(),
    getTopicTree(course.id),
  ]);
  if (!preview) notFound();

  const base = `/vakken/${course.slug}`;
  const here = `${base}/gratis-kijkje`;
  const parent = topics.find((t) => t.id === preview.topicId || t.children.some((c) => c.id === preview.topicId));
  const lecture = parent?.children.find((c) => c.id === preview.topicId) ?? parent;
  const themeNumber = parent ? topics.indexOf(parent) + 1 : 1;

  const [objectives, explanations, questionCount, stats, deck, allMeds, allThemes, scheme, anatomy, anatomyProgress] = await Promise.all([
    preview.objectiveId ? getLearningObjectives(course.id) : Promise.resolve([]),
    preview.objectiveId ? getObjectiveExplanations(course.id) : Promise.resolve(new Map()),
    getFreeQuestionCount(preview.topicId),
    viewer ? getTopicStats(course.id) : Promise.resolve({}),
    viewer ? getFlashcardDeck(course.id) : Promise.resolve(null),
    preview.medicationIds.length ? getCoreMedications(course.id) : Promise.resolve([]),
    preview.disorderIds.length ? getDisorderThemes(course.id) : Promise.resolve([]),
    preview.disorderIds.length ? getDisorderScheme(course.id) : Promise.resolve(null),
    preview.anatomyImageId ? getAnatomy(course.id) : Promise.resolve(null),
    preview.anatomyImageId && viewer ? getAnatomyProgress() : Promise.resolve({}),
  ]);
  const objective = objectives.find((o) => o.id === preview.objectiveId) ?? null;
  const explanation = objective ? explanations.get(objective.id) : undefined;
  const cards = (deck?.cards ?? []).filter((c) => c.topicId === preview.topicId);

  // The other modes show only the rows the preview points at, also to students who bought the course.
  const meds = allMeds.filter((m) => preview.medicationIds.includes(m.id));
  const medGroups = groupMedications(meds);
  const disorderThemes = allThemes
    .map((t) => ({ ...t, disorders: t.disorders.filter((d) => preview.disorderIds.includes(d.id)) }))
    .filter((t) => t.disorders.length);
  const nDisorders = new Set(disorderThemes.flatMap((t) => t.disorders.map((d) => d.id))).size;
  const nCases = [...new Map(disorderThemes.flatMap((t) => t.disorders).map((d) => [d.id, d])).values()].reduce((n, d) => n + d.cases.length, 0);
  const plate = anatomy?.images.find((i) => i.id === preview.anatomyImageId) ?? null;
  const plateUnit = plate ? anatomy?.units.find((u) => u.id === plate.unitId) : undefined;
  const plateIds = new Set((plate?.markers ?? []).flatMap((m) => (m.structureId ? [m.structureId] : [])));
  const plateStructures = (anatomy?.structures ?? []).filter((x) => plateIds.has(x.id));
  const kijkjeUnit = plate
    ? {
        id: "kijkje",
        slug: "kijkje",
        title: plate.title,
        subtitle: null,
        mustKnow: null,
        items: plateStructures.map((x) => ({ structureId: x.id, category: plateUnit?.items.find((i) => i.structureId === x.id)?.category ?? "Structuren" })),
      }
    : null;

  const price = coursePrice(course.slug);
  const forSale = !overview.hasAccess && isForSale(overview, course.slug);
  const signup = `/registreren?volgende=${encodeURIComponent(here)}`;
  const login = `/inloggen?volgende=${encodeURIComponent(here)}`;

  const buyBox = (
    <div className="flex flex-col gap-4 rounded-xl bg-navy p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <p className="font-semibold">{overview.hasAccess ? `Je hebt ${course.title} al gekocht.` : `Dit is één college. ${course.title} heeft ze allemaal.`}</p>
        <p className="mt-1 text-sm text-white/80">
          {overview.hasAccess
            ? "Alles staat voor je klaar op de vakpagina."
            : "De volledige samenvatting, alle leerdoelen, oefenvragen per onderwerp, oefententamens en flashcards."}
        </p>
      </div>
      {overview.hasAccess ? (
        <Link href={base} className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy hover:bg-white/90">
          Naar {course.title}
        </Link>
      ) : forSale ? (
        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
          <Link href={buyHref(course.slug, Boolean(viewer))} className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy hover:bg-white/90">
            Koop {course.title}
          </Link>
          <p className="text-xs text-white/80">
            {price.original ? <span className="mr-1 line-through opacity-70">{price.original}</span> : null}
            <span className="font-semibold text-white">{price.price}</span> · {pricing.singleCourseTerms}
          </p>
        </div>
      ) : null}
    </div>
  );

  const accountNeeded = (what: string) => (
    <div key={what} className="rounded-lg border border-dashed border-[#c3d3e6] bg-canvas px-5 py-6 text-center">
      <p className="font-semibold text-navy">Maak een gratis account om {what}</p>
      <p className="mt-1 text-sm text-muted-ink">Je betaalt niets. Zo bewaren we je antwoorden en voortgang.</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <Link href={signup} className="inline-flex items-center rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy/90">
          Gratis account maken
        </Link>
        <Link href={login} className="text-sm font-semibold text-blue hover:underline">Ik heb al een account</Link>
      </div>
    </div>
  );

  const extras = [meds.length ? "de kernmedicatielijst" : "", nDisorders ? "de ziektebeelden" : "", plate ? "de anatomie" : ""].filter(Boolean);
  const practiceGate = (what: string) => (viewer ? undefined : accountNeeded(what));

  const nav = [
    { href: "#samenvatting", label: "Samenvatting" },
    ...(objective ? [{ href: "#leerdoel", label: "Leerdoel" }] : []),
    ...(questionCount ? [{ href: "#oefenvragen", label: "Oefenvragen" }] : []),
    { href: "#flashcards", label: "Flashcards" },
    ...(meds.length ? [{ href: "#kernmedicatie", label: "Kernmedicatie" }] : []),
    ...(nDisorders ? [{ href: "#ziektebeelden", label: nCases ? "Ziektebeelden en casussen" : "Ziektebeelden" }] : []),
    ...(plate && kijkjeUnit ? [{ href: "#anatomie", label: "Anatomie" }] : []),
  ];

  return (
    <main id="inhoud" className="flex-1">
      <CourseSubheader
        course={course}
        active="gratis-kijkje"
        title="Gratis kijkje"
        heading={`Gratis kijkje ${courseLabel(course.title, course.slug)}`}
        intro={`Probeer ${course.title} gratis uit met één compleet college: ${preview.title}. Lees de samenvatting met controlevragen, bekijk een uitgewerkt leerdoel en maak de oefenvragen en flashcards.${extras.length ? ` Daarnaast een klein deel van ${listJoin(extras)}.` : ""}`}
      />
      <div className={cn(container, "space-y-6 py-8 lg:py-10")}>
        {buyBox}

        <nav aria-label="Op deze pagina" className="flex flex-wrap gap-2">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium text-navy hover:bg-canvas">
              {n.label}
            </a>
          ))}
        </nav>

        <section aria-labelledby="samenvatting" className={cn(card, "scroll-mt-24")}>
          <SectionTitle id="samenvatting" icon={BookOpenText} kicker="Volledige samenvatting" title={preview.title}>
            Zo is elk college uitgewerkt: de stof stap voor stap, met figuren, tabellen, controlevragen en de kern van het college.
          </SectionTitle>
          <div className="mx-auto max-w-3xl">
            <ContentBlocks
              blocks={preview.blocks}
              imageUrls={preview.imageUrls}
              idPrefix="kijkje"
              className="[&_h3]:mt-6 [&_h3]:border-b [&_h3]:border-line [&_h3]:pb-2 [&_h3]:text-xl [&_h4]:mt-4"
            />
          </div>
        </section>

        {objective ? (
          <section aria-labelledby="leerdoel" className={cn(card, "scroll-mt-24")}>
            <SectionTitle id="leerdoel" icon={Target} kicker="Uitgewerkte leerdoelen" title="Elk leerdoel uitgewerkt">
              Bij elk leerdoel van het vak staat een uitwerking met uitlegvideo’s. Als je het beheerst, vink je het af.
            </SectionTitle>
            <div className="mx-auto max-w-3xl">
              <p className="rounded-lg bg-sky/60 px-4 py-3 font-medium leading-relaxed text-navy">{objective.body}</p>
              {explanation ? (
                <div className="mt-4 rounded-lg border border-line bg-canvas/60 px-3.5 py-4 sm:px-5 sm:py-5">
                  <ObjectiveExplanation id={objective.id} explanation={explanation} />
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {questionCount ? (
          <section aria-labelledby="oefenvragen" className={cn(card, "scroll-mt-24")}>
            <SectionTitle id="oefenvragen" icon={ListChecks} kicker="Oefenen per onderwerp" title={`${questionCount} oefenvragen over ${preview.title}`}>
              Tentamenvragen over dit college. Fout? Dan lees je eerst de theorie en krijg je een tweede kans.
            </SectionTitle>
            {viewer && parent && lecture ? (
              <PracticeWorkspace
                courseTitle={course.title}
                topics={[{ ...parent, children: lecture.id === parent.id ? [] : [lecture] }]}
                counts={{ [preview.topicId]: questionCount }}
                stats={stats}
                initialMode="topic"
                initialTopicId={preview.topicId}
                api={{ startSession: startSession.bind(null, course.id), submitAnswer, revealAnswer, selfGrade, finishSession, toggleBookmark, resumeSession }}
              />
            ) : (
              accountNeeded("de oefenvragen te maken")
            )}
          </section>
        ) : null}

        <section aria-labelledby="flashcards" className={cn(card, "scroll-mt-24")}>
          <SectionTitle id="flashcards" icon={Layers} kicker="Flashcards" title="Stampwerk, slim herhaald">
            Bedenk je antwoord, draai de kaart om en geef aan of je het wist. Wat je nog niet weet, komt vaker terug.
          </SectionTitle>
          {!viewer ? (
            accountNeeded("de flashcards te oefenen")
          ) : cards.length && deck ? (
            <FlashcardStudio
              topics={[{ id: preview.topicId, title: preview.title, number: themeNumber }]}
              cards={cards}
              initialProgress={deck.progress}
              initialTopicId={preview.topicId}
              review={reviewFlashcard}
            />
          ) : (
            <p className="text-muted-ink">De flashcards van dit college worden nog aangevuld.</p>
          )}
        </section>

        {meds.length ? (
          <section aria-labelledby="kernmedicatie" className={cn(card, "scroll-mt-24")}>
            <SectionTitle id="kernmedicatie" icon={Pill} kicker="Kernmedicatielijst" title={`${meds.length} middelen uit de kernmedicatielijst`}>
              Per middel het werkingsmechanisme, de indicaties en de bijwerkingen. Lees de uitleg of leer ze met flashcards.
            </SectionTitle>
            <MedicationStudio groups={medGroups} total={meds.length} practiceGate={practiceGate("de kernmedicatie met flashcards te oefenen")} />
          </section>
        ) : null}

        {nDisorders ? (
          <section aria-labelledby="ziektebeelden" className={cn(card, "scroll-mt-24")}>
            <SectionTitle id="ziektebeelden" icon={Stethoscope} kicker="Ziektebeelden" title={nCases ? `${nDisorders} ziektebeelden met ${nCases} casussen` : `${nDisorders} ziektebeelden`}>
              Elk ziektebeeld op het niveau dat je moet kennen. Oefen ze met flashcards en met casussen zoals op het tentamen.
            </SectionTitle>
            <DisorderStudio themes={disorderThemes} scheme={scheme} storageKey={`${course.slug}-kijkje`} practiceGate={practiceGate("de casussen en flashcards te oefenen")} />
          </section>
        ) : null}

        {plate && kijkjeUnit ? (
          <section aria-labelledby="anatomie" className={cn(card, "scroll-mt-24")}>
            <SectionTitle id="anatomie" icon={Bone} kicker="Anatomie" title="Oefen structuren op een anatomische plaat">
              Per practicum oefen je precies de structuren die je moet kennen. Wat je fout hebt of nog niet zeker weet, komt vaker terug.
            </SectionTitle>
            {viewer ? (
              <AnatomyStudio units={[kijkjeUnit]} structures={plateStructures} images={[{ ...plate, unitId: kijkjeUnit.id }]} initialProgress={anatomyProgress} initialUnit={kijkjeUnit.slug} />
            ) : (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center">
                <figure className="overflow-hidden rounded-lg border border-line bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={plate.url} alt={plate.title} width={plate.width} height={plate.height} className="h-auto w-full" loading="lazy" />
                  <figcaption className="border-t border-line px-4 py-2.5 text-sm text-muted-ink">
                    <span className="font-semibold text-navy">{plate.title}.</span> {plateStructures.length} structuren om te oefenen.
                  </figcaption>
                </figure>
                {accountNeeded("de structuren op deze plaat te oefenen")}
              </div>
            )}
          </section>
        ) : null}

        {buyBox}
      </div>
    </main>
  );
}
