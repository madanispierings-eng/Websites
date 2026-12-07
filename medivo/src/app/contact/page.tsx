import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircleQuestion } from "lucide-react";
import { getViewer } from "@/lib/supabase/server";
import { company, container, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Een vraag over MijnMedivo, je account of de studiestof? Stuur ons een bericht.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const viewer = await getViewer();
  return (
    <main id="inhoud" className="flex-1">
      <section className="bg-gradient-to-b from-[#eef4fb] to-canvas">
        <div className={cn(container, "grid gap-10 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16 lg:py-20")}>
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.03em] text-navy sm:text-5xl">Contact</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-ink">
              Heb je een vraag over MijnMedivo, je account, een betaling of de studiestof? Of zie je een fout in een samenvatting
              of oefenvraag? Laat het ons weten via het formulier. We reageren zo snel mogelijk.
            </p>
            <div className="mt-8 grid gap-4">
              <div className="flex gap-3">
                <Mail className="mt-0.5 size-5 shrink-0 text-blue" aria-hidden="true" />
                <p className="leading-relaxed text-muted-ink">
                  Liever mailen? Dat kan via{" "}
                  <a href={`mailto:${site.email}`} className="font-semibold text-navy underline-offset-2 hover:underline">{site.email}</a>.
                </p>
              </div>
              <div className="flex gap-3">
                <MessageCircleQuestion className="mt-0.5 size-5 shrink-0 text-blue" aria-hidden="true" />
                <p className="leading-relaxed text-muted-ink">
                  Veel antwoorden over toegang, prijzen en je account staan al bij de{" "}
                  <Link href="/veelgestelde-vragen" className="font-semibold text-navy underline-offset-2 hover:underline">veelgestelde vragen</Link>.
                </p>
              </div>
            </div>
            <div className="mt-8 rounded-xl border border-line bg-white/70 p-5 text-sm leading-relaxed text-muted-ink">
              <h2 className="font-semibold text-navy">Bedrijfsgegevens</h2>
              <p className="mt-2">
                {company.name} ({company.form})<br />
                {company.street}<br />
                {company.postcode} {company.city}<br />
                KvK {company.kvk}
                {company.vatId ? <><br />btw-id {company.vatId}</> : null}
              </p>
              <p className="mt-3">
                Denk je dat er inhoud op MijnMedivo staat waarop jij rechten hebt? Mail ons, dan bekijken we je melding binnen vijf werkdagen.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="mb-6 text-xl font-semibold text-navy">Stuur een bericht</h2>
            <ContactForm defaultName={viewer?.fullName ?? undefined} defaultEmail={viewer?.user.email ?? undefined} />
            <p className="mt-5 text-xs leading-relaxed text-muted-ink">
              We gebruiken je naam en e-mailadres alleen om je vraag te beantwoorden. Zie de{" "}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-navy">privacyverklaring</Link>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
