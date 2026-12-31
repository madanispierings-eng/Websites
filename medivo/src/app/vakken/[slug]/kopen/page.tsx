import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { CourseSubheader } from "@/components/course/course-subheader";
import { courseCards, isForSale } from "@/components/course/course-sections";
import { Button } from "@/components/ui/button";
import { getCourse } from "@/lib/data/catalog";
import { getCourseOverview } from "@/lib/data/learning";
import { fulfillCheckoutSession, getStripe } from "@/lib/payments/stripe";
import { getCheckoutPrice } from "@/lib/referrals";
import { container, contentSoon, coursePrice, euro, pricing } from "@/lib/site";
import { createClient, getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { CheckoutForm } from "./checkout-form";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ status?: string; sessie?: string }> };

export const metadata: Metadata = { title: "Vak kopen", robots: { index: false } };

const date = (iso: string) => new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" });

/** The latest access end date the student bought for this course, if any. */
async function accessUntil(courseId: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("purchases")
    .select("access_until")
    .eq("course_id", courseId)
    .is("refunded_at", null)
    .order("access_until", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.access_until as string | undefined) ?? null;
}

export default async function BuyPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { status, sessie } = await searchParams;
  const course = await getCourse(slug);
  if (!course) notFound();
  const viewer = await getViewer();
  if (!viewer) redirect(`/inloggen?volgende=${encodeURIComponent(`/vakken/${slug}/kopen`)}`);

  // Back from Stripe: record the payment right away (the webhook does the same, whichever comes first).
  let paymentNote: "verwerkt" | "wacht" | null = null;
  if (status === "betaald" && sessie?.startsWith("cs_")) {
    const stripe = getStripe();
    try {
      const session = stripe ? await stripe.checkout.sessions.retrieve(sessie) : null;
      if (session && session.metadata?.user_id === viewer.user.id) {
        const r = await fulfillCheckoutSession(session);
        paymentNote = r.ok ? "verwerkt" : "wacht";
      }
    } catch {
      paymentNote = "wacht";
    }
  }

  const overview = await getCourseOverview(course.id);
  if (!overview.hasAccess && !isForSale(overview, course.slug)) redirect(`/vakken/${course.slug}`);
  const until = overview.hasAccess ? await accessUntil(course.id) : null;
  const price = await getCheckoutPrice(course.slug, viewer.user.id);
  const regular = coursePrice(course.slug).price;
  const allCards = courseCards(overview);
  const cards = allCards.filter((c) => c.n > 0);
  const comingSoon = cards.length < allCards.length;

  return (
    <main id="inhoud" className="flex-1">
      <CourseSubheader course={course} active="kopen" title="Vak kopen" />
      <div className={cn(container, "py-8 lg:py-12")}>
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section aria-labelledby="inhoud-titel" className="rounded-2xl border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 id="inhoud-titel" className="text-xl font-bold tracking-[-0.01em] text-navy">Wat je krijgt bij {course.title}</h2>
            <ul className="mt-5 grid gap-3">
              {cards.map((c) => (
                <li key={c.key} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  <span><span className="font-medium text-navy">{c.title}</span><span className="text-muted-ink"> · {c.countLabel(c.n)}</span></span>
                </li>
              ))}
            </ul>
            {contentSoon.includes(course.slug) ? (
              <p className="mt-5 rounded-lg border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-navy">
                De inhoud van dit vak is binnenkort beschikbaar. We leggen er de laatste hand aan; zodra het klaarstaat, kun je direct aan de slag. Je {pricing.accessMonths} maanden toegang gaan pas in op die dag.
              </p>
            ) : comingSoon ? (
              <p className="mt-5 text-xs leading-relaxed text-muted-ink">
                Onderdelen die nog worden voorbereid, komen zonder extra kosten voor je beschikbaar zodra ze klaar zijn.
              </p>
            ) : null}
          </section>

          <aside aria-labelledby="betalen-titel" className="rounded-2xl border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            {overview.hasAccess ? (
              <div className="grid gap-4">
                <h2 id="betalen-titel" className="flex items-center gap-2 text-xl font-bold text-navy">
                  <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
                  {paymentNote === "verwerkt" ? "Betaling gelukt" : "Je hebt toegang"}
                </h2>
                <p className="text-sm leading-relaxed text-muted-ink">
                  {contentSoon.includes(course.slug) ? <>Je hebt {course.title} gekocht. Je {pricing.accessMonths} maanden toegang gaan in op de dag dat de inhoud beschikbaar komt.</> : until ? <>Je hebt toegang tot {course.title} tot en met <strong className="text-navy">{date(until)}</strong>.</> : <>Je hebt toegang tot {course.title}.</>}
                  {paymentNote === "verwerkt" ? " Je ontvangt ook een betaalbewijs per e-mail." : null}
                </p>
                <Button asChild className="h-auto min-h-11 whitespace-normal py-2.5 text-center font-semibold"><Link href={`/vakken/${course.slug}`}>Naar {course.title}</Link></Button>
              </div>
            ) : paymentNote === "wacht" ? (
              <div className="grid gap-3">
                <h2 id="betalen-titel" className="text-xl font-bold text-navy">Je betaling wordt verwerkt</h2>
                <p className="text-sm leading-relaxed text-muted-ink">
                  Dit duurt meestal maar even. Ververs deze pagina over een minuut. Heb je na een kwartier nog geen toegang? Mail ons, dan lossen we het op.
                </p>
              </div>
            ) : (
              <div className="grid gap-5">
                <div>
                  <h2 id="betalen-titel" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-ink">{course.title}</h2>
                  {price.original ? (
                    <p className="mt-3 inline-flex w-fit rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-white">Lanceerkorting {price.percent}%{price.untilLabel ? ` t/m ${price.untilLabel}` : ""}</p>
                  ) : null}
                  <p className="mt-2 flex items-baseline gap-2 text-navy">
                    <span className="text-4xl font-bold tracking-[-0.02em]">{price.price}</span>
                    {price.original ? <span className="text-base text-muted-ink line-through">{price.original}</span> : null}
                  </p>
                  {price.friend || price.credit ? (
                    <dl className="mb-3 mt-3 grid gap-1 border-y border-line py-3 text-sm text-navy">
                      <div className="flex justify-between gap-4"><dt>Prijs</dt><dd className="tabular-nums">{regular}</dd></div>
                      {price.friend ? <div className="flex justify-between gap-4"><dt>Korting via je vriend</dt><dd className="tabular-nums">−{euro(price.friend / 100)}</dd></div> : null}
                      {price.credit ? <div className="flex justify-between gap-4"><dt>Je tegoed</dt><dd className="tabular-nums">−{euro(price.credit / 100)}</dd></div> : null}
                    </dl>
                  ) : null}
                  <p className="mt-1 text-sm text-muted-ink">Eenmalig, inclusief btw.</p>
                  <p className="mt-1 text-xs text-muted-ink">
                    {contentSoon.includes(course.slug)
                      ? `Je hebt ${pricing.accessMonths} maanden toegang, gerekend vanaf de dag dat de inhoud beschikbaar komt.`
                      : `Je hebt ${pricing.accessMonths} maanden toegang, gerekend vanaf de betaling.`}
                  </p>
                  <p className="mt-1 text-xs text-muted-ink">De inhoud is persoonlijk: doorsturen of op sites als Studeersnel of Stuvia zetten is niet toegestaan (zie de <Link href="/voorwaarden" className="underline underline-offset-2">voorwaarden</Link>).</p>
                </div>
                {status === "geannuleerd" ? (
                  <p role="status" className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-muted-ink">Je hebt het betalen afgebroken. Er is niets afgeschreven.</p>
                ) : null}
                <CheckoutForm slug={course.slug} price={price.price} cents={price.cents} />
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
