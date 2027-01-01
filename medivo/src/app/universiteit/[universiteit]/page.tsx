import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UniversityHome } from "@/components/university-home";
import { getEnvironment } from "@/lib/universities";

type Props = { params: Promise<{ universiteit: string }> };

/** Only when there are several universities to choose from, and only one this visitor may see. */
async function find(params: Props["params"]) {
  const [{ universiteit }, { all, choice }] = await Promise.all([params, getEnvironment()]);
  return choice ? all.find((u) => u.key === universiteit) : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await find(params);
  if (!u) return { robots: { index: false } };
  return {
    title: `Geneeskunde ${u.place}: samenvattingen en oefententamens`,
    description: `Samenvattingen, leerdoelen, oefententamens en oefenvragen voor de bachelor Geneeskunde aan de ${u.name}.`,
    alternates: { canonical: `/universiteit/${u.key}` },
  };
}

export default async function UniversityPage({ params }: Props) {
  const u = await find(params);
  if (!u) notFound();
  return <UniversityHome university={u} />;
}
