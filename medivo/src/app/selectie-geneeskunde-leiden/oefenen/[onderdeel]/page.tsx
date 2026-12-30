import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PartGuide } from "@/components/selectie/part-guide";
import { PartPractice } from "@/components/selectie/part-practice";
import { getPart, parts } from "@/lib/selectie";
import { amsterdamToday } from "@/lib/selectie/dates";
import { getRounds } from "@/lib/selectie/server";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ onderdeel: string }> };
const base = "/selectie-geneeskunde-leiden";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const part = getPart((await params).onderdeel);
  if (!part) return {};
  return {
    title: `${part.title} oefenen voor de selectie Geneeskunde Leiden`,
    description: `${part.task} Oefen gratis in tien levels, met uitleg bij elk antwoord en een vaste aanpak.`,
    alternates: { canonical: `${base}/oefenen/${part.id}` },
  };
}

export default async function PartPage({ params }: Props) {
  const part = getPart((await params).onderdeel);
  if (!part) notFound();
  const [viewer, rounds] = await Promise.all([getViewer(), getRounds(part.id)]);
  const i = parts.indexOf(part), next = parts[(i + 1) % parts.length];
  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <Breadcrumbs items={[{ href: base, label: "Selectie Geneeskunde Leiden" }, { label: part.title }]} back />
      <h1 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">{part.title}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-ink">{part.task}</p>
      <div className="mt-8"><PartPractice partId={part.id} signedIn={Boolean(viewer)} rounds={rounds} today={amsterdamToday()} next={`${base}/oefenen/${part.id}`} /></div>
      <div className="mt-12"><PartGuide part={part} /></div>
      <p className="mt-12 border-t border-line pt-6 text-navy">Volgend onderdeel: <Link href={`${base}/oefenen/${next.id}`} className="font-semibold text-blue hover:underline">{next.title}</Link></p>
    </main>
  );
}
