import type { Metadata } from "next";
import { AuthShell } from "../auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Registreren", alternates: { canonical: "/registreren" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ volgende?: string }> }) {
  const { volgende } = await searchParams;
  return (
    <AuthShell title="Maak je account aan" intro="Houd je voortgang bij en oefen per onderwerp.">
      <RegisterForm next={volgende} />
    </AuthShell>
  );
}
