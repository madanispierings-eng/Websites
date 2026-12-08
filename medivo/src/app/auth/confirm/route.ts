import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/redirect";

// Landing point for e-mail links (sign-up confirmation, password recovery).
//
// A token_hash link is NOT verified here: mail scanners (Outlook Safe Links, Gmail, virus scanners)
// open every link in an e-mail with a GET request, which would use up the one-time token before the
// person clicks it. Instead we show /bevestigen, where the person presses a button (a POST that
// scanners don't do).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("volgende"));

  if (tokenHash && type) {
    const url = new URL("/bevestigen", request.url);
    url.searchParams.set("token_hash", tokenHash);
    url.searchParams.set("type", type);
    url.searchParams.set("volgende", next);
    return NextResponse.redirect(url);
  }

  const supabase = await createClient();
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }
  return NextResponse.redirect(new URL("/inloggen?link=ongeldig", request.url));
}
