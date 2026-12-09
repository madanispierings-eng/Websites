import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Stable address for an image in private storage. Every request signs a fresh, short-lived URL with
// the visitor's own session (storage RLS decides access) and redirects to it, so images further down
// a long summary still load after the page has been open for hours.
const SIGNED_URL_SECONDS = 10 * 60;

const notFound = () => new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });

export async function GET(_request: NextRequest, { params }: { params: Promise<{ pad: string[] }> }) {
  const path = (await params).pad.map(decodeURIComponent).join("/");
  const supabase = await createClient();
  if (!supabase || path.split("/").some((part) => !part || part === "." || part === "..")) return notFound();

  // A page with many images fires these requests in parallel; retry a transient failure once
  // instead of leaving a broken image (a real "no access" or "missing" fails both times).
  let signed: string | undefined;
  for (let attempt = 0; attempt < 2 && !signed; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 250));
    const { data } = await supabase.storage.from("course-content").createSignedUrl(path, SIGNED_URL_SECONDS);
    signed = data?.signedUrl;
  }
  if (!signed) return notFound();

  const response = NextResponse.redirect(signed, 307);
  // The browser may reuse the redirect while the signed URL it points to is still valid.
  response.headers.set("Cache-Control", "private, max-age=300");
  return response;
}
