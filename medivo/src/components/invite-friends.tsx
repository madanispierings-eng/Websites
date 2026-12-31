"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** The student's personal invitation link, with a share button (copies where sharing is not available). */
export function InviteFriends({ url, balance, invited }: { url: string; balance: string | null; invited: number }) {
  const [note, setNote] = useState("");
  const text = `Ik studeer met MijnMedivo. Via deze link krijg je €5 korting op je eerste vak: ${url}`;
  const copy = () => navigator.clipboard.writeText(url).then(() => setNote("Link gekopieerd."), () => setNote("Kopiëren lukt niet. Selecteer de link en kopieer hem zelf."));
  return (
    <div>
      <p className="max-w-2xl leading-relaxed text-navy/90">Koopt een vriend via jouw link een eerste vak, dan krijgen jullie allebei €5 korting: je vriend direct, jij op je volgende vak.</p>
      <div className="mt-4 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <input readOnly value={url} aria-label="Jouw uitnodigingslink" onFocus={(e) => e.target.select()} className="h-11 min-w-0 shrink-0 rounded-lg sm:flex-1 sm:shrink border border-line bg-canvas px-3 text-navy" />
        <Button size="lg" className="h-11" onClick={copy}>Kopieer link</Button>
        <Button asChild size="lg" variant="outline" className="h-11"><a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Deel via WhatsApp</a></Button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-muted-ink">{note}</p>
      <p className="mt-1 text-navy">{balance ? <><strong>Je tegoed: {balance}.</strong> Dit gaat vanzelf van je volgende vak af, tot €10 per vak.</> : "Je hebt nu geen tegoed."}{invited ? ` ${invited === 1 ? "1 vriend heeft" : `${invited} vrienden hebben`} via jou een vak gekocht.` : ""}</p>
    </div>
  );
}
