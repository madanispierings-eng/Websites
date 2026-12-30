import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { TheoryBlocks } from "@/components/selectie/theory-blocks";
import { TipList } from "@/components/selectie/tip-list";
import { Button } from "@/components/ui/button";
import { getPart } from "@/lib/selectie";
import { partTips } from "@/lib/selectie/gids";
import { theory } from "@/lib/selectie/theorie";
import { container, selectionPath as base } from "@/lib/site";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ onderdeel: string }> };
const h2 = "scroll-mt-24 text-2xl font-semibold tracking-[-0.01em] text-navy";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const part = getPart((await params).onderdeel);
  if (!part) return {};
  return {
    title: `${part.title}: uitleg en trucjes voor de selectie Geneeskunde`,
    description: `Zo werkt het onderdeel ${part.title.toLowerCase()} van de capaciteitentest: de aanpak, de technieken met uitgewerkte voorbeelden en handige trucjes.`,
    alternates: { canonical: `${base}/oefenen/${part.id}/theorie` },
  };
}

const levels = (l: number[]) => (l.length === 1 ? `Level ${l[0]}` : `Level ${l.slice(0, -1).join(", ")} en ${l[l.length - 1]}`);

export default async function TheoryPage({ params }: Props) {
  const part = getPart((await params).onderdeel);
  if (!part) notFound();
  const t = theory[part.id], tips = partTips[part.id], practice = `${base}/oefenen/${part.id}`;
  const toc = [{ id: "aanpak", title: "De vaste aanpak" }, ...t.sections, { id: "trucjes", title: "Trucjes" }, { id: "valkuilen", title: "Waar het misgaat" }];
  return (
    <main id="inhoud" className={cn(container, "flex-1 pb-16 pt-6")}>
      <Breadcrumbs items={[{ href: base, label: "Selectie Geneeskunde Leiden" }, { href: practice, label: part.title }, { label: "Theorie" }]} back />
      <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-navy sm:text-[2.5rem]">{part.title}: de theorie</h1>
          <div className="mt-4 max-w-2xl space-y-4 text-lg leading-relaxed text-navy/90">{t.intro.map((p) => <p key={p}>{p}</p>)}</div>

          <div className="mt-12 space-y-14">
            <section aria-labelledby="aanpak">
              <h2 id="aanpak" className={h2}>De vaste aanpak</h2>
              <ol className="mt-4 max-w-2xl space-y-3">
                {part.steps.map((s, i) => (
                  <li key={s} className="grid grid-cols-[1.75rem_1fr] gap-3 leading-relaxed text-navy/90">
                    <span className="flex size-7 items-center justify-center rounded-full bg-sky-strong text-sm font-semibold text-navy" aria-hidden="true">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </section>
            {t.sections.map((s) => (
              <section key={s.id} aria-labelledby={s.id}>
                <h2 id={s.id} className={h2}>{s.title}</h2>
                <p className="mt-1 text-sm text-muted-ink">{levels(s.levels)}</p>
                <TheoryBlocks part={part.id} blocks={s.blocks} />
              </section>
            ))}
            <section aria-labelledby="trucjes">
              <h2 id="trucjes" className={cn(h2, "mb-5")}>Trucjes</h2>
              <TipList tips={t.tricks} />
            </section>
            <section aria-labelledby="valkuilen" className="grid gap-8 md:grid-cols-2">
              <div>
                <h2 id="valkuilen" className={h2}>Waar het misgaat</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-navy/90 marker:text-accent-blue">{tips.traps.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
              <div>
                <h2 className={h2}>Je tempo</h2>
                <p className="mt-3 leading-relaxed text-navy/90">Werk eerst rustig en foutloos. Snelheid komt vanzelf als je de methode niet meer hoeft te bedenken. {tips.pace}</p>
                <p className="mt-3 leading-relaxed text-navy/90">{tips.train}</p>
              </div>
            </section>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-xl bg-navy p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div><h2 className="text-xl font-semibold">Klaar om te oefenen?</h2><p className="mt-1.5 max-w-md leading-relaxed text-white/85">Begin op level 1 en werk omhoog. Bij elk level vind je een link terug naar de uitleg die erbij hoort.</p></div>
            <Button asChild size="lg" variant="secondary"><Link href={practice}>Naar de levels <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </div>
        <nav aria-label="Op deze pagina" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="font-semibold text-navy">Op deze pagina</p>
            <ul className="mt-3 space-y-2.5 text-[0.95rem]">{toc.map((x) => <li key={x.id}><a href={`#${x.id}`} className="text-muted-ink hover:text-blue hover:underline">{x.title}</a></li>)}</ul>
            <Link href={practice} className="mt-5 inline-block font-semibold text-blue hover:underline">Naar de levels</Link>
          </div>
        </nav>
      </div>
    </main>
  );
}
