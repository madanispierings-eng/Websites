import Link from "next/link";
import { Check } from "lucide-react";
import { openStep, DAILY, partsOfDay, streak, todayCount, type RoundResult } from "@/lib/selectie/rounds";
import { Button } from "@/components/ui/button";

/** Today's four parts with fifty questions each; the other four follow tomorrow. */
export function TodayPanel({ rounds, today }: { rounds: RoundResult[]; today: string }) {
  const rows = partsOfDay(today).map((p) => ({ p, n: todayCount(p.id, rounds, today), level: openStep(p.id, rounds) }));
  const next = rows.find((r) => r.n < DAILY), days = streak(rounds, today);
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-xl font-semibold text-navy">Vandaag: vier keer {DAILY} vragen</h3>
        {days ? <p className="text-sm font-medium text-success-ink">{days === 1 ? "1 dag geoefend" : `${days} dagen op rij geoefend`}</p> : null}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {rows.map(({ p, n, level }) => (
          <li key={p.id}>
            <Link href={`/selectie-geneeskunde-leiden/oefenen/${p.id}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-3.5 sm:grid-cols-[13rem_1fr_6.5rem]">
              <span className="font-medium text-navy group-hover:text-blue">{p.title}<span className="block text-sm font-normal text-muted-ink">Level {level}</span></span>
              <span className="h-2 overflow-hidden rounded-full bg-sky-strong max-sm:order-last max-sm:col-span-2" aria-hidden="true"><span className="block h-full rounded-full bg-blue" style={{ width: `${Math.min(100, (n / DAILY) * 100)}%` }} /></span>
              <span className="flex items-center justify-end gap-1.5 text-sm tabular-nums text-muted-ink">{n >= DAILY ? <Check className="size-4 text-success-ink" aria-label="klaar" /> : null}{Math.min(n, DAILY)} van {DAILY}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        {next ? <Button asChild size="lg"><Link href={`/selectie-geneeskunde-leiden/oefenen/${next.p.id}`}>{rows.some((r) => r.n) ? "Ga verder met" : "Begin met"} {next.p.title.toLowerCase()}</Link></Button> : <p className="font-medium text-success-ink">Klaar voor vandaag. Morgen staan de andere vier onderdelen klaar.</p>}
      </div>
    </div>
  );
}
