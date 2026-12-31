"use client";

import Link from "next/link";
import type { FormState } from "@/app/(auth)/actions";
import { FormMessage, SubmitButton } from "@/components/forms/fields";
import { useFormAction } from "@/components/forms/use-form-action";
import { claim } from "./actions";

export function ClaimForm({ code }: { code: string }) {
  const [state, onSubmit, pending] = useFormAction<FormState>(() => claim(code), {});
  if (state.success) return <div className="mt-8 grid max-w-md gap-4"><FormMessage success={state.success} /><Link href="/vakken" className="font-semibold text-blue hover:underline">Bekijk de vakken</Link></div>;
  return (
    <form onSubmit={onSubmit} className="mt-8 grid max-w-md gap-4">
      <FormMessage error={state.error} />
      <SubmitButton pending={pending}>Gebruik de korting</SubmitButton>
    </form>
  );
}
