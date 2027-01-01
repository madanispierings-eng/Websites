"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, getViewer } from "@/lib/supabase/server";
import { getUniversities, universityCookie } from "@/lib/universities";

/** Opens the environment of one university and remembers it on this device and with the account. */
export async function chooseUniversity(formData: FormData) {
  const key = formData.get("universiteit");
  const chosen = (await getUniversities()).find((u) => u.key === key);
  if (chosen) {
    (await cookies()).set(universityCookie, chosen.key, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
    const viewer = await getViewer(), supabase = await createClient();
    if (viewer && supabase && chosen.id) await supabase.from("profiles").update({ university_id: chosen.id }).eq("id", viewer.user.id);
  }
  redirect(chosen ? `/universiteit/${chosen.key}` : "/");
}
