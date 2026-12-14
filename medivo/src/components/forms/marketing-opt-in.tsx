import { Gift } from "lucide-react";

/** Opt-in for deals and free extras by e-mail. Never pre-ticked: consent must be an active choice (AVG). */
export function MarketingOptIn({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return (
    <label className="flex items-start gap-3 rounded-lg border border-accent-blue/30 bg-sky/50 p-3.5 text-sm">
      <input type="checkbox" name="marketing" defaultChecked={defaultChecked} className="mt-0.5 size-4 shrink-0 accent-navy" />
      <span className="grid gap-0.5">
        <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
          <Gift className="size-4 text-blue" aria-hidden="true" />
          Mis geen deals en gratis extra&apos;s
        </span>
        <span className="text-muted-ink">
          Krijg als eerste kortingen, gratis oefententamens en tips vlak voor je tentamens. Hooguit een paar mails per blok, en je meldt je altijd makkelijk weer af.
        </span>
      </span>
    </label>
  );
}
