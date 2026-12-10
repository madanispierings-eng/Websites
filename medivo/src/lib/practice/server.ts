import "server-only";
import { z } from "zod";
import { blocksSchema, type ContentBlock } from "@/lib/content/blocks";
import { contentImageUrl } from "@/lib/content/images";
import { sectionUnder } from "@/lib/content/sections";
import { createClient, getViewer } from "@/lib/supabase/server";
import type { ActionResult, AnswerFeedback, AnswerKey, DropdownGrid, DropdownItem, FinishedSession, PracticeMode, PracticeQuestion, QuestionResponse, QuestionType, ResumableSession, ResumeAnswer, ResumeData, RetryInfo, SessionReview } from "./types";

const uuid = z.string().uuid();

const errorMessages: Record<string, string> = {
  not_authenticated: "Log in om te oefenen.",
  no_questions_available: "Voor deze selectie zijn (nog) geen vragen beschikbaar.",
  topic_mode_needs_one_topic: "Kies eerst een onderwerp.",
  session_not_found: "Deze oefensessie bestaat niet meer. Start een nieuwe sessie.",
  session_finished: "Deze sessie is al afgerond.",
  time_expired: "De tijd is om. Je antwoorden tot nu toe zijn opgeslagen.",
  question_not_in_session: "Deze vraag hoort niet bij je sessie.",
  invalid_option: "Kies een van de antwoordopties.",
  invalid_answer: "Vul een antwoord in.",
  answer_key_missing: "Bij deze vraag ontbreekt het antwoordmodel. We zijn op de hoogte gebracht.",
  grade_after_finish: "Open vragen kijk je na nadat je het tentamen hebt ingeleverd.",
  not_gradable: "Deze vraag kun je niet zelf nakijken.",
  invalid_score: "Kies een score tussen 0 en het maximum, in stappen van een halve punt.",
  nothing_to_reveal: "Deze vraag heeft geen openstaande tweede poging.",
  all_answered: "Je hebt alle vragen van deze selectie al gemaakt.",
};

/** A table layout only when it covers exactly the items, so a bad config falls back to the plain list. */
function validGrid(grid: DropdownGrid | undefined, nItems: number): DropdownGrid | null {
  if (!grid || !Array.isArray(grid.rows) || !Array.isArray(grid.cols)) return null;
  return grid.rows.length * grid.cols.length === nItems && nItems > 0 ? { rows: grid.rows, cols: grid.cols } : null;
}

function fail<T>(raw: string | undefined): ActionResult<T> {
  const key = Object.keys(errorMessages).find((k) => raw?.includes(k));
  return { ok: false, error: key ? errorMessages[key] : "Er ging iets mis. Probeer het opnieuw.", code: key };
}

async function context() {
  const [viewer, supabase] = await Promise.all([getViewer(), createClient()]);
  return viewer && supabase ? { viewer, supabase } : null;
}

const startInput = z.object({
  mode: z.enum(["topic", "mixed", "exam", "incorrect"]),
  topicIds: z.array(uuid).max(50),
  limit: z.number().int().min(1).max(200),
  timeLimitSeconds: z.number().int().min(60).max(4 * 60 * 60).nullable(),
  examId: uuid.nullable(),
  repeatAnswered: z.boolean().optional(),
});

const responseSchema: z.ZodType<QuestionResponse> = z.union([
  z.object({ option_id: uuid }).strict(),
  z.object({ option_ids: z.array(uuid).min(1).max(26) }).strict(),
  z.object({ answers: z.array(z.string().max(500).nullable()).min(1).max(40) }).strict(),
  z.object({ value: z.string().trim().min(1).max(60) }).strict(),
  z.object({ text: z.string().trim().min(1).max(8000) }).strict(),
]);

