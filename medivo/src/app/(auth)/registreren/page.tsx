import type { Metadata } from "next";
import { referralCode } from "@/lib/referrals";
import { AuthShell } from "../auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Registreren", alternates: { canonical: "/registreren" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ volgende?: string; uitnodiging?: string }> }) {
  const { volgende, uitnodiging } = await searchParams;
  const invitation = referralCode(uitnodiging);
  return (
    <AuthShell title="Maak je account aan" intro={invitation ? "Je bent uitgenodigd: bij je eerste vak gaat er €5 af." : "Houd je voortgang bij en oefen per onderwerp."}>
      <RegisterForm next={volgende} invitation={invitation} />
    </AuthShell>
  );
}
