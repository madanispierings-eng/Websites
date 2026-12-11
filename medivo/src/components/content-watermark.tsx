import type { Viewer } from "@/lib/supabase/server";

/** The text of the personal mark: who is reading this (name and e-mail). */
export function watermarkText(viewer: Viewer | null): string | null {
  return viewer ? [viewer.fullName, viewer.user.email].filter(Boolean).join(" · ") : null;
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * A faint, tiled personal mark over the course content (questions, flashcards, lists), so a
 * screenshot or copy can be traced to the account. Put it inside a `relative` wrapper; it covers
 * that wrapper and never catches clicks or selection.
 */
export function ContentWatermark({ viewer }: { viewer: Viewer | null }) {
  const text = watermarkText(viewer);
  if (!text) return null;
  const w = Math.max(320, text.length * 7 + 80);
  const h = Math.round(w * 0.45 + 60); // tall enough for the tilted line
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" transform="rotate(-24 ${w / 2} ${h / 2})" ` +
    `font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" font-weight="500" fill="#1e2a4a" fill-opacity="0.07">${xml(text)}</text></svg>`;
  return (
    <div
      aria-hidden
      data-watermark
      className="pointer-events-none absolute inset-0 z-20 select-none print:hidden"
      style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, backgroundRepeat: "repeat" }}
    />
  );
}
