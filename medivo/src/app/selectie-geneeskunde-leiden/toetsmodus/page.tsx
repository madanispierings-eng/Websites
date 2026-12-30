import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AccountGate } from "@/components/selectie/account-gate";
import { MockTest } from "@/components/selectie/mock-test";
import { StandingNote } from "@/components/selectie/standing-note";
import { TipList } from "@/components/selectie/tip-list";
import { dayTips } from "@/lib/selectie/gids";
import { getSelectionResults, getStandings } from "@/lib/selectie/server";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

const base = "/selectie-geneeskunde-leiden";
export const metadata: Metadata = {
  title: "Toetsmodus capaciteitentest Geneeskunde Leiden",
  description: "Oefen de capaciteitentest van de selectie Geneeskunde in Leiden: acht onderdelen op tijd, en zie hoe je scoort tegenover andere oefenaars. Gratis.",
  alternates: { canonical: `${base}/toetsmodus` },
};

export default async function MockPage() {
  const [viewer, results] = await Promise.all([getViewer(), getSelectionResults()]);
  const last = results.find((r) => r.kind === "proeftoets") ?? results.find((r) => r.kind === "halve-proeftoets");
  const standing = last ? await getStandings(last.kind) : null;
  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <Breadcrumbs items={[{ href: base, label: "Selectie Geneeskunde Leiden" }, { label: "Toetsmodus" }]} back />
      <h1 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">Toetsmodus</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-ink">
        Zo maak je de capaciteitentest op de dag zelf: alle acht onderdelen achter elkaar en op tijd. Je ziet pas na afloop wat je goed en fout had, en hoe je scoort tegenover andere oefenaars.
      </p>
      {last ? (
        <section className="mt-8 rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7" aria-labelledby="stand">
          <h2 id="stand" className="text-xl font-semibold text-navy">Waar je nu staat</h2>
          <p className="mb-5 mt-1.5 text-muted-ink">Je laatste {last.kind === "proeftoets" ? "hele" : "halve"} toets: {last.correct} van de {last.total} goed.</p>
          {standing ? <StandingNote standing={standing.all} /> : null}
        </section>
      ) : null}
      <div className="mt-8">{viewer ? <MockTest /> : <AccountGate next={`${base}/toetsmodus`} title="De toetsmodus is gratis met een account" text="We bewaren je score, zodat je ziet hoe je vooruitgaat en hoe je scoort in vergelijking met andere oefenaars." />}</div>
      <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-ink">Het aantal vragen en de tijd per onderdeel hebben we zelf gekozen. Samen duren ze 102 minuten, de tijd die eerdere kandidaten noemen. NOA en Leiden maken de precieze indeling niet bekend.</p>
      <section className="mt-12" aria-labelledby="tips"><h2 id="tips" className="mb-6 text-2xl font-semibold text-navy">Zo haal je het meeste uit je tijd</h2><TipList tips={dayTips} /></section>
    </main>
  );
}
