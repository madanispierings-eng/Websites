import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/env";
import { coursePrice, euro } from "@/lib/site";

/** Service-role client: the referral tables are closed to students, so every call passes a user id the server verified. */
function service() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}

export const referralCode = (raw: unknown) => (typeof raw === "string" && /^[a-z0-9]{8}$/i.test(raw.trim()) ? raw.trim().toLowerCase() : null);

type Discount = { friend: number; credit: number; credit_ids: string[]; balance: number; invited: number };

async function getDiscount(userId: string): Promise<Discount | null> {
  const { data, error } = (await service()?.rpc("referral_discount", { p_user: userId })) ?? { data: null, error: null };
  if (error) console.error("referral_discount failed", error.message);
  return (data as Discount | null) ?? null;
}

/** What this student pays for a course: the current price minus invitation discounts, which don't stack on an offer. */
export async function getCheckoutPrice(slug: string, userId: string) {
  const price = coursePrice(slug);
  const none = { ...price, friend: 0, credit: 0, creditIds: [] as string[] };
  if (price.original) return none;
  const d = await getDiscount(userId);
  if (!d || !(d.friend + d.credit)) return none;
  const cents = price.cents - d.friend - d.credit;
  return { ...price, price: euro(cents / 100), cents, friend: d.friend, credit: d.credit, creditIds: d.credit_ids };
}

/** The invitation link of a student with the credit it has earned; null when the database is not reachable. */
export async function getInvitation(userId: string) {
  const [code, d] = await Promise.all([service()?.rpc("referral_code", { p_user: userId }), getDiscount(userId)]);
  if (!code?.data || !d) return null;
  return { url: `${siteUrl}/u/${code.data as string}`, balance: d.balance, invited: d.invited };
}

export async function codeExists(code: string) {
  const { data } = (await service()?.from("referral_codes").select("code").eq("code", code).maybeSingle()) ?? { data: null };
  return Boolean(data);
}

/** True when the student now has an invitation, so the discount applies to their first course. */
export async function claimReferral(userId: string, code: string) {
  const { data, error } = (await service()?.rpc("claim_referral", { p_user: userId, p_code: code })) ?? { data: null, error: null };
  if (error) console.error("claim_referral failed", error.message);
  return data === true;
}

/** Books the discounts of a paid checkout. False on a database error, so the payment event is tried again. */
export async function settleReferral(sessionId: string, creditIds: string[]) {
  const db = service();
  if (!db) return false;
  const { error } = await db.rpc("settle_referral", { p_session_id: sessionId, p_credit_ids: creditIds });
  if (error) console.error("settle_referral failed", sessionId, error.message);
  return !error;
}
