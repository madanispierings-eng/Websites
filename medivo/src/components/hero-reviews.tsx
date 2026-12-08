"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One elegant, auto rotating student review inside the hero. Content is real student feedback reported
 * by the course team; keep it that way. The 9,3 is the average they gave. No invented review counts.
 */

const RATING = "9,3";
const reviews = [
  {
    text: "Het systeem werkt erg goed. De oefenvragen sluiten goed aan bij de stof en het is fijn dat je direct uitleg en feedback krijgt. De oefententamens kwamen bijna één op één overeen met het echte tentamen. Zo kon ik goed zien welke stof ik al beheerste en welke ik nog een keer moest doornemen.",
    who: "Student Geneeskunde · jaar 2",
  },
  { text: "De oefenvragen en oefententamens kwamen echt overeen met de tentamenvragen.", who: "Student Geneeskunde · jaar 2" },
  { text: "Heldere en complete samenvattingen met precies de stof die je voor het tentamen nodig hebt.", who: "Student Geneeskunde · jaar 2" },
  { text: "Bij elke oefenvraag staat uitleg, dus je leert echt van je fouten.", who: "Student Geneeskunde · jaar 2" },
  {
    text: "Anatomie voelde als mijn slechtste onderwerp, dus daar wilde ik nog een hele avond aan besteden. Toen ik mijn resultaten per thema bekeek, bleek dat juist best goed te gaan. Heb die avond uiteindelijk besteed aan de stof waar ik steeds fouten in maakte.",
    who: "Student Geneeskunde · jaar 2",
  },
  {
    text: "Die lijst met leerdoelen sloeg ik eerst altijd over. Nu ze per stuk zijn uitgewerkt, gebruikte ik ze de avond voor het tentamen juist om mezelf te overhoren. Bij de meeste kon ik vrij snel door en bij een paar dacht ik echt: geen idee. Daar heb ik toen nog een filmpje bij gekeken.",
    who: "Student Geneeskunde · jaar 2",
  },
  {
    text: "Vooral die YouTube-filmpjes bij de uitgewerkte leerdoelen vond ik chill. Normaal open ik drie filmpjes voordat ik er eentje heb die ook echt bij het college past. Nu kon ik gewoon meteen kijken als ik iets niet snapte.",
    who: "Student Geneeskunde · jaar 2",
  },
];

/** Reviews are shown word for word; a long one is set in a smaller size instead of being shortened. */
const LONG = 160;

export function HeroReviews() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = reviews.length;
  const go = (k: number) => setIndex((k + n) % n);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => setIndex((x) => (x + 1) % n), 7000);
    return () => window.clearInterval(id);
  }, [reduce, paused, n]);

  return (
    <div
      className="mt-8 max-w-md"
      role="group"
      aria-roledescription="carousel"
      aria-label="Beoordelingen van studenten"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="flex items-start justify-between gap-4">
        {/* All reviews share one grid cell, so the box keeps the height of the longest and the page never jumps. */}
        <div className="grid min-w-0" aria-live="polite">
          {reviews.map((rv, i) => (
            <div
              key={i === index ? `on-${index}` : i}
              aria-hidden={i !== index}
              className={cn("[grid-area:1/1]", i === index ? "animate-in fade-in duration-500" : "invisible")}
            >
              <div className="flex gap-0.5 text-[#f5b301]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-3.5 fill-current" />)}
              </div>
              <p className={cn("mt-2 italic text-navy/90", rv.text.length > LONG ? "text-[0.8rem] leading-snug sm:text-[0.82rem]" : "text-[0.95rem] leading-relaxed")}>“{rv.text}”</p>
              <p className="mt-1.5 text-xs font-medium text-muted-ink">{rv.who}</p>
            </div>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => go(index - 1)} aria-label="Vorige beoordeling"
            className="grid size-8 place-items-center rounded-full border border-line text-navy transition-colors hover:bg-sky">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Volgende beoordeling"
            className="grid size-8 place-items-center rounded-full border border-line text-navy transition-colors hover:bg-sky">
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <ol className="flex gap-1.5" aria-hidden="true">
          {reviews.map((_, i) => (
            <li key={i}>
              <button type="button" onClick={() => go(i)} tabIndex={-1} aria-label={`Beoordeling ${i + 1}`}
                className={cn("h-1.5 rounded-full transition-all", i === index ? "w-5 bg-accent-blue" : "w-1.5 bg-line hover:bg-muted-ink/40")} />
            </li>
          ))}
        </ol>
        <span className="text-xs text-muted-ink">
          <span className="font-semibold text-navy">{RATING}/10</span> beoordeeld door studenten Geneeskunde
        </span>
      </div>
    </div>
  );
}
