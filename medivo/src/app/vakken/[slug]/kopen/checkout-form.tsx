"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useFormAction } from "@/components/forms/use-form-action";
import { FormMessage, SubmitButton } from "@/components/forms/fields";
import { startCheckout, type CheckoutState } from "./actions";

export function CheckoutForm({ slug, price, cents }: { slug: string; price: string; cents: number }) {
  const [state, onSubmit, pending] = useFormAction<CheckoutState>(() => startCheckout(slug, cents), {});
  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <FormMessage error={state.error} />
      <SubmitButton pending={pending}>
        <Lock className="size-4" aria-hidden="true" /> Afrekenen ({price})
      </SubmitButton>
      <p className="text-center text-xs leading-relaxed text-muted-ink">
        Je betaalt veilig via Stripe met iDEAL of een betaalkaart. Door af te rekenen krijg je direct toegang en vervalt je
        herroepingsrecht (<Link href="/voorwaarden" className="underline underline-offset-2 hover:text-navy" target="_blank">voorwaarden</Link>).
      </p>
    </form>
  );
}
