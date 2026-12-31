import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AccountGate({ next, title, text, onBack }: { next: string; title: string; text: string; onBack?: () => void }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
      <h2 className="text-xl font-semibold text-navy">{title}</h2>
      <p className="mt-2 max-w-xl leading-relaxed text-muted-ink">{text}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button asChild size="lg"><Link href={`/registreren?volgende=${encodeURIComponent(next)}`}>Gratis account maken</Link></Button>
        <Link href={`/inloggen?volgende=${encodeURIComponent(next)}`} className="text-sm font-semibold text-blue hover:underline">Ik heb al een account</Link>
        {onBack ? <button type="button" onClick={onBack} className="text-sm font-semibold text-muted-ink hover:text-navy">Terug naar level 1</button> : null}
      </div>
    </div>
  );
}
