import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { supabaseConfig } from "@/lib/env";
import { createClient, getViewer } from "@/lib/supabase/server";
import { getDay } from "./dagen";
import { isCorrect, makeSet, parts, type PartId, type SelQuestion } from "./index";
import { roundQuestions } from "./ladder";
import type { RoundResult } from "./rounds";

const answers = z.record(z.string().regex(/^\d{1,3}$/), z.array(z.number().int().min(0).max(5)).max(2));
const partId = z.enum(parts.map((p) => p.id) as [PartId, ...PartId[]]);
const section = z.object({ part: partId, seed: z.number().int().min(0).max(2 ** 32 - 1), answers, seconds: z.number().int().min(0).max(7200) });
const input = z.discriminatedUnion("type", [
  z.object({ type: z.literal("onderdeel"), section }),
  z.object({ type: z.literal("proeftoets"), half: z.boolean(), sections: z.array(section).length(parts.length) }),
  z.object({ type: z.literal("dag"), id: z.string().max(40), answers, seconds: z.number().int().min(0).max(7200) }),
]);
export type SelectionInput = z.infer<typeof input>;
const roundInput = z.object({ part: partId, step: z.number().int().min(1).max(10), round: z.number().int().min(1).max(999), answers, seconds: z.number().int().min(0).max(7200) });
export type Standing = { others: number; betterThan: number | null };
/** The whole test, and after the full test also every part on its own. */
export type Standings = { all: Standing; parts: Partial<Record<PartId, Standing>> };

type Score = { correct: number; answered: number; total: number };

/** The questions follow from the seed, so the server marks the test itself instead of trusting a score. */
function mark(s: z.infer<typeof section>, half: boolean): Score {
  const part = parts.find((p) => p.id === s.part)!;
  const total = half ? part.items / 2 : part.items;
  return count(makeSet(s.part, total, s.seed), s.answers);
}
const count = (set: SelQuestion[], given: z.infer<typeof answers>): Score => ({
  total: set.length,
  answered: set.filter((q, i) => given[i]?.length === q.answer.length).length,
  correct: set.filter((q, i) => isCorrect(q, given[i])).length,
});

function service() {
  const config = supabaseConfig();
  const key = process.env.SUPABASE_SECRET_KEY;
  return config && key ? createSupabaseClient(config.url, key, { auth: { persistSession: false } }) : null;
}

/** Stores a finished timed test and returns the standing among everyone who practised it; null when not possible. */
export async function saveSelectionResult(raw: unknown): Promise<Standings | null> {
  const parsed = input.safeParse(raw);
  const viewer = await getViewer();
  const db = service(), own = await createClient();
  if (!parsed.success || !viewer || !db || !own) return null;
  const d = parsed.data;

  let kind: string, score: Score, seconds: number;
  let perPart: (Score & { kind: string; seconds: number })[] = [];
  if (d.type === "onderdeel") {
    kind = `onderdeel:${d.section.part}`; score = mark(d.section, false); seconds = d.section.seconds;
  } else if (d.type === "proeftoets") {
    if (new Set(d.sections.map((s) => s.part)).size !== parts.length) return null;
    kind = d.half ? "halve-proeftoets" : "proeftoets";
    const each = d.sections.map((s) => mark(s, d.half));
    const sum = (k: keyof Score) => each.reduce((t, s) => t + s[k], 0);
    score = { correct: sum("correct"), answered: sum("answered"), total: sum("total") };
    seconds = d.sections.reduce((t, s) => t + s.seconds, 0);
    // A full test has every part at full length, so each also counts as that part on its own.
    if (!d.half) perPart = each.map((s, i) => ({ ...s, kind: `onderdeel:${d.sections[i].part}`, seconds: d.sections[i].seconds })).filter((s) => s.answered);
  } else {
    const day = getDay(d.id);
    if (!day) return null;
    kind = `dag:${day.id}`; seconds = d.seconds;
    const qs = day.test.questions;
    score = { total: qs.length, answered: qs.filter((_, i) => d.answers[i]?.length === 1).length, correct: qs.filter((q, i) => d.answers[i]?.[0] === q.right).length };
  }
  // An empty test says nothing and would only pull the comparison down.
  if (!score.answered) return null;

  const { error } = await db.from("selection_results").insert([{ kind, ...score, seconds }, ...perPart].map((r) => ({ ...r, user_id: viewer.user.id })));
  if (error) return null;
  return getStandings(kind, perPart.map((p) => p.kind));
}

/** Null when the student has no result of this kind yet. */
export async function getStandings(kind: string, partKinds: string[] = []): Promise<Standings | null> {
  const own = await createClient();
  if (!own) return null;
  const { data } = await own.rpc("selection_standing", { p_kinds: [kind, ...partKinds] });
  const rows = (data ?? []) as { kind: string; others: number; better_than: number | null }[];
  const of = (r: (typeof rows)[number]): Standing => ({ others: r.others, betterThan: r.better_than });
  const all = rows.find((r) => r.kind === kind);
  return all ? { all: of(all), parts: Object.fromEntries(rows.filter((r) => r !== all).map((r) => [r.kind.split(":")[1], of(r)])) } : null;
}

/** Keeps a finished practice round for the student's own progress. */
export async function saveRound(raw: unknown): Promise<boolean> {
  const parsed = roundInput.safeParse(raw), viewer = await getViewer(), db = service();
  if (!parsed.success || !viewer || !db) return false;
  const { part, step, round, answers: given, seconds } = parsed.data;
  const { error } = await db.from("selection_results").insert({ user_id: viewer.user.id, kind: `level:${part}`, level: step, round, seconds, ...count(roundQuestions(part, step, round), given) });
  return !error;
}

export async function getRounds(part?: PartId): Promise<RoundResult[]> {
  const db = await createClient();
  if (!db || !(await getViewer())) return [];
  let q = db.from("selection_results").select("kind, level, round, correct, seconds, created_at").order("created_at", { ascending: false }).limit(1000);
  q = part ? q.eq("kind", `level:${part}`) : q.like("kind", "level:%");
  const { data } = await q;
  return (data ?? []).map((r) => ({ part: r.kind.slice(6) as PartId, step: r.level, round: r.round, correct: r.correct, seconds: r.seconds, at: r.created_at }));
}

export type SelectionResult = { kind: string; correct: number; total: number; created_at: string };

export async function getSelectionResults(): Promise<SelectionResult[]> {
  const db = await createClient();
  if (!db || !(await getViewer())) return [];
  const { data } = await db.from("selection_results").select("kind, correct, total, created_at").not("kind", "like", "level:%").order("created_at", { ascending: false }).limit(100);
  return data ?? [];
}
