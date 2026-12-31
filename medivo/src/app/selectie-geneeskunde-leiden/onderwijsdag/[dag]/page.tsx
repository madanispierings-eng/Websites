import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EducationDayRunner } from "@/components/selectie/education-day";
import { NoteGuide } from "@/components/selectie/note-guide";
import { TipList } from "@/components/selectie/tip-list";
import { getDay } from "@/lib/selectie/dagen";
import { roundTwoTips } from "@/lib/selectie/gids";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ dag: string }> };
const base = "/selectie-geneeskunde-leiden";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const day = getDay((await params).dag);
  if (!day) return {};
  return {
    title: `Onderwijsdag oefenen: ${day.title.toLowerCase()} (selectie Geneeskunde Leiden, ronde 2)`,
    description: `Oefen de tweede ronde van de selectie in Leiden met drie korte colleges, een groepsopdracht en een eindtoets. ${day.intro}`,
    alternates: { canonical: `${base}/onderwijsdag/${day.id}` },
  };
}

export default async function DayPage({ params }: Props) {
  const day = getDay((await params).dag);
  if (!day) notFound();
  const viewer = await getViewer();
  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <Breadcrumbs items={[{ href: base, label: "Selectie Geneeskunde Leiden" }, { label: `Onderwijsdag: ${day.title.toLowerCase()}` }]} back />
      <h1 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">Onderwijsdag: {day.title.toLowerCase()}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-ink">{day.intro}</p>
      <div className="mt-8"><EducationDayRunner dayId={day.id} signedIn={Boolean(viewer)} next={`${base}/onderwijsdag/${day.id}`} /></div>
      <section id="aantekeningen" className="mt-14 scroll-mt-24" aria-labelledby="tips"><h2 id="tips" className="mb-6 text-2xl font-semibold text-navy">Zo leer je veel op één dag</h2><NoteGuide /><div className="mt-10"><TipList tips={roundTwoTips} /></div></section>
    </main>
  );
}
