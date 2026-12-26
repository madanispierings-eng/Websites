import "server-only";
import { cache } from "react";
import { z } from "zod";
import { blocksSchema, type ContentBlock } from "@/lib/content/blocks";
import { imageUrlsFor } from "@/lib/content/images";
import type { CourseProgress } from "@/lib/progress/summary";
import { createClient, getViewer } from "@/lib/supabase/server";

export type CourseOverview = {
  summaries: number;
  objectives: number;
  exams: number;
  questions: number;
  flashcards: number;
  coreMeds: number;
  anatomy: number;
  anatomyUnits: number;
  disorders: number;
  microbes: number;
  hasAccess: boolean;
};

const EMPTY: CourseOverview = { summaries: 0, objectives: 0, exams: 0, questions: 0, flashcards: 0, coreMeds: 0, anatomy: 0, anatomyUnits: 0, disorders: 0, microbes: 0, hasAccess: false };

export const getCourseOverview = cache(async (courseId: string): Promise<CourseOverview> => {
  const supabase = await createClient();
  if (!supabase) return EMPTY;
  const { data, error } = await supabase.rpc("course_content_overview", { p_course_id: courseId });
  if (error) throw new Error(`Vakoverzicht kon niet worden geladen: ${error.message}`);
  if (!data) return EMPTY;
  return {
    summaries: Number(data.summaries),
    objectives: Number(data.objectives),
    exams: Number(data.exams),
    questions: Number(data.questions),
    flashcards: Number(data.flashcards ?? 0),
    coreMeds: Number(data.core_medications ?? 0),
    anatomy: Number(data.anatomy ?? 0),
    anatomyUnits: Number(data.anatomy_units ?? 0),
    disorders: Number(data.disorders ?? 0),
    microbes: Number(data.microorganisms ?? 0),
    hasAccess: Boolean(data.has_access),
  };
});

export type Summary = {
  id: string;
  topicId: string;
  title: string;
  blocks: ContentBlock[];
  /** Image addresses keyed by storage path; /inhoud/… signs a fresh URL on every load. */
  imageUrls: Record<string, string>;
  invalid: boolean;
  /** Short points for the reader's sidebar; empty lists when not filled in. */
  aside: { clinical: string[]; exam: string[] };
};

const asideSchema = z.object({ clinical: z.array(z.string()).default([]), exam: z.array(z.string()).default([]) });


/** Summaries the viewer may read (RLS filters out premium content without an entitlement). */
export const getSummaries = cache(async (courseId: string): Promise<Summary[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("summaries")
    .select("id, topic_id, title, content, aside, topics!inner(course_id, sort_order)")
    .eq("topics.course_id", courseId)
    .eq("status", "published");
  if (error) throw new Error(`Samenvattingen konden niet worden geladen: ${error.message}`);

  const rows = data as unknown as {
    id: string; topic_id: string; title: string; content: unknown; aside: unknown;
    topics: { sort_order: number };
  }[];
  rows.sort((a, b) => a.topics.sort_order - b.topics.sort_order);

  return Promise.all(
    rows.map(async (row) => {
      const parsed = blocksSchema.safeParse(row.content);
      const blocks = parsed.success ? parsed.data : [];
      const imageUrls = imageUrlsFor(blocks);
      const aside = asideSchema.safeParse(row.aside);
      return {
        id: row.id, topicId: row.topic_id, title: row.title, blocks, imageUrls, invalid: !parsed.success,
        aside: aside.success ? { clinical: aside.data.clinical, exam: aside.data.exam } : { clinical: [], exam: [] },
      };
    }),
  );
});

export const getCompletedObjectives = cache(async (): Promise<Set<string>> => {
  const viewer = await getViewer();
  const supabase = await createClient();
  if (!viewer || !supabase) return new Set();
  const { data } = await supabase.from("objective_completions").select("objective_id").eq("user_id", viewer.user.id);
  return new Set((data ?? []).map((r) => r.objective_id));
});

export const getTopicStats = cache(async (courseId: string): Promise<Record<string, { answered: number; correct: number }>> => {
  const viewer = await getViewer();
  const supabase = await createClient();
  if (!viewer || !supabase) return {};
  const { data } = await supabase.rpc("my_topic_stats", { p_course_id: courseId });
  return Object.fromEntries(
    ((data ?? []) as { topic_id: string; answered: number; correct: number }[]).map((r) => [
      r.topic_id,
      { answered: Number(r.answered), correct: Number(r.correct) },
    ]),
  );
});

type RawTopicProgress = {
  id: string; title: string; slug: string;
  questions_total: number; questions_answered: number; questions_correct: number;
  flashcards_total: number; flashcards_mastered: number; flashcards_learning: number; flashcards_again: number; flashcards_due: number;
  objectives_total: number; objectives_done: number;
};

