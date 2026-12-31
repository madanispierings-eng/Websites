import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AccountGate } from "@/components/selectie/account-gate";
import { MockTest } from "@/components/selectie/mock-test";
import { StandingNote } from "@/components/selectie/standing-note";
import { TipList } from "@/components/selectie/tip-list";
import { parts } from "@/lib/selectie";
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
      <h1 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">Capaciteitentest oefenen op tijd</h1>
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
      <section className="mt-12 grid gap-8 lg:grid-cols-2" aria-labelledby="opbouw">
        <div className="max-w-xl space-y-4 leading-relaxed text-navy/90">
          <h2 id="opbouw" className="text-2xl font-semibold text-navy">Zo zit de test in elkaar</h2>
          <p>Je maakt de onderdelen één voor één. Elk onderdeel heeft een eigen klok. Is de tijd om, dan stopt dat onderdeel en ga je door naar het volgende.</p>
          <p>Binnen een onderdeel worden de vragen steeds moeilijker. Bijna niemand krijgt alles af. Het gaat erom dat je zo veel mogelijk vragen goed hebt voordat de tijd om is.</p>
          <p className="text-sm text-muted-ink">Leiden en NOA schrijven dat elk onderdeel een tijdslimiet heeft, maar niet hoelang die is. De aantallen en minuten hiernaast hebben we daarom zelf gekozen. Het totaal van 102 minuten komt van eerdere kandidaten.</p>
        </div>
        <table className="w-full self-start text-left text-navy">
          <thead><tr className="border-b border-line text-sm text-muted-ink"><th scope="col" className="py-2 font-medium">Onderdeel</th><th scope="col" className="py-2 text-right font-medium">Vragen</th><th scope="col" className="py-2 text-right font-medium">Minuten</th></tr></thead>
          <tbody className="divide-y divide-line">{parts.map((p) => <tr key={p.id}><th scope="row" className="py-2.5 font-medium">{p.title}</th><td className="py-2.5 text-right tabular-nums">{p.items}</td><td className="py-2.5 text-right tabular-nums">{p.minutes}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="mt-12" aria-labelledby="tips"><h2 id="tips" className="mb-6 text-2xl font-semibold text-navy">Zo haal je het meeste uit je tijd</h2><TipList tips={dayTips} /></section>
    </main>
  );
}
