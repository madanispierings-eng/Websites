"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const KEY = "mm-inapp-nav";

/** Mounted once in the root layout: remembers that this tab has navigated within the site. */
export function NavTracker() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    try { sessionStorage.setItem(KEY, "1"); } catch {}
  }, [pathname]);
  return null;
}

/**
 * Goes back to the previous screen, like the browser's back button, so the student returns to where
 * they had scrolled. Without an earlier page on this site (opened in a new tab, from a link or Google)
 * it goes to `fallback` instead of leaving the site.
 */
export function BackButton({ fallback }: { fallback: string }) {
  const router = useRouter();
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    let inApp = false;
    try { inApp = sessionStorage.getItem(KEY) === "1"; } catch {}
    if (inApp && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  };
  return (
    <a
      href={fallback}
      onClick={onClick}
      aria-label="Terug naar het vorige scherm"
      className="inline-flex size-7 items-center justify-center rounded-full border border-line bg-white text-navy transition-colors hover:bg-navy/5"
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
    </a>
  );
}
