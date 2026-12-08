"use server";

import { redirect } from "next/navigation";
import { getCourse } from "@/lib/data/catalog";
import { getCourseOverview } from "@/lib/data/learning";
import { getStripe } from "@/lib/payments/stripe";
import { siteUrl } from "@/lib/env";
import { coursePrice, pricing } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";

export type CheckoutState = { error?: string };

/** Starts a Stripe Checkout for one course and sends the student there. */
export async function startCheckout(slug: string, _: CheckoutState, formData: FormData): Promise<CheckoutState> {
  if (formData.get("afstand") !== "on") {
    return { error: "Vink aan dat je toegang direct wilt laten ingaan; zonder die toestemming kunnen we het vak niet leveren." };
  }
  const [viewer, course] = await Promise.all([getViewer(), getCourse(slug)]);
  if (!course) return { error: "Dit vak bestaat niet (meer)." };
  if (!viewer?.user.email) redirect(`/inloggen?volgende=${encodeURIComponent(`/vakken/${slug}/kopen`)}`);
  if ((await getCourseOverview(course.id)).hasAccess) redirect(`/vakken/${slug}/kopen`);

  const stripe = getStripe();
  if (!stripe) return { error: "Betalen is op dit moment nog niet mogelijk. Probeer het later opnieuw." };

  const price = coursePrice();
  const name = `${course.title}: toegang voor ${pricing.accessMonths} maanden`;
  const consent = "Je hebt ingestemd met directe levering: je toegang gaat meteen in en je verliest daarmee je herroepingsrecht.";
  let url: string | null = null;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "nl",
      line_items: [{
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: price.cents,
          product_data: { name, description: `MijnMedivo. ${consent}` },
        },
      }],
      customer_email: viewer.user.email,
      client_reference_id: viewer.user.id,
      metadata: { user_id: viewer.user.id, course_id: course.id, course_slug: course.slug, consent_immediate_delivery: "yes" },
      payment_intent_data: {
        description: `MijnMedivo ${name}. ${consent}`,
        metadata: { user_id: viewer.user.id, course_id: course.id },
      },
      custom_text: { submit: { message: consent } },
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
