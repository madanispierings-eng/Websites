import type { Tip } from "@/lib/selectie/gids";

export function TipList({ tips }: { tips: Tip[] }) {
  return (
    <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
      {tips.map((t) => <div key={t.title}><dt className="font-semibold text-navy">{t.title}</dt><dd className="mt-1.5 leading-relaxed text-navy/85">{t.text}</dd></div>)}
    </dl>
  );
}