type QuestionRow = {
  id: string; topic_id: string; type: QuestionType; stem: string; context: string | null; points: number | string;
  content: { items?: DropdownItem[]; grid?: DropdownGrid; follows?: string; unit?: string } | null; image_path: string | null; image_alt: string | null;
  hint: { summary_id: string; heading: string } | null;
  topics: { title: string } | null; question_options: { id: string; label: string; body: string; sort_order: number }[];
};

export async function startSession(courseId: string, input: unknown) {
  type Out = { sessionId: string; questions: PracticeQuestion[]; startedAt: string; timeLimitSeconds: number | null; bookmarkedIds: string[] };
  const parsed = startInput.safeParse(input);
  if (!parsed.success || !uuid.safeParse(courseId).success) return fail<Out>(undefined);
  const ctx = await context();
  if (!ctx) return fail<Out>("not_authenticated");
  const { supabase } = ctx;

  const { data: sessionId, error } = await supabase.rpc("start_practice_session", {
    p_course_id: courseId,
    p_mode: parsed.data.mode,
    p_topic_ids: parsed.data.topicIds,
    p_limit: parsed.data.limit,
    p_time_limit_seconds: parsed.data.timeLimitSeconds,
    p_exam_id: parsed.data.examId,
    // Per onderwerp / gemengd: sla standaard al-beantwoorde vragen over; alleen bij een
    // bewuste herhaling niet. De DB-functie negeert dit voor exam- en incorrect-modus.
    p_skip_answered: !(parsed.data.repeatAnswered ?? false),
  });
  if (error) return fail<Out>(error.message);

  const { data: session, error: sErr } = await supabase
    .from("practice_sessions")
    .select("question_ids, started_at, time_limit_seconds")
    .eq("id", sessionId)
    .single();
  if (sErr) return fail<Out>(sErr.message);

  const { questions, bookmarkedIds } = await loadQuestions(supabase, session.question_ids as string[]);

  return {
    ok: true as const,
    data: {
      sessionId: sessionId as string,
      questions,
      startedAt: session.started_at as string,
      timeLimitSeconds: session.time_limit_seconds as number | null,
      bookmarkedIds,
    },
  };
}

type SupabaseClient = NonNullable<Awaited<ReturnType<typeof context>>>["supabase"];

/** The questions of a session (in the given order) with their hints, plus which of them the student bookmarked. */
async function loadQuestions(supabase: SupabaseClient, ids: string[]) {
  const { data: rows } = await supabase
    .from("questions")
    .select("id, topic_id, type, stem, context, points, content, image_path, image_alt, hint, topics(title), question_options(id, label, body, sort_order)")
    .in("id", ids);
  const byId = new Map((rows as unknown as QuestionRow[] | null ?? []).map((r) => [r.id, r]));
  const hints = await loadHints(supabase, [...byId.values()]);
  const questions: PracticeQuestion[] = ids.flatMap((id) => {
    const r = byId.get(id);
    if (!r) return [];
    return [{
      id: r.id,
      topicId: r.topic_id,
      topicTitle: r.topics?.title ?? "",
      type: r.type,
      context: r.context,
      stem: r.stem,
      points: Number(r.points),
      imageUrl: r.image_path ? contentImageUrl(r.image_path) : null,
      imageAlt: r.image_alt,
      options: [...r.question_options].sort((a, b) => a.sort_order - b.sort_order).map(({ id, label, body }) => ({ id, label, body })),
      items: r.content?.items ?? [],
      grid: validGrid(r.content?.grid, r.content?.items?.length ?? 0),
      follows: typeof r.content?.follows === "string" ? r.content.follows : null,
      unit: r.content?.unit ?? null,
      hint: hints.get(r.id) ?? null,
    }];
  });
  const { data: marks } = await supabase.from("bookmarks").select("question_id").in("question_id", ids);
  return { questions, bookmarkedIds: (marks ?? []).map((m) => m.question_id as string) };
}

