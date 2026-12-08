"use server";

import { z } from "zod";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyContactMessage } from "@/lib/email/notify";

export type ContactState = { error?: string; fieldErrors?: Record<string, string>; success?: string };

const schema = z.object({
  name: z.string().trim().min(2, "Vul je naam in.").max(120, "Gebruik maximaal 120 tekens."),
  email: z.string().trim().toLowerCase().email("Vul een geldig e-mailadres in.").max(254),
  subject: z.string().trim().min(2, "Vul een onderwerp in.").max(160, "Gebruik maximaal 160 tekens."),
  message: z.string().trim().min(10, "Schrijf minimaal 10 tekens.").max(5000, "Gebruik maximaal 5000 tekens."),
});

export async function sendContactMessage(_: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: a field people never see. Bots that fill it get a quiet "success" and nothing is stored.
  if (String(formData.get("website") ?? "").trim()) return { success: "Bedankt, je bericht is verstuurd." };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }

  const supabase = await createClient();
  if (!supabase) return { error: "Het contactformulier werkt in deze omgeving nog niet. Mail ons via info@mijnmedivo.nl." };

  const { error } = await supabase.rpc("submit_contact_message", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_subject: parsed.data.subject,
    p_message: parsed.data.message,
  });
  if (error) {
    if (error.message === "too many messages") return { error: "Je hebt net al een paar berichten gestuurd. Probeer het over een uur opnieuw." };
    return { error: "Je bericht kon niet worden verstuurd. Probeer het later opnieuw of mail ons via info@mijnmedivo.nl." };
  }
  const { data: auth } = await supabase.auth.getUser();
  after(() => notifyContactMessage({ ...parsed.data, signedIn: Boolean(auth.user) }));
  return { success: "Bedankt, je bericht is verstuurd. We reageren zo snel mogelijk op het e-mailadres dat je hebt opgegeven." };
}
