"use client";

import { useFormAction } from "@/components/forms/use-form-action";
import { Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage, type ContactState } from "./actions";

export function ContactForm({ defaultName, defaultEmail }: { defaultName?: string; defaultEmail?: string }) {
  const [state, onSubmit, pending] = useFormAction<ContactState>(sendContactMessage, {});
  if (state.success) return <FormMessage success={state.success} />;
  const msgError = state.fieldErrors?.message;
  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <FormMessage error={state.error} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Naam" autoComplete="name" required defaultValue={defaultName} error={state.fieldErrors?.name} />
        <Field name="email" type="email" label="E-mailadres" autoComplete="email" required defaultValue={defaultEmail} error={state.fieldErrors?.email} />
      </div>
      <Field name="subject" label="Onderwerp" required maxLength={160} error={state.fieldErrors?.subject} />
      <div className="grid gap-1.5">
        <Label htmlFor="message" className="text-sm font-medium text-navy">Je vraag of bericht</Label>
        <Textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          aria-invalid={msgError ? true : undefined}
          aria-describedby={msgError ? "message-fout" : undefined}
          className="min-h-40 bg-white text-base sm:text-sm"
        />
        {msgError ? <p id="message-fout" className="text-sm text-danger">{msgError}</p> : null}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <SubmitButton pending={pending} className="sm:w-auto sm:justify-self-start sm:px-8">Verstuur bericht</SubmitButton>
    </form>
  );
}
