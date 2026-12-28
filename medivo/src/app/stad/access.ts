import "server-only";
import { getViewer } from "@/lib/supabase/server";

/**
 * Alle leerstof in de stad is nog concept. Tot de medische beoordeling is de stad daarom
 * alleen open voor beheerders, in ontwikkeling en waar CITY_PREVIEW=1 staat.
 */
export async function mayPlayCity() {
  if (process.env.NODE_ENV !== "production" || process.env.CITY_PREVIEW === "1") return true;
  return (await getViewer())?.role === "admin";
}

/** De teststand met kunstmatige saldi bestaat nooit op de productiesite. */
export const testbenchOpen = () =>
  process.env.VERCEL_ENV !== "production" && (process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview" || process.env.CITY_TESTBENCH === "1");
