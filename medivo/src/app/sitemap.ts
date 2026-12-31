import type { MetadataRoute } from "next";
import { getCourses } from "@/lib/data/catalog";
import { getCourseOverview, getPreviewCourses } from "@/lib/data/learning";
import { siteUrl } from "@/lib/env";
import { selectionOpen, selectionPath as selection } from "@/lib/site";
import { parts } from "@/lib/selectie";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, previews] = await Promise.all([getCourses(), getPreviewCourses()]);
  const overviews = await Promise.all(courses.map((c) => getCourseOverview(c.id)));
  const pages = ["", "/vakken", "/over-ons", "/veelgestelde-vragen", "/contact", "/voorwaarden", "/privacy", "/disclaimer"];
  return [
    ...(selectionOpen ? [{ url: `${siteUrl}${selection}`, changeFrequency: "weekly" as const, priority: 0.9 },
    ...[...parts.flatMap((p) => [`/oefenen/${p.id}`, `/oefenen/${p.id}/theorie`]), "/toetsmodus", "/studievaardigheden"]
      .map((p) => ({ url: `${siteUrl}${selection}${p}`, changeFrequency: "monthly" as const, priority: 0.6 }))] : []),
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    // Public course pages with content only; summaries and practice are premium and kept out of the index.
    ...courses.flatMap((c, i) => {
      const { exams, summaries, questions, objectives } = overviews[i], url = `${siteUrl}/vakken/${c.slug}`;
      return [
        ...(exams || summaries || questions ? [{ url, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
        ...(objectives ? [{ url: `${url}/leerdoelen`, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
        ...(exams ? [{ url: `${url}/tentamens`, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
      ];
    }),
    // The free lecture ("Gratis kijkje") is real, public content.
    ...previews.map((p) => ({ url: `${siteUrl}/vakken/${p.slug}/gratis-kijkje`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
