"use server";

import { redirect } from "next/navigation";
import { getCourse } from "@/lib/data/catalog";
import { isForSale } from "@/components/course/course-sections";
import { getCourseOverview } from "@/lib/data/learning";
import { getStripe } from "@/lib/payments/stripe";
import { siteUrl } from "@/lib/env";
import { getCheckoutPrice } from "@/lib/referrals";
import { getViewer } from "@/lib/supabase/server";

export type CheckoutState = { error?: string };

/** Starts a Stripe Checkout for one course and sends the student there. */
export async function startCheckout(slug: string, shownCents: number): Promise<CheckoutState> {
  const [viewer, course] = await Promise.all([getViewer(), getCourse(slug)]);
  if (!course) return { error: "Dit vak bestaat niet (meer)." };
  if (!viewer?.user.email) redirect(`/inloggen?volgende=${encodeURIComponent(`/vakken/${slug}/kopen`)}`);
  const overview = await getCourseOverview(course.id);
  if (overview.hasAccess) redirect(`/vakken/${slug}/kopen`);
  if (!isForSale(overview, course.slug)) return { error: "Dit vak is nog niet te koop." };

  const stripe = getStripe();
  if (!stripe) return { error: "Betalen is op dit moment nog niet mogelijk. Probeer het later opnieuw." };

  const price = await getCheckoutPrice(course.slug, viewer.user.id);
  // Never charge another amount than the page showed.
  if (price.cents !== shownCents) return { error: "De prijs is net veranderd. Ververs de pagina om de nieuwe prijs te zien." };
  const name = `MijnMedivo: ${course.title}`;
  const consent = "Directe toegang na betaling; het herroepingsrecht vervalt daarmee.";
  let url: string | null = null;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Always charge in euros, the price shown on the site (no local-currency conversion).
      adaptive_pricing: { enabled: false },
      locale: "nl",
      line_items: [{
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: price.cents,
          product_data: { name, description: consent },
        },
      }],
      customer_email: viewer.user.email,
      client_reference_id: viewer.user.id,
      metadata: { user_id: viewer.user.id, course_id: course.id, course_slug: course.slug, consent_immediate_delivery: "yes", ...(price.creditIds.length ? { credit_ids: price.creditIds.join(",") } : {}) },
      payment_intent_data: {
        description: `${name}. ${consent}`,
        metadata: { user_id: viewer.user.id, course_id: course.id },
      },
      success_url: `${siteUrl}/vakken/${course.slug}/kopen?status=betaald&sessie={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/vakken/${course.slug}/kopen?status=geannuleerd`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    });
    url = session.url;
  } catch (e) {
    console.error("checkout.sessions.create failed", e instanceof Error ? e.message : e);
  }
  if (!url) return { error: "Het afrekenen kon niet worden gestart. Probeer het opnieuw." };
  redirect(url);
}
