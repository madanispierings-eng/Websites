"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "../guard";

/** Approves or rejects a review (or puts it back to new). RLS allows this for admins only. */
export async function setReviewStatus(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ id: z.string().uuid(), status: z.enum(["nieuw", "goedgekeurd", "afgewezen"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const supabase = (await createClient())!;
  await supabase.from("course_reviews").update({ status: parsed.data.status }).eq("id", parsed.data.id);
  revalidatePath("/admin/reviews");
  // Approved reviews appear on the home page and on their course page.
  revalidatePath("/");
  revalidatePath("/vakken/[slug]", "page");
}
