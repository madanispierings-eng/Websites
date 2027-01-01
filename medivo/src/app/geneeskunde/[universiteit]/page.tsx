import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseOverviewPage } from "@/app/vakken/course-overview-page";
import { getUniversities } from "@/lib/universities";

type Props = { params: Promise<{ universiteit: string }>; searchParams: Promise<{ jaar?: string }> };

/** Only a university this visitor may see; Leiden has its overview at /vakken. */
async function find(params: Props["params"]) {
  const { universiteit } = await params;
  return (await getUniversities()).find((u) => u.path === `/geneeskunde/${universiteit}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await find(params);
  if (!u) return { robots: { index: false } };
  return {
    title: `Alle vakken Geneeskunde ${u.place}: oefententamens en samenvattingen`,
    description: `Kies je vak van de bachelor Geneeskunde aan de ${u.name}, per studiejaar. Met samenvattingen, leerdoelen, oefententamens en flashcards.`,
    alternates: { canonical: u.path },
  };
}

export default async function UniversityCoursesPage({ params, searchParams }: Props) {
  const u = await find(params);
  if (!u) notFound();
  return <CourseOverviewPage university={u} jaar={(await searchParams).jaar} />;
}
