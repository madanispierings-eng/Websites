import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/forms/fields";
import { safeNext } from "@/lib/redirect";
import { AuthShell } from "../auth-shell";
import { confirmEmailLink } from "../actions";

export const metadata: Metadata = { title: "Bevestigen", robots: { index: false } };

const COPY: Record<string, { title: string; intro: string; button: string }> = {
  recovery: {
    title: "Nieuw wachtwoord instellen",
    intro: "Klik op de knop om verder te gaan en een nieuw wachtwoord te kiezen.",
    button: "Ga verder",
  },
  email_change: {
    title: "Nieuw e-mailadres bevestigen",
    intro: "Klik op de knop om je nieuwe e-mailadres te bevestigen.",
    button: "E-mailadres bevestigen",
  },
};
const DEFAULT_COPY = {
  title: "Bevestig je e-mailadres",
  intro: "Nog één klik: bevestig je e-mailadres en begin met studeren.",
  button: "E-mailadres bevestigen",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; volgende?: string }>;
}) {
  const { token_hash: tokenHash, type, volgende } = await searchParams;
  if (!tokenHash || !type) redirect("/inloggen?link=ongeldig");
  const copy = COPY[type] ?? DEFAULT_COPY;
  return (
    <AuthShell title={copy.title} intro={copy.intro}>
      <form action={confirmEmailLink} className="grid gap-5">
        <input type="hidden" name="token_hash" value={tokenHash} />
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="volgende" value={safeNext(volgende)} />
        <SubmitButton>{copy.button}</SubmitButton>
      </form>
    </AuthShell>
  );
}
