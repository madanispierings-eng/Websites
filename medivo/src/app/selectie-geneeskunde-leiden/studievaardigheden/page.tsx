import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { StudySkills } from "@/components/selectie/study-skills";
import { TipList } from "@/components/selectie/tip-list";
import { studyTips } from "@/lib/selectie/gids";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

const base = "/selectie-geneeskunde-leiden";
export const metadata: Metadata = {
  title: "Studievaardighedentest Geneeskunde Leiden oefenen",
  description: "Oefen de studievaardighedentest van de selectie Geneeskunde in Leiden. Een oefentest van 80 stellingen op tijd, 22 situaties en uitleg waarom een antwoord sterk of zwak is.",
  alternates: { canonical: `${base}/studievaardigheden` },
};

export default async function StudySkillsPage() {
  const viewer = await getViewer();
  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <Breadcrumbs items={[{ href: base, label: "Selectie Geneeskunde Leiden" }, { label: "Studievaardighedentest" }]} back />
      <h1 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">Studievaardighedentest oefenen</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-ink">
        Een vragenlijst van ongeveer een kwartier over hoe jij studeert. Doe de oefentest op tijd, oefen met situaties en lees per eigenschap waarom een antwoord sterk of zwak is.
      </p>
      <p className="mt-5 max-w-3xl rounded-lg border border-warn-line bg-warn-soft p-4 leading-relaxed text-navy">
        <strong>Dit is een onderbouwde inschatting.</strong> De tien eigenschappen komen van NOA, de maker van de test. Hoe de antwoorden precies tellen, is geheim. Leiden zegt ook niet hoe de vragen eruitzien. In een folder van NOA over de algemene versie staan stellingen met vijf keuzes, van helemaal oneens tot helemaal eens. Die vorm gebruiken wij ook. Onze beoordeling is gebaseerd op de beschrijving van NOA, uitspraken van Leiden en onderzoek naar studiesucces. De stellingen en situaties hebben we zelf geschreven.
      </p>
      <div className="mt-8"><StudySkills signedIn={Boolean(viewer)} next={`${base}/studievaardigheden`} /></div>
      <section className="mt-14" aria-labelledby="tips"><h2 id="tips" className="mb-6 text-2xl font-semibold text-navy">Zo ga je de echte test in</h2><TipList tips={studyTips} /></section>
    </main>
  );
}
