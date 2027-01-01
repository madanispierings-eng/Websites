import type { Metadata } from "next";
import { leiden } from "@/lib/universities";
import { CourseOverviewPage } from "./course-overview-page";

export const metadata: Metadata = {
  title: "Alle vakken Geneeskunde Leiden: oefententamens en samenvattingen",
  description: "Kies je vak van de bachelor Geneeskunde in Leiden, per studiejaar. Met oefententamens op basis van oude tentamenvragen, samenvattingen, leerdoelen en flashcards.",
  alternates: { canonical: "/vakken" },
};

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ jaar?: string }> }) {
  return <CourseOverviewPage university={leiden} jaar={(await searchParams).jaar} />;
}
