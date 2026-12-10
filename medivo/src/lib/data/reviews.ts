import "server-only";
import { createClient, getViewer } from "@/lib/supabase/server";

export type MyReview = { rating: number; body: string | null; displayName: string | null; mayPublish: boolean };

/**
 * Whether the signed-in student may review this course (a paid, not refunded purchase) and their review so
 * far. Null for visitors and students who did not buy the course: they see no review form.
 */
export async function getMyReview(courseId: string): Promise<{ review: MyReview | null } | null> {
  const [supabase, viewer] = await Promise.all([createClient(), getViewer()]);
  if (!supabase || !viewer) return null;
  const [{ count }, { data }] = await Promise.all([
    supabase.from("purchases").select("id", { count: "exact", head: true }).eq("user_id", viewer.user.id).eq("course_id", courseId).is("refunded_at", null),
    supabase.from("course_reviews").select("rating, body, display_name, may_publish").eq("user_id", viewer.user.id).eq("course_id", courseId).maybeSingle(),
  ]);
  if (!count) return null;
  return {
    review: data ? { rating: data.rating, body: data.body, displayName: data.display_name, mayPublish: data.may_publish } : null,
  };
}