/** The most recent unfinished session for this course, for the "verder gaan" banner. Null when there is none. */
// "practice" levert de laatste onafgeronde oefensessie (per onderwerp/gemengd/fout), "exam" de
// laatste onafgeronde tentamensessie. Oefenen en tentamens staan los van elkaar, dus elke pagina
// vraagt alleen zijn eigen soort op.
export async function resumableSession(courseId: string, kind: "practice" | "exam" = "practice"): Promise<ResumableSession | null> {
  if (!uuid.safeParse(courseId).success) return null;
  const ctx = await context();
  if (!ctx) return null;
  const { supabase } = ctx;
  let query = supabase
    .from("practice_sessions")
    .select("id, mode, started_at, question_ids, exam_id")
    .eq("course_id", courseId)
    .is("finished_at", null);
  query = kind === "exam" ? query.not("exam_id", "is", null) : query.is("exam_id", null);
  const { data: session } = await query
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!session) return null;
  const qids = session.question_ids as string[];
  const total = qids.length;
  if (total === 0) return null;
  // Als de vragen van een sessie later zijn vervangen (bijv. een tentamen opnieuw ingeladen),
  // bestaan de oude vraag-id's niet meer. Zo'n sessie is niet meer te hervatten en zou de
  // hervat-flow laten crashen, dus bieden we hem niet aan.
  const { count: existing } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .in("id", qids);
  if ((existing ?? 0) < total) return null;
  const { count } = await supabase
    .from("question_attempts")
    .select("question_id", { count: "exact", head: true })
    .eq("session_id", session.id);
  // Een sessie zonder enig beantwoord item valt niets aan te "hervatten"; opnieuw beginnen is
  // hetzelfde. Zo'n lege sessie bieden we niet aan, anders blijft de "ga door"-balk hangen.
  if ((count ?? 0) === 0) return null;
  return {
    sessionId: session.id as string,
    mode: session.mode as PracticeMode,
    startedAt: session.started_at as string,
    examId: (session.exam_id as string | null) ?? null,
    total,
    answered: count ?? 0,
  };
}

type ResumeRpc = {
  mode: PracticeMode;
  started_at: string;
  time_limit_seconds: number | null;
  question_ids: string[];
  answers: (
    | { question_id: string; kind: "exam"; response: QuestionResponse }
    | { question_id: string; kind: "final"; feedback: RawFeedback & { response: QuestionResponse } }
    | { question_id: string; kind: "retry"; hint: { response: QuestionResponse; wrong_option_ids: string[]; wrong_items: number[] } }
  )[];
};

export async function resumeSession(input: unknown) {
  const parsed = z.object({ sessionId: uuid }).safeParse(input);
  if (!parsed.success) return fail<ResumeData>(undefined);
  const ctx = await context();
  if (!ctx) return fail<ResumeData>("not_authenticated");
  const { supabase } = ctx;

  const { data, error } = await supabase.rpc("resume_practice_session", { p_session_id: parsed.data.sessionId });
  if (error) return fail<ResumeData>(error.message);
  const r = data as ResumeRpc;

  const { questions, bookmarkedIds } = await loadQuestions(supabase, r.question_ids);
  const answers: ResumeAnswer[] = r.answers.map((a) => {
    if (a.kind === "exam") return { questionId: a.question_id, response: a.response, feedback: null, retry: null };
    if (a.kind === "final") return { questionId: a.question_id, response: a.feedback.response, feedback: toFeedback(a.feedback), retry: null };
    return { questionId: a.question_id, response: a.hint.response, feedback: null, retry: { wrongOptionIds: a.hint.wrong_option_ids ?? [], wrongItems: a.hint.wrong_items ?? [] } };
  });

  return {
    ok: true as const,
    data: {
      sessionId: parsed.data.sessionId,
      mode: r.mode,
      questions,
      startedAt: r.started_at,
      timeLimitSeconds: r.time_limit_seconds,
      bookmarkedIds,
      answers,
    } satisfies ResumeData,
  };
}

