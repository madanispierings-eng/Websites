import { site } from "@/lib/site";

/** Opent een e-mail met alleen de vraagcode en versie; er gaan geen spelgegevens mee. */
export function ReportLink({ questionId, version }: { questionId: string; version: number }) {
  const subject = encodeURIComponent(`Fout in de stad: ${questionId} v${version}`);
  const body = encodeURIComponent(`Vraag: ${questionId}\nVersie: ${version}\n\nWat klopt er niet?\n`);
  return <a href={`mailto:${site.email}?subject=${subject}&body=${body}`} className="inline-flex min-h-11 items-center rounded-[10px] px-2 text-[0.9375rem] underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-(--stad-action)">Meld een fout</a>;
}
