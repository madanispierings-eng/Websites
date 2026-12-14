"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, getViewer } from "@/lib/supabase/server";
import type { FormState } from "@/app/(auth)/actions";

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({
      fullName: z.string().trim().min(2, "Vul je naam in.").max(120, "Gebruik maximaal 120 tekens."),
      studyYear: z.union([z.literal(""), z.coerce.number().int().min(1).max(6)]),
      marketing: z.literal("on").optional(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Controleer je invoer." };

  const viewer = await getViewer();
  const supabase = await createClient();
  if (!viewer || !supabase) return { error: "Log opnieuw in om je gegevens te wijzigen." };

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, study_year: parsed.data.studyYear === "" ? null : parsed.data.studyYear, marketing_opt_in: parsed.data.marketing === "on" })
    .eq("id", viewer.user.id);
  if (error) return { error: "Opslaan is niet gelukt. Probeer het opnieuw." };
  revalidatePath("/dashboard");
  return { success: "Je gegevens zijn opgeslagen." };
}

/** AVG: delete the signed-in student's own account after they confirm with their password. */
export async function deleteAccount(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({
      password: z.string().min(1, "Vul je wachtwoord in."),
      confirm: z.string().trim(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Controleer je invoer." };
  if (parsed.data.confirm.toUpperCase() !== "VERWIJDER") return { error: "Typ VERWIJDER om te bevestigen." };

  const viewer = await getViewer();
  const supabase = await createClient();
  if (!viewer?.user.email || !supabase) return { error: "Log opnieuw in om je account te verwijderen." };

  // Re-check the password, so an open laptop is not enough to delete someone's account.
  const { error: authError } = await supabase.auth.signInWithPassword({ email: viewer.user.email, password: parsed.data.password });
  if (authError) return { error: "Dit wachtwoord klopt niet." };

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    if (error.message.includes("active_subscription"))
      return { error: "Je hebt nog een lopend abonnement. Zeg dat eerst op, dan kun je daarna je account verwijderen." };
    if (error.message.includes("admin_account")) return { error: "Een beheerdersaccount kun je hier niet verwijderen." };
    return { error: "Verwijderen is niet gelukt. Probeer het opnieuw of mail ons." };
  }
  // The user no longer exists; clear the session cookies on this device.
  await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  redirect("/account/verwijderd");
}
