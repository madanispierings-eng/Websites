import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { codeExists, referralCode } from "@/lib/referrals";
import { container } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { ClaimForm } from "./claim-form";

export const metadata: Metadata = { title: "€5 korting op je eerste vak", description: "Een vriend nodigt je uit voor MijnMedivo. Je krijgt €5 korting op je eerste vak.", robots: { index: false } };

export default async function InvitationPage({ params }: { params: Promise<{ code: string }> }) {
  const code = referralCode((await params).code);
  if (!code || !(await codeExists(code))) notFound();
  const viewer = await getViewer();
  return (
    <main id="inhoud" className={cn(container, "flex-1 py-14 lg:py-20")}>
      <div className="max-w-2xl">
        <h1 className="text-[2.1rem] font-bold leading-[1.1] tracking-[-0.03em] text-navy sm:text-5xl">Je krijgt €5 korting op je eerste vak</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-ink">Een vriend nodigt je uit voor MijnMedivo, de studieplek voor Geneeskunde in Leiden: samenvattingen, oefenvragen, flashcards en oefententamens per vak.</p>
        {viewer ? <ClaimForm code={code} /> : (
          <>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg" className="h-12 px-6 text-[0.95rem] font-semibold"><Link href={`/registreren?uitnodiging=${code}&volgende=/vakken`}>Maak een gratis account</Link></Button>
              <Link href={`/inloggen?volgende=/u/${code}`} className="font-semibold text-blue hover:underline">Ik heb al een account</Link>
            </div>
            <p className="mt-6 leading-relaxed text-muted-ink">De korting gaat er bij het afrekenen vanzelf af. Dit geldt alleen als je nog geen vak hebt gekocht, en niet samen met een andere actie.</p>
          </>
        )}
      </div>
    </main>
  );
}
