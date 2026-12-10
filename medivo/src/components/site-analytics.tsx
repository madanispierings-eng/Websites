"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Anonymous visitor counts through Vercel Web Analytics: no cookies, no personal data. Query strings are
 * dropped (they can hold login tokens or search terms) and the admin and login-link pages are not counted.
 */
function clean(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/auth")) return null;
  url.search = "";
  return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={clean} />;
}
