import { makeSet, type Part } from "@/lib/selectie";
import { partTips } from "@/lib/selectie/gids";
import { WorkedExample } from "./worked-example";

/** How to approach one part: a fixed method, a worked example, the traps and how to train. */
export function PartGuide({ part }: { part: Part }) {
  const tips = partTips[part.id];
  const example = makeSet(part.id, 3, 27, 1)[1];
  return (
    <div className="space-y-10">
      <section aria-labelledby="aanpak">
        <h2 id="aanpak" className="text-xl font-semibold text-navy">Zo pak je het aan</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-navy/90">{tips.hard}</p>
        <ol className="mt-5 max-w-2xl space-y-3">
          {part.steps.map((s, i) => (
            <li key={s} className="grid grid-cols-[1.75rem_1fr] gap-3 leading-relaxed text-navy/90">
              <span className="flex size-7 items-center justify-center rounded-full bg-sky-strong text-sm font-semibold text-navy" aria-hidden="true">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="voorbeeld">
        <h2 id="voorbeeld" className="text-xl font-semibold text-navy">Voorbeeld met uitleg</h2>
        <WorkedExample q={example} />
      </section>
      <section aria-labelledby="valkuilen" className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 id="valkuilen" className="text-xl font-semibold text-navy">Waar het misgaat</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-navy/90 marker:text-accent-blue">{tips.traps.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-navy">Zo train je het</h2>
          <p className="mt-3 leading-relaxed text-navy/90">{tips.train}</p>
          <h3 className="mt-5 font-semibold text-navy">Je tempo</h3>
          <p className="mt-1.5 leading-relaxed text-navy/90">{tips.pace} We oefenen met {part.items} vragen in {part.minutes} minuten. Dat tempo hebben we zelf gekozen.</p>
        </div>
      </section>
    </div>
  );
}
