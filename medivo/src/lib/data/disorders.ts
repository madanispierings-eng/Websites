import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type DisorderLevel = 1 | 2 | 3;
export type DisorderLevelInfo = { short: string; tag: string; what: string };

/**
 * How a course presents its ziektebeelden. Without a scheme they are grouped per theme (topic) with
 * the levels 1 and 2; with one, a course names its own levels (e.g. A, B, C) and can group them
 * into its own categories (e.g. vakgebieden), in the order given here.
 */
export type DisorderScheme = {
  levels: Partial<Record<DisorderLevel, DisorderLevelInfo>>;
  /** ["vakgebied", "vakgebieden"] */
  groupNoun?: [string, string];
  /** Category names in display order; disorders then group by their own `categories`. */
  categories?: string[];
};

/** One disease from a course's ziektebeeldenlijst, with the depth at which the student must know it. */
export type Disorder = {
  id: string;
  slug: string;
  name: string;
  /** 1 = volledig kennen, 2 = herkennen voor de differentiaaldiagnose, 3 = weet van het bestaan, null = niet in de niveaulijst. */
  level: DisorderLevel | null;
  summary: string;
  keyPoints: string[];
  /** Uitleg in de summary-markup (### kopjes, lijsten, **vet**). */
  explanation: string;
  /** Ids of the themes (topics) this disease belongs to, in theme order. */
  themeIds: string[];
  /** Exam questions in the style of the proeftentamen: one for niveau 2, two for niveau 1. */
  cases: ExamCase[];
};

export const CASE_TYPES = ["diagnose", "diagnostiek", "beleid", "pathofysiologie", "complicatie"] as const;
export type CaseType = (typeof CASE_TYPES)[number];

/** One exam question: a short vignette, the question, four options and the index of the right one. */
export type ExamCase = {
  type: CaseType;
  vignette: string;
  question: string;
  options: string[];
  answer: number;
  /** Uitleg in de summary-markup. */
  explanation: string;
};

export type DisorderTheme = {
  id: string;
  /** "Thema 1" */
  label: string;
  /** "Acute buikpijn" */
  title: string;
  disorders: Disorder[];
};

type Row = {
  id: string;
  slug: string;
  name: string;
  level: number | null;
  summary: string;
  key_points: string[] | null;
  explanation: string;
  sort_order: number;
  categories: string[] | null;
  cases: unknown;
  disorder_topics: { topic_id: string; sort_order: number; topics: { title: string; sort_order: number } | null }[];
};

/** Keeps only well-formed questions, so one bad row never breaks the practice screen. */
function parseCases(raw: unknown): ExamCase[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((c): ExamCase[] => {
    if (!c || typeof c !== "object") return [];
    const { type, vignette, question, options, answer, explanation } = c as Record<string, unknown>;
    if (
      typeof vignette !== "string" || typeof question !== "string" || typeof explanation !== "string" ||
      !Array.isArray(options) || options.length < 2 || !options.every((o) => typeof o === "string") ||
      typeof answer !== "number" || answer < 0 || answer >= options.length
    ) return [];
    const t = CASE_TYPES.includes(type as CaseType) ? (type as CaseType) : "diagnose";
    return [{ type: t, vignette, question, options: options as string[], answer, explanation }];
  });
}

function splitTitle(title: string): { label: string; title: string } {
  const m = title.match(/^(.+?)\s+[–-]\s+(.+)$/);
  return m ? { label: m[1], title: m[2] } : { label: title, title: "" };
}

/**
 * Published ziektebeelden for a course that the viewer may read, grouped per theme in the order of
 * the theme list (RLS hides premium content without an entitlement, so a locked viewer gets []).
 * A disease that belongs to several themes appears in each of them.
 */
const toDisorder = (r: Row, themeIds: string[]): Disorder => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  level: r.level === 1 || r.level === 2 || r.level === 3 ? r.level : null,
  summary: r.summary,
  keyPoints: r.key_points ?? [],
  explanation: r.explanation,
  themeIds,
  cases: parseCases(r.cases),
});

/** Groups by the course's own categories; ids are "cat-<n>" and the label is the category name. */
function groupByCategory(rows: Row[], categories: string[]): DisorderTheme[] {
  const ids = new Map(categories.map((c, i) => [c, `cat-${i + 1}`]));
  const groups = categories.map((c) => ({ id: ids.get(c)!, label: c, title: "", disorders: [] as Disorder[] }));
  for (const r of rows) {
    const mine = (r.categories ?? []).filter((c) => ids.has(c));
    const d = toDisorder(r, mine.map((c) => ids.get(c)!));
    for (const c of mine) groups[categories.indexOf(c)].disorders.push(d);
  }
  // Within a category the list reads alphabetically, as in a ziektebeeldenlijst.
  for (const g of groups) g.disorders.sort((a, b) => a.name.localeCompare(b.name, "nl"));
  return groups.filter((g) => g.disorders.length > 0);
}

/** The course's own presentation of its ziektebeelden, or null for the default (themes, levels 1–2). */
export const getDisorderScheme = cache(async (courseId: string): Promise<DisorderScheme | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("courses").select("disorder_scheme").eq("id", courseId).maybeSingle();
  const raw = (data as { disorder_scheme?: unknown } | null)?.disorder_scheme;
  if (!raw || typeof raw !== "object") return null;
  const s = raw as DisorderScheme;
  return s.levels && s.levels[1] ? s : null;
});

export const getDisorderThemes = cache(async (courseId: string): Promise<DisorderTheme[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("disorders")
    .select("id, slug, name, level, summary, key_points, explanation, sort_order, categories, cases, disorder_topics(topic_id, sort_order, topics(title, sort_order))")
    .eq("course_id", courseId)
    .eq("status", "published")
    .order("sort_order", { ascending: true });
  const rows = (data ?? []) as unknown as Row[];
  const scheme = await getDisorderScheme(courseId);
  if (scheme?.categories?.length) return groupByCategory(rows, scheme.categories);

  const themes = new Map<string, { sort: number; title: string; items: { order: number; d: Disorder }[] }>();
  for (const r of rows) {
    const links = [...r.disorder_topics].sort((a, b) => (a.topics?.sort_order ?? 0) - (b.topics?.sort_order ?? 0));
    const d = toDisorder(r, links.map((l) => l.topic_id));
    for (const l of links) {
      if (!l.topics) continue;
      const t = themes.get(l.topic_id) ?? { sort: l.topics.sort_order, title: l.topics.title, items: [] };
      t.items.push({ order: l.sort_order, d });
      themes.set(l.topic_id, t);
    }
  }
  return [...themes.entries()]
    .sort((a, b) => a[1].sort - b[1].sort)
    .map(([id, t]) => ({
      id,
      ...splitTitle(t.title),
      disorders: t.items.sort((a, b) => a.order - b.order).map((x) => x.d),
    }));
});
