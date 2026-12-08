import type Stripe from "stripe";
import { fulfillCheckoutSession, getStripe, refundPayment } from "@/lib/payments/stripe";

// Stripe calls this endpoint after a payment. The signature check makes sure the event really comes from Stripe.
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!stripe || !secret || !signature) return new Response("Not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const result = await fulfillCheckoutSession(event.data.object);
      // A database error makes Stripe retry the event later; an unpaid session simply waits for the next event.
      if (!result.ok && result.reason === "error") return new Response("Fulfilment failed", { status: 500 });
      break;
    }
    case "charge.refunded": {
      const charge = event.data.object;
      const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (pi && charge.refunded) await refundPayment(pi);
      break;
    }
  }
  return Response.json({ received: true });
}
