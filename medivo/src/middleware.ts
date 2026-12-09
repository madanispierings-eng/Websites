import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Skip static files and images; everything else gets a fresh session. /inhoud/ (stored course images)
  // is skipped too: a long summary requests over a hundred of them at once, and verifying the session
  // for each one in parallel made some fail. The page request itself already refreshed the session.
  matcher: ["/((?!api/stripe|inhoud/|_next/static|_next/image|images/|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"],
};
