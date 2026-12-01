"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "../guard";

/** Marks a contact message as handled (or back to open). RLS allows this for admins only. */
export async function setMessageHandled(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ id: z.string().uuid(), handled: z.enum(["1", "0"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const supabase = (await createClient())!;
  await supabase
    .from("contact_messages")
    .update({ handled_at: parsed.data.handled === "1" ? new Date().toISOString() : null })
    .eq("id", parsed.data.id);
  revalidatePath("/admin/berichten");
}
