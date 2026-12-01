import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { coursePrice, pricing } from "@/lib/site";

/** Shown when content exists but the viewer has no entitlement (or is signed out): buy this course. */
export function AccessNotice({ signedIn, next }: { signedIn: boolean; next: string }) {
  const buyHref = signedIn ? "/dashboard" : "/registreren";
  const price = coursePrice();
  const perks = [
    "De volledige samenvatting en alle leerdoelen van dit vak",
    "Flashcards, oefenvragen en oefententamens met uitleg",
    "Je voortgang per onderwerp bijgehouden",
  ];
  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)]">
      <div className="border-b border-line bg-sky/60 px-6 py-8 text-center sm:px-10">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-white text-blue shadow-[var(--shadow-card)]">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-navy">Deze inhoud hoort bij het betaalde vak</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-ink">
          Koop dit vak eenmalig en je hebt toegang tot alle onderdelen.
        </p>
      </div>

      <div className="p-6 sm:p-8">
        <div className="relative rounded-xl border-2 border-accent-blue bg-white p-5">
          {price.original ? (
            <span className="absolute -top-2.5 left-5 rounded-full bg-accent-blue px-2.5 py-0.5 text-xs font-semibold text-white">
              Lanceerkorting {price.percent}%
            </span>
          ) : null}
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 className="font-semibold text-navy">Dit vak</h3>
            <p className="text-navy">
              {price.original ? <span className="mr-2 text-sm text-muted-ink line-through">{price.original}</span> : null}
              <span className="text-2xl font-bold">{price.price}</span>{" "}
              <span className="text-sm text-muted-ink">{pricing.singleCourseTerms}</span>
            </p>
          </div>
          <ul className="mt-3 space-y-1.5">
            {perks.map((p) => (
              <li key={p} className="flex items-start gap-2 text-sm text-navy/90">
                <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2.5} aria-hidden="true" />{p}
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-4 w-full font-semibold">
            <Link href={buyHref}>Koop dit vak</Link>
          </Button>
        </div>

        <p className="mt-4 text-center text-xs text-muted-ink">
          {pricing.availability}
          {!signedIn ? (
            <> · Al een account? <Link href={`/inloggen?volgende=${encodeURIComponent(next)}`} className="font-medium text-blue hover:underline">Inloggen</Link></>
          ) : null}
        </p>
      </div>
    </div>
  );
}