/**
 * The summary sections the questions point at. Read with the student's own session, so a summary the student
 * may not read yields no hint (the question then works without a second attempt on screen).
 */
async function loadHints(supabase: NonNullable<Awaited<ReturnType<typeof context>>>["supabase"], rows: QuestionRow[]) {
  const out = new Map<string, { title: string; blocks: ContentBlock[] }>();
  const summaryIds = [...new Set(rows.flatMap((r) => (r.hint ? [r.hint.summary_id] : [])))];
  if (!summaryIds.length) return out;
  const { data } = await supabase.from("summaries").select("id, content").in("id", summaryIds);
  const content = new Map((data ?? []).map((s) => [s.id as string, blocksSchema.safeParse(s.content)]));
  // Free questions of a "Gratis kijkje" point into a premium summary; their lecture is also in the free preview.
  const missing = rows.filter((r) => r.hint && !content.get(r.hint.summary_id)?.success);
  const previews = new Map<string, ContentBlock[]>();
  if (missing.length) {
    const { data: rowsP } = await supabase.from("course_previews").select("topic_id, summary").in("topic_id", [...new Set(missing.map((r) => r.topic_id))]);
    for (const p of rowsP ?? []) {
      const parsed = blocksSchema.safeParse(p.summary);
      if (parsed.success) previews.set(p.topic_id as string, parsed.data);
    }
  }
  for (const r of rows) {
    if (!r.hint) continue;
    const parsed = content.get(r.hint.summary_id);
    const source = parsed?.success ? parsed.data : previews.get(r.topic_id);
    const blocks = source ? sectionUnder(source, r.hint.heading) : null;
    if (blocks?.length) out.set(r.id, { title: r.hint.heading, blocks });
  }
  return out;
}

type RawFeedback = {
  used_hint?: boolean;
  is_correct: boolean; score: number | string | null; max_score: number | string; correct_option_id: string | null;
  answer: AnswerKey | null; explanation: string; concept: string | null; option_feedback: Record<string, string> | null;
};

const toFeedback = (r: RawFeedback): AnswerFeedback => ({
  isCorrect: r.is_correct,
  score: r.score === null ? null : Number(r.score),
  maxScore: Number(r.max_score),
  correctOptionId: r.correct_option_id,
  answer: r.answer ?? {},
  explanation: r.explanation ?? "",
  concept: r.concept,
  optionFeedback: r.option_feedback ?? {},
  usedHint: Boolean(r.used_hint),
});

export async function submitAnswer(input: unknown) {
  type Out = { response: QuestionResponse; feedback: AnswerFeedback | null; retry: RetryInfo | null };
  const parsed = z.object({ sessionId: uuid, questionId: uuid, response: responseSchema }).safeParse(input);
  if (!parsed.success) return fail<Out>("invalid_answer");
  const ctx = await context();
  if (!ctx) return fail<Out>("not_authenticated");

  const { data, error } = await ctx.supabase.rpc("submit_response", {
    p_session_id: parsed.data.sessionId,
    p_question_id: parsed.data.questionId,
    p_response: parsed.data.response,
  });
  if (error) return fail<Out>(error.message);
  const r = data as RawFeedback & { response: QuestionResponse; retry?: boolean; wrong_option_ids?: string[]; wrong_items?: number[] };
  return {
    ok: true as const,
    data: {
      response: r.response,
      feedback: "explanation" in r ? toFeedback(r) : null,
      retry: r.retry ? { wrongOptionIds: r.wrong_option_ids ?? [], wrongItems: r.wrong_items ?? [] } : null,
    },
  };
}

export async function revealAnswer(input: unknown) {
  type Out = { feedback: AnswerFeedback };
  const parsed = z.object({ sessionId: uuid, questionId: uuid }).safeParse(input);
  if (!parsed.success) return fail<Out>(undefined);
  const ctx = await context();
  if (!ctx) return fail<Out>("not_authenticated");

  const { data, error } = await ctx.supabase.rpc("reveal_answer", {
    p_session_id: parsed.data.sessionId,
    p_question_id: parsed.data.questionId,
  });
  if (error) return fail<Out>(error.message);
  return { ok: true as const, data: { feedback: toFeedback(data as RawFeedback) } };
}

