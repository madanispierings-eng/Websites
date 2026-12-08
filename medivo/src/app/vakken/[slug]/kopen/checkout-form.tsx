"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useFormAction } from "@/components/forms/use-form-action";
import { FormMessage, SubmitButton } from "@/components/forms/fields";
import { startCheckout, type CheckoutState } from "./actions";

export function CheckoutForm({ slug, price }: { slug: string; price: string }) {
  const [state, onSubmit, pending] = useFormAction<CheckoutState>(startCheckout.bind(null, slug), {});
  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <FormMessage error={state.error} />
      <label className="flex items-start gap-3 text-sm leading-relaxed text-navy">
        <input type="checkbox" name="afstand" required className="mt-1 size-4 shrink-0 accent-navy" />
        <span>
          Ik wil dat mijn toegang direct na betaling ingaat. Ik weet dat ik daardoor mijn herroepingsrecht verlies (
          <Link href="/voorwaarden" className="font-medium text-blue hover:underline" target="_blank">algemene voorwaarden</Link>).
        </span>
      </label>
      <SubmitButton pending={pending}>
        <Lock className="size-4" aria-hidden="true" /> Afrekenen ({price})
      </SubmitButton>
      <p className="text-center text-xs text-muted-ink">Je betaalt veilig via Stripe met iDEAL of een betaalkaart.</p>
    </form>
  );
}
