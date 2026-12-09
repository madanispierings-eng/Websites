import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type MicrobeImage = {
  /** URL that serves the stored image (through /inhoud, which checks access). */
  src: string;
  kind: "microscopy" | "clinical" | "culture" | "schematic";
  caption: string;
  source: string;
  /** Suitable to recognise the organism by (used in the image recognition mode). */
  quiz: boolean;
  /** For a combined row (e.g. two Plasmodium species): the species this image shows, plus other accepted spellings. */
  answer: string | null;
  answerAliases: string[];
};

/** One microorganism the student must know, with the five columns of the self-study table. */
export type Microbe = {
  id: string;
  slug: string;
  category: string;
  name: string;
  aliases: string[];
  characteristics: string;
  clinical: string;
  pathogenesis: string;
  hostDefense: string;
  diagnostics: string;
  treatment: string;
  explanation: string;
  /** 2-3 sentences shown after each answer in the image recognition mode. */
  quizSummary: string;
  images: MicrobeImage[];
  /** False for an organism that only appears in the image recognition mode. */
  inTable: boolean;
};

export type MicrobeGroup = { category: string; microbes: Microbe[] };

type RawImage = { path?: string; kind?: string; caption?: string; source?: string; quiz?: boolean; answer?: string; answer_aliases?: string[] };

/**
 * Published microorganisms of a course that the viewer may read (RLS filters premium content
 * without an entitlement, so this returns [] for a locked viewer).
 */
export const getMicroorganisms = cache(async (courseId: string): Promise<Microbe[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("microorganisms")
    .select("id, slug, category, name, aliases, characteristics, clinical, pathogenesis, host_defense, diagnostics, treatment, explanation, quiz_summary, images, in_table")
    .eq("course_id", courseId)
    .eq("status", "published")
    .order("category_sort", { ascending: true })
    .order("sort_order", { ascending: true });
  return (data ?? []).map((r) => ({
    id: r.id as string,
    slug: r.slug as string,
    category: r.category as string,
    name: r.name as string,
    aliases: (r.aliases as string[] | null) ?? [],
    characteristics: (r.characteristics as string) ?? "",
    clinical: r.clinical as string,
    pathogenesis: r.pathogenesis as string,
    hostDefense: r.host_defense as string,
    diagnostics: r.diagnostics as string,
    treatment: r.treatment as string,
    explanation: (r.explanation as string) ?? "",
    quizSummary: (r.quiz_summary as string) ?? "",
    images: ((r.images as RawImage[] | null) ?? [])
      .filter((i) => typeof i.path === "string" && i.path)
      .map((i) => ({
        src: `/inhoud/${i.path}`,
        kind: (["microscopy", "clinical", "culture", "schematic"].includes(i.kind ?? "") ? i.kind : "microscopy") as MicrobeImage["kind"],
        caption: i.caption ?? "",
        source: i.source ?? "",
        quiz: Boolean(i.quiz),
        answer: i.answer ?? null,
        answerAliases: i.answer_aliases ?? [],
      })),
    inTable: r.in_table !== false,
  }));
});

/** Groups the flat list by category, keeping the given order. */
export function groupMicrobes(list: Microbe[]): MicrobeGroup[] {
  const groups: MicrobeGroup[] = [];
  for (const m of list) {
    const last = groups[groups.length - 1];
    if (last && last.category === m.category) last.microbes.push(m);
    else groups.push({ category: m.category, microbes: [m] });
  }
  return groups;
}
