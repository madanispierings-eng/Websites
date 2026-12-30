import type { Standing } from "@/lib/selectie/server";

/** Where a result stands among other practisers; says plainly that this is no forecast. */
export function StandingNote({ standing }: { standing: Standing | null | "laden" }) {
  if (standing === "laden") return <p className="text-sm text-muted-ink" role="status">Je resultaat wordt opgeslagen…</p>;
  if (!standing) return <p className="text-sm text-muted-ink" role="status">Je resultaat kon niet worden opgeslagen. De uitwerking hieronder klopt wel.</p>;
  if (standing.betterThan === null) {
    return (
      <p className="text-sm leading-relaxed text-muted-ink" role="status">
        Je resultaat is opgeslagen. Zodra 30 anderen deze toets hebben gemaakt, zie je hier waar je staat. Nu zijn dat er {standing.others}.
      </p>
    );
  }
  const p = Math.min(99, Math.max(1, standing.betterThan));
  return (
    <div role="status">
      <p className="font-semibold text-navy">Je scoorde beter dan {p}% van de andere oefenaars</p>
      <div className="relative mt-3 h-2 max-w-md rounded-full bg-sky-strong" aria-hidden="true">
        <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue shadow" style={{ left: `${p}%` }} />
      </div>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-ink">
        Vergeleken met de laatste score van {standing.others} anderen, op het aantal goede antwoorden binnen de tijd. Dit zijn oefenaars op MijnMedivo en niet de echte kandidaten, dus het voorspelt je uitslag niet.
      </p>
    </div>
  );
}
