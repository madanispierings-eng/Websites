import { noteExample, noteFindings, noteSources, noteSteps } from "@/lib/selectie/gids";

/** Round 2: why typing along word for word is not the best use of a short lecture, and what to do instead. */
export function NoteGuide() {
  return (
    <div>
      <h3 className="text-xl font-semibold text-navy">Typ niet alles over wat de docent zegt</h3>
      <div className="mt-3 max-w-2xl space-y-3 leading-relaxed text-navy/90">
        <p>Veel kandidaten typen het college woord voor woord mee. Je handen zijn dan bezig met de zin van net, terwijl de docent al verder is. Je hebt aan het eind veel tekst, maar je hebt nog niet nagedacht over wat er staat.</p>
        <p>Op de onderwijsdag moet je de stof snel begrijpen: dezelfde dag werk je ermee in een groep en maak je de eindtoets. Werk daarom zo:</p>
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
      <ol className="max-w-3xl space-y-5">
        {noteSteps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sky-strong font-semibold tabular-nums text-blue" aria-hidden="true">{i + 1}</span>
            <div><p className="font-semibold text-navy">{s.title}</p><p className="mt-1 leading-relaxed text-navy/85">{s.text}</p></div>
          </li>
        ))}
      </ol>
      <dl className="grid gap-5 rounded-xl bg-sky p-5 sm:p-6 lg:sticky lg:top-28">
        <div><dt className="font-semibold text-navy">De docent zegt</dt><dd className="mt-1.5 leading-relaxed text-navy/85">{noteExample.said}</dd></div>
        <div><dt className="font-semibold text-navy">Jij noteert</dt><dd className="mt-1.5 text-lg font-medium leading-relaxed text-navy">{noteExample.short}</dd></div>
      </dl>
      </div>
      <p className="mt-6 max-w-2xl leading-relaxed text-navy/90">Leiden zegt op de website niet of je een laptop mag gebruiken en of je aantekeningen bij de eindtoets mag houden. De praktische informatie krijg je in februari. Oefen daarom een keer met pen en papier en een keer op een laptop.</p>
      <details className="group mt-6 max-w-3xl">
        <summary className="cursor-pointer py-2 font-semibold text-blue hover:text-navy">Wat onderzoek hierover zegt</summary>
        <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-navy/85">{noteFindings.map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="mt-4 text-sm leading-relaxed text-muted-ink">Bronnen: {noteSources.map((s, i) => <span key={s.url}>{i ? "; " : ""}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-navy">{s.label}</a></span>)}.</p>
      </details>
    </div>
  );
}
