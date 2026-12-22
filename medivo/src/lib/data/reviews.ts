import "server-only";
import { createClient, getViewer } from "@/lib/supabase/server";

export type MyReview = { rating: number; body: string | null; displayName: string | null; mayPublish: boolean };

/**
 * Whether the signed-in student may review this course (any access: a purchase, a program entitlement or
 * admin) and their review so far. Null for visitors and students without access: they see no review form.
 */
export async function getMyReview(courseId: string): Promise<{ review: MyReview | null } | null> {
  const [supabase, viewer] = await Promise.all([createClient(), getViewer()]);
  if (!supabase || !viewer) return null;
  const [{ data: access }, { data }] = await Promise.all([
    supabase.rpc("has_course_access", { p_course_id: courseId }),
    supabase.from("course_reviews").select("rating, body, display_name, may_publish").eq("user_id", viewer.user.id).eq("course_id", courseId).maybeSingle(),
  ]);
  if (!access) return null;
  return {
    review: data ? { rating: data.rating, body: data.body, displayName: data.display_name, mayPublish: data.may_publish } : null,
  };
}

export type PublishedReview = { id: string; courseId: string; courseTitle: string; rating: number; body: string; displayName: string | null };

/** Reviews an admin approved and the student allowed us to publish, newest first; for one course or all. */
export async function getPublishedReviews(courseId?: string): Promise<PublishedReview[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("published_reviews", courseId ? { p_course_id: courseId } : {});
  if (error || !data) return [];
  return (data as { id: string; course_id: string; course_title: string; rating: number; body: string; display_name: string | null }[]).map((r) => ({
    id: r.id,
    courseId: r.course_id,
    courseTitle: r.course_title,
    rating: r.rating,
    body: r.body,
    displayName: r.display_name,
  }));
}
