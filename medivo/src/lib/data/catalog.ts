import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { fallbackCourses } from "./catalog-fallback";
import { universityBySlug } from "@/lib/universities";
import type { Course, Exam, LearningObjective, Topic, TopicNode } from "./types";

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  study_year: number;
  ec: number | string | null;
  weeks: number | null;
  hero_image: string | null;
  status: string;
  description: string | null;
  curriculum_versions: { programs: { name: string; universities: { name: string; slug: string } } };
};

const COURSE_SELECT =
  "id, slug, title, study_year, ec, weeks, hero_image, status, description, curriculum_versions!inner(is_current, programs!inner(name, universities!inner(name, slug)))";

function toCourse(row: CourseRow): Course {
  const program = row.curriculum_versions.programs, university = universityBySlug(program.universities.slug);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    studyYear: row.study_year,
    ec: row.ec === null ? null : Number(row.ec),
    description: row.description,
    weeks: row.weeks,
    university: program.universities.name,
    place: university.place,
    overviewPath: university.path,
    image: row.hero_image,
    hidden: row.status !== "published",
    program: program.name,
  };
}

/** The courses of every current curriculum this visitor may see (the database hides unpublished ones from everyone but admins), by study year. */
export const getCourses = cache(async (): Promise<Course[]> => {
  const supabase = await createClient();
  if (!supabase) return fallbackCourses;
  const { data, error } = await supabase
    .from("courses")
    .select(COURSE_SELECT)
    .neq("status", "archived")
    .eq("curriculum_versions.is_current", true)
    .order("study_year")
    .order("sort_order");
  if (error) throw new Error(`Vakken konden niet worden geladen: ${error.message}`);
  return (data as unknown as CourseRow[]).map(toCourse);
});

export const getCourse = cache(async (slug: string): Promise<Course | null> => {
  const courses = await getCourses();
  return courses.find((c) => c.slug === slug) ?? null;
});

/** Topics as a two-level tree (topic → subtopics). Empty when no content has been published yet. */
export const getTopicTree = cache(async (courseId: string): Promise<TopicNode[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("topics")
    .select("id, parent_id, slug, title, sort_order")
    .eq("course_id", courseId)
    .order("sort_order");
  if (error) throw new Error(`Onderwerpen konden niet worden geladen: ${error.message}`);
  const topics: Topic[] = data.map((t) => ({
    id: t.id,
    parentId: t.parent_id,
    slug: t.slug,
    title: t.title,
    sortOrder: t.sort_order,
  }));
  return topics
    .filter((t) => !t.parentId)
    .map((t) => ({ ...t, children: topics.filter((c) => c.parentId === t.id) }));
});

export const getLearningObjectives = cache(async (courseId: string): Promise<LearningObjective[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("learning_objectives")
    .select("id, topic_id, body, source, topics!inner(course_id, sort_order)")
    .eq("topics.course_id", courseId)
    .eq("status", "published")
    .order("sort_order");
  if (error) throw new Error(`Leerdoelen konden niet worden geladen: ${error.message}`);
  return data.map((o) => ({ id: o.id, topicId: o.topic_id, body: o.body, source: o.source }));
});

export const getExams = cache(async (courseId: string): Promise<Exam[]> => {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("exams")
    .select("id, exam_year, exam_type, title, question_count, has_explanations, source, structure, appendix_path")
    .eq("course_id", courseId)
    .order("exam_year", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Tentamens konden niet worden geladen: ${error.message}`);
  return data.map((e) => ({
    id: e.id,
    examYear: e.exam_year,
    examType: e.exam_type,
    title: e.title,
    questionCount: e.question_count,
    structure: Array.isArray(e.structure) ? (e.structure as { label: string; points: number }[]).map((x) => ({ label: String(x.label), points: Number(x.points) })) : [],
    hasExplanations: e.has_explanations,
    appendixPath: e.appendix_path ?? null,
    source: e.source,
  }));
});

/** Published question count per topic (public: counts reveal no content). */
export const getQuestionCounts = cache(async (courseId: string): Promise<Record<string, number>> => {
  const supabase = await createClient();
  if (!supabase) return {};
  const { data, error } = await supabase.rpc("topic_question_counts", { p_course_id: courseId });
  if (error) throw new Error(`Aantallen oefenvragen konden niet worden geladen: ${error.message}`);
  return Object.fromEntries((data as { topic_id: string; question_count: number }[]).map((r) => [r.topic_id, Number(r.question_count)]));
});

/** Ids of the topics that have a published summary (so the course page only lists topics you can read about). */
export const getTopicsWithSummary = cache(async (courseId: string): Promise<Set<string>> => {
  const supabase = await createClient();
  if (!supabase) return new Set();
  const { data, error } = await supabase.rpc("topics_with_summary", { p_course_id: courseId });
  if (error) return new Set();
  // A set-returning function of scalars comes back as plain values or as { topics_with_summary } rows.
  return new Set(((data ?? []) as unknown[]).map((r) => (typeof r === "string" ? r : (r as { topics_with_summary: string }).topics_with_summary)));
});

const examTypeLabel: Record<Exam["examType"], string> = {
  regular: "Tentamen",
  resit: "Hertentamen",
  midterm: "Deeltoets",
  practice: "Proeftentamen",
};

/** "Tentamen 2025", or the exam's own title; reconstructed exams may have no year. */
export const examTitle = (e: Exam) => e.title ?? [examTypeLabel[e.examType], e.examYear].filter(Boolean).join(" ");
