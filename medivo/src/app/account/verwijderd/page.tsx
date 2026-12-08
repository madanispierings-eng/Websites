import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/app/(auth)/auth-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Account verwijderd", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Je account is verwijderd" intro="Je account en je voortgang zijn definitief verwijderd. Bedankt dat je MijnMedivo hebt gebruikt.">
      <Button asChild className="h-11 w-full font-semibold">
        <Link href="/">Naar de homepage</Link>
      </Button>
    </AuthShell>
  );
}
