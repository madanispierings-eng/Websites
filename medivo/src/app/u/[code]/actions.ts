"use server";

import type { FormState } from "@/app/(auth)/actions";
import { claimReferral, referralCode } from "@/lib/referrals";
import { getViewer } from "@/lib/supabase/server";

export async function claim(rawCode: string): Promise<FormState> {
  const viewer = await getViewer(), code = referralCode(rawCode);
  if (!viewer) return { error: "Log eerst in om de korting te gebruiken." };
  if (code && (await claimReferral(viewer.user.id, code))) return { success: "Gelukt. Bij je eerste vak gaat er €5 af." };
  return { error: "Je kunt deze uitnodiging niet gebruiken. Dat kan alleen als je nog geen vak hebt gekocht, en niet met je eigen link." };
}
