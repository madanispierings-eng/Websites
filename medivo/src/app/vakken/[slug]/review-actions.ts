"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { notifyOwner } from "@/lib/email/notify";

export type ReviewState = { error?: string; fieldErrors?: Record<string, string>; success?: string };

const schema = z.object({
  courseId: z.string().uuid(),
  courseSlug: z.string().min(1).max(120),
  courseTitle: z.string().min(1).max(200),
  rating: z.coerce.number({ message: "Kies een cijfer." }).int().min(1, "Kies een cijfer.").max(10, "Kies een cijfer."),
  body: z.string().trim().max(2000, "Gebruik maximaal 2000 tekens.").optional(),
  displayName: z.string().trim().max(60, "Gebruik maximaal 60 tekens.").optional(),
  mayPublish: z.literal("on").optional(),
});

/** Saves the student's review of a course they have access to. The database checks the access. */
export async function saveReview(_: ReviewState, formData: FormData): Promise<ReviewState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  const supabase = await createClient();
  if (!supabase) return { error: "Reviews werken in deze omgeving nog niet." };
  const d = parsed.data;
  const { error } = await supabase.rpc("submit_course_review", {
    p_course_id: d.courseId,
    p_rating: d.rating,
    p_body: d.body ?? null,
    p_display_name: d.displayName ?? null,
    p_may_publish: d.mayPublish === "on",
  });
  if (error) {
    if (error.hint === "no_purchase") return { error: "Je kunt alleen een review schrijven over een vak waar je toegang toe hebt." };
    return { error: "Je review kon niet worden opgeslagen. Probeer het later opnieuw." };
  }
  after(() =>
    notifyOwner(`Nieuwe review: ${d.courseTitle} (${d.rating}/10)`, [
      `Er is een review geplaatst of aangepast voor ${d.courseTitle}.`,
      "",
      `Cijfer: ${d.rating}/10`,
      `Naam: ${d.displayName || "(geen)"}`,
      `Mag op de site: ${d.mayPublish === "on" ? "ja" : "nee"}`,
      "",
      d.body || "(geen tekst)",
    ]),
  );
  revalidatePath(`/vakken/${d.courseSlug}`);
  return { success: "Bedankt voor je review! Je kunt hem hier altijd aanpassen." };
}
