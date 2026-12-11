import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Microscope } from "lucide-react";
import { AccessNotice } from "@/components/course/access-notice";
import { CourseSubheader } from "@/components/course/course-subheader";
import { EmptyState } from "@/components/empty-state";
import { MicrobeStudio } from "@/components/microbes/microbe-studio";
import { getCourse } from "@/lib/data/catalog";
import { getCourseOverview } from "@/lib/data/learning";
import { getMicroorganisms } from "@/lib/data/microorganisms";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { ContentWatermark } from "@/components/content-watermark";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug);
  return course ? { title: `Essential Microorganisms ${course.title}`, robots: { index: false, follow: true } } : {};
}

export default async function MicroorganismenPage({ params }: Props) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const [overview, viewer, microbes] = await Promise.all([
    getCourseOverview(course.id),
    getViewer(),
    getMicroorganisms(course.id),
  ]);

  return (
    <main id="inhoud" className="flex-1">
      <CourseSubheader
        course={course}
        active="micro-organismen"
        title="Essential Microorganisms"
        intro="Alle micro-organismen die je voor dit vak moet kennen, met per organisme het klinisch beeld, de pathogenese, de afweerstoornis, de diagnostiek en de behandeling. Oefen met flashcards, lees de uitleg of train je beeldherkenning."
      />
      <div className={cn(container, "relative py-8 lg:py-10")}>
        <ContentWatermark viewer={viewer} />
        {overview.microbes === 0 ? (
          <EmptyState icon={Microscope} title="Nog geen micro-organismen voor dit vak">
            De lijst met micro-organismen wordt voorbereid.
          </EmptyState>
        ) : !viewer ? (
          <AccessNotice course={course} signedIn={false} next={`/vakken/${course.slug}/micro-organismen`} />
        ) : !microbes.length ? (
          <AccessNotice course={course} signedIn next={`/vakken/${course.slug}/micro-organismen`} />
        ) : (
          <MicrobeStudio microbes={microbes} />
        )}
      </div>
    </main>
  );
}
