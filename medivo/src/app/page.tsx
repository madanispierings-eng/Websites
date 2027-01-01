import { UniversityChoice } from "@/components/university-choice";
import { UniversityHome } from "@/components/university-home";
import { getCourses } from "@/lib/data/catalog";
import { siteUrl } from "@/lib/env";
import { selectionOpen, site } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { getEnvironment } from "@/lib/universities";

// Tells search engines the site's name, so a search for "MijnMedivo" shows this site with its own name.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "MijnMedivo",
      alternateName: ["Medivo", "Mijn Medivo", "mijnmedivo.nl"],
      inLanguage: "nl-NL",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "MijnMedivo",
      alternateName: ["Medivo", "Mijn Medivo"],
      url: siteUrl,
      logo: `${siteUrl}/mijnmedivo-mark.png`,
      description: site.description,
      sameAs: site.socials.map((s) => s.href),
    },
  ],
};

/** The main screen: all universities you may see. With only one there is nothing to choose and it is that university's home page. */
export default async function HomePage() {
  const [courses, viewer, { all, choice }] = await Promise.all([getCourses(), getViewer(), getEnvironment()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      {choice ? (
        <main id="inhoud" className="flex-1">
          <UniversityChoice universities={all} courses={courses} selection={selectionOpen || viewer?.role === "admin"} />
        </main>
      ) : (
        <UniversityHome university={all[0]} />
      )}
    </>
  );
}