export async function selfGrade(input: unknown) {
  type Out = { score: number; isCorrect: boolean };
  const parsed = z.object({ sessionId: uuid, questionId: uuid, score: z.number().min(0).max(100) }).safeParse(input);
  if (!parsed.success) return fail<Out>("invalid_score");
  const ctx = await context();
  if (!ctx) return fail<Out>("not_authenticated");

  const { data, error } = await ctx.supabase.rpc("self_grade", {
    p_session_id: parsed.data.sessionId,
    p_question_id: parsed.data.questionId,
    p_score: parsed.data.score,
  });
  if (error) return fail<Out>(error.message);
  const r = data as { score: number | string; is_correct: boolean };
  return { ok: true as const, data: { score: Number(r.score), isCorrect: r.is_correct } };
}

export async function finishSession(input: unknown) {
  const parsed = z.object({ sessionId: uuid }).safeParse(input);
  if (!parsed.success) return fail<SessionReview>(undefined);
  const ctx = await context();
  if (!ctx) return fail<SessionReview>("not_authenticated");

  const { data, error } = await ctx.supabase.rpc("finish_practice_session", { p_session_id: parsed.data.sessionId });
  if (error) return fail<SessionReview>(error.message);
  return { ok: true as const, data: toReview(data as RawReview) };
}

type RawReview = {
  total: number; answered: number; correct: number; with_hint?: number; points: number | string; scored: number | string;
  review: (RawFeedback & { question_id: string; response: QuestionResponse | null })[];
};
const toReview = (r: RawReview): SessionReview => ({
  total: r.total,
  answered: r.answered,
  correct: r.correct,
  withHint: r.with_hint ?? 0,
  points: Number(r.points),
  scored: Number(r.scored),
  review: r.review.map((x) => ({
    ...toFeedback(x),
    questionId: x.question_id,
    // An unanswered question has no attempt; the database reports its response as null.
    response: x.response && Object.keys(x.response).length ? x.response : null,
  })),
});

/** A finished session of this student, read back for "inzien" on the progress page. Null when it is not theirs or not finished. */
export async function finishedSession(sessionId: string): Promise<FinishedSession | null> {
  if (!uuid.safeParse(sessionId).success) return null;
  const ctx = await context();
  if (!ctx) return null;
  const { data, error } = await ctx.supabase.rpc("practice_session_review", { p_session_id: sessionId });
  if (error || !data) return null;
  const r = data as RawReview & { mode: PracticeMode; exam_id: string | null; question_ids: string[] };
  const { questions, bookmarkedIds } = await loadQuestions(ctx.supabase, r.question_ids);
  return { sessionId, mode: r.mode, examId: r.exam_id, questions, bookmarkedIds, review: toReview(r) };
}

export async function toggleBookmark(input: unknown) {
  const parsed = z.object({ questionId: uuid, bookmarked: z.boolean() }).safeParse(input);
  if (!parsed.success) return fail<{ bookmarked: boolean }>(undefined);
  const ctx = await context();
  if (!ctx) return fail<{ bookmarked: boolean }>("not_authenticated");
  const { viewer, supabase } = ctx;
  const { error } = parsed.data.bookmarked
    ? await supabase.from("bookmarks").upsert({ user_id: viewer.user.id, question_id: parsed.data.questionId })
    : await supabase.from("bookmarks").delete().eq("user_id", viewer.user.id).eq("question_id", parsed.data.questionId);
  if (error) return fail<{ bookmarked: boolean }>(error.message);
  return { ok: true as const, data: { bookmarked: parsed.data.bookmarked } };
}
