"use server";

import * as selectie from "@/lib/selectie/server";

// Thin server-action wrapper; validation, marking and authorisation happen in lib/selectie/server.
export async function saveResult(input: unknown) {
  return selectie.saveSelectionResult(input);
}
export async function saveRound(input: unknown) {
  return selectie.saveRound(input);
}
