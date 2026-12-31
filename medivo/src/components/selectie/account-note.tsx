import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Says what works without an account and what an account adds; shown to visitors who are not signed in. */
export function AccountNote({ next, title = "Bewaar je voortgang met een gratis account", text, className }: { next: string; title?: string; text: string; className?: string }) {
  const to = encodeURIComponent(next);
  return (
    <div className={cn("flex flex-col items-start justify-between gap-4 rounded-xl border border-line bg-white p-5 sm:p-6 md:flex-row md:items-center", className)}>
      <div><p className="text-lg font-semibold text-navy">{title}</p><p className="mt-1 max-w-xl leading-relaxed text-navy/90">{text}</p></div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 md:flex-col md:items-stretch md:text-center">
        <Button asChild size="lg"><Link href={`/registreren?volgende=${to}`}>Gratis account maken</Link></Button>
        <Link href={`/inloggen?volgende=${to}`} className="py-1 text-sm font-semibold text-blue hover:underline">Ik heb al een account</Link>
      </div>
    </div>
  );
}
