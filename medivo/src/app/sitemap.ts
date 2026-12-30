import type { MetadataRoute } from "next";
import { getCourses } from "@/lib/data/catalog";
import { getPreviewCourses } from "@/lib/data/learning";
import { siteUrl } from "@/lib/env";
import { selectionOpen, selectionPath as selection } from "@/lib/site";
import { parts } from "@/lib/selectie";
import { days } from "@/lib/selectie/dagen";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, previews] = await Promise.all([getCourses(), getPreviewCourses()]);
  const pages = ["", "/vakken", "/over-ons", "/veelgestelde-vragen", "/contact", "/voorwaarden", "/privacy", "/disclaimer"];
  return [
    ...(selectionOpen ? [{ url: `${siteUrl}${selection}`, changeFrequency: "weekly" as const, priority: 0.9 },
    ...[...parts.flatMap((p) => [`/oefenen/${p.id}`, `/oefenen/${p.id}/theorie`]), "/toetsmodus", "/studievaardigheden", ...days.map((d) => `/onderwijsdag/${d.id}`)]
      .map((p) => ({ url: `${siteUrl}${selection}${p}`, changeFrequency: "monthly" as const, priority: 0.6 }))] : []),
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    // Public course pages only; summaries and practice are premium and kept out of the index.
    ...courses.flatMap((c) => [
      { url: `${siteUrl}/vakken/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 },
      { url: `${siteUrl}/vakken/${c.slug}/leerdoelen`, changeFrequency: "monthly" as const, priority: 0.5 },
      { url: `${siteUrl}/vakken/${c.slug}/tentamens`, changeFrequency: "monthly" as const, priority: 0.5 },
    ]),
    // The free lecture ("Gratis kijkje") is real, public content.
    ...previews.map((p) => ({ url: `${siteUrl}/vakken/${p.slug}/gratis-kijkje`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
