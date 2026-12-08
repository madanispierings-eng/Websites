"use client";

import { useFormAction } from "@/components/forms/use-form-action";
import { Field, FormMessage } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { FormState } from "@/app/(auth)/actions";
import { deleteAccount } from "./actions";

export function DeleteAccountForm() {
  const [state, onSubmit, pending] = useFormAction<FormState>(deleteAccount, {});
  return (
    <details className="group" open={Boolean(state.error)}>
      <summary className="cursor-pointer text-sm font-medium text-navy underline-offset-2 hover:underline">
        Ik wil mijn account verwijderen
      </summary>
    <form onSubmit={onSubmit} className="mt-4 grid gap-4">
      <p className="text-sm text-muted-ink">
        Je account, voortgang, antwoorden en gemarkeerde vragen worden direct en definitief verwijderd. Dit kun je niet ongedaan maken.
        Gegevens over aankopen bewaren we alleen zolang de wet dat verplicht.
      </p>
      <FormMessage error={state.error} />
      <Field name="password" label="Je wachtwoord" type="password" autoComplete="current-password" required />
      <Field name="confirm" label="Typ VERWIJDER om te bevestigen" autoComplete="off" required />
      <Button type="submit" variant="destructive" disabled={pending} aria-disabled={pending} className="h-11 w-auto justify-self-start px-5 font-semibold">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Account definitief verwijderen
      </Button>
    </form>
    </details>
  );
}