/** The viewer's own progress in a course, or null when signed out. */
export const getCourseProgress = cache(async (courseId: string): Promise<CourseProgress | null> => {
  const viewer = await getViewer();
  const supabase = await createClient();
  if (!viewer || !supabase) return null;
  const { data, error } = await supabase.rpc("my_course_progress", { p_course_id: courseId });
  if (error || !data) return null;
  const d = data as {
    answers_given: number; to_repeat: number; topics: RawTopicProgress[];
    exams: { id: string; finished_at: string; exam_title: string | null; questions: number; points: number | string; scored: number | string }[];
  };
  return {
    answersGiven: Number(d.answers_given),
    toRepeat: Number(d.to_repeat),
    topics: d.topics.map((t) => ({
      id: t.id,
      title: t.title,
      slug: t.slug,
      questionsTotal: Number(t.questions_total),
      questionsAnswered: Number(t.questions_answered),
      questionsCorrect: Number(t.questions_correct),
      flashcardsTotal: Number(t.flashcards_total),
      flashcardsMastered: Number(t.flashcards_mastered),
      flashcardsLearning: Number(t.flashcards_learning),
      flashcardsAgain: Number(t.flashcards_again),
      flashcardsDue: Number(t.flashcards_due),
      objectivesTotal: Number(t.objectives_total),
      objectivesDone: Number(t.objectives_done),
    })),
    exams: d.exams.map((e) => ({ id: e.id, finishedAt: e.finished_at, examTitle: e.exam_title, questions: Number(e.questions), points: Number(e.points), scored: Number(e.scored) })),
  };
});

const videoSchema = z.object({
  youtube_id: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  title: z.string().min(1),
  channel: z.string().optional(),
  why: z.string().optional(),
});

export type ExplanationVideo = { youtubeId: string; title: string; channel: string | null; why: string | null };
export type ObjectiveExplanation = { blocks: ContentBlock[]; imageUrls: Record<string, string>; videos: ExplanationVideo[] };

/** Worked-out explanations per learning objective that the viewer may read (RLS: premium content needs access). */
export const getObjectiveExplanations = cache(async (courseId: string): Promise<Map<string, ObjectiveExplanation>> => {
  const out = new Map<string, ObjectiveExplanation>();
  const supabase = await createClient();
  if (!supabase) return out;
  const { data, error } = await supabase
    .from("objective_explanations")
    .select("objective_id, content, videos, learning_objectives!inner(topics!inner(course_id))")
    .eq("learning_objectives.topics.course_id", courseId)
    .eq("status", "published");
  if (error) throw new Error(`Uitleg bij de leerdoelen kon niet worden geladen: ${error.message}`);
  for (const row of data ?? []) {
    const blocks = blocksSchema.safeParse(row.content);
    const videos = z.array(videoSchema).safeParse(row.videos);
    if (!blocks.success) continue;
    out.set(row.objective_id, {
      blocks: blocks.data,
      imageUrls: imageUrlsFor(blocks.data),
      videos: videos.success
        ? videos.data.map((v) => ({ youtubeId: v.youtube_id, title: v.title, channel: v.channel ?? null, why: v.why ?? null }))
        : [],
    });
  }
  return out;
});

export type CoursePreview = {
  topicId: string;
  objectiveId: string | null;
  title: string;
  blocks: ContentBlock[];
  imageUrls: Record<string, string>;
  /** Free rows of the other modes shown in the preview. */
  medicationIds: string[];
  disorderIds: string[];
  anatomyImageId: string | null;
};

/** The free look inside a course ("Gratis kijkje"): one lecture from the summary, readable by everyone. */
export const getCoursePreview = cache(async (courseId: string): Promise<CoursePreview | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("course_previews")
    .select("topic_id, objective_id, title, summary, medication_ids, disorder_ids, anatomy_image_id")
    .eq("course_id", courseId)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error(`Gratis kijkje kon niet worden geladen: ${error.message}`);
  if (!data) return null;
  const blocks = blocksSchema.safeParse(data.summary);
  if (!blocks.success) return null;
  return {
    topicId: data.topic_id,
    objectiveId: data.objective_id,
    title: data.title,
    blocks: blocks.data,
    imageUrls: imageUrlsFor(blocks.data),
    medicationIds: (data.medication_ids as string[] | null) ?? [],
    disorderIds: (data.disorder_ids as string[] | null) ?? [],
    anatomyImageId: (data.anatomy_image_id as string | null) ?? null,
  };
});

/** Free practice questions of a preview topic (a topic can hold more than the one free lecture). */
export const getFreeQuestionCount = cache(async (topicId: string): Promise<number> => {
  const supabase = await createClient();
  if (!supabase) return 0;
  const { data, error } = await supabase.rpc("free_question_count", { p_topic_id: topicId });
  if (error) return 0;
  return Number(data ?? 0);
});

/** Courses that have a published "Gratis kijkje", for pointing new students at them. */
export const getPreviewCourses = cache(async (): Promise<{ slug: string; title: string; lecture: string }[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase.from("course_previews").select("title, courses!inner(slug, title)").eq("status", "published");
  return ((data ?? []) as unknown as { title: string; courses: { slug: string; title: string } }[]).map((r) => ({ slug: r.courses.slug, title: r.courses.title, lecture: r.title }));
});
