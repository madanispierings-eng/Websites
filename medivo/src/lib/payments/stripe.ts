import "server-only";
import Stripe from "stripe";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { euro, pricing } from "@/lib/site";
import { notifyOwner } from "@/lib/email/notify";
import { settleReferral } from "@/lib/referrals";

/** Stripe is configured through STRIPE_SECRET_KEY (test or live) and STRIPE_WEBHOOK_SECRET. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}

export const isPaymentsConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY && process.env.SUPABASE_SECRET_KEY);

/** Server-only database client with the service role: only for recording purchases, never with user input as identity. */
function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Fulfilment = { ok: true; accessUntil: string; created: boolean } | { ok: false; reason: "unpaid" | "invalid" | "error" };

/**
 * Turns a paid Checkout Session into a purchase and course access. Safe to call more than once for the same
 * session (the webhook and the return page both do). The user and course come from the session metadata,
 * which only our server sets when it creates the session.
 */
export async function fulfillCheckoutSession(session: Stripe.Checkout.Session): Promise<Fulfilment> {
  if (session.payment_status !== "paid") return { ok: false, reason: "unpaid" };
  const userId = session.metadata?.user_id;
  const courseId = session.metadata?.course_id;
  if (!userId || !courseId || session.amount_total == null) return { ok: false, reason: "invalid" };
  const db = serviceClient();
  if (!db) return { ok: false, reason: "error" };
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
  const { data, error } = await db.rpc("fulfill_course_purchase", {
    p_session_id: session.id,
    p_payment_intent_id: paymentIntent,
    p_user_id: userId,
    p_course_id: courseId,
    p_amount_total: session.amount_total,
    p_currency: session.currency ?? "eur",
    p_customer_email: session.customer_details?.email ?? session.customer_email ?? null,
    p_months: pricing.accessMonths,
  });
  if (error || !data) {
    console.error("fulfill_course_purchase failed", session.id, error?.message);
    return { ok: false, reason: "error" };
  }
  const r = data as { access_until: string; created: boolean };
  if (r.created) {
    const course = session.metadata?.course_slug ?? courseId;
    await notifyOwner(`Nieuwe aankoop: ${course} (${euro(session.amount_total / 100)})`, [
      "Er is een vak gekocht.",
      "",
      `Vak: ${course}`,
      `Bedrag: ${euro(session.amount_total / 100)}`,
      `E-mail: ${session.customer_details?.email ?? session.customer_email ?? "onbekend"}`,
      `Toegang tot: ${new Date(r.access_until).toLocaleDateString("nl-NL", { timeZone: "Europe/Amsterdam" })}`,
    ]);
  }
  // After the notice: a retry for the referral must not send it again.
  if (!(await settleReferral(session.id, session.metadata?.credit_ids?.split(",").filter(Boolean) ?? []))) return { ok: false, reason: "error" };
  return { ok: true, accessUntil: r.access_until, created: r.created };
}

/** A refund made in the Stripe dashboard ends the access of that purchase. */
export async function refundPayment(paymentIntentId: string) {
  const db = serviceClient();
  if (!db) return false;
  const { data, error } = await db.rpc("refund_course_purchase", { p_payment_intent_id: paymentIntentId });
  if (error) console.error("refund_course_purchase failed", paymentIntentId, error.message);
  return Boolean(data);
}
