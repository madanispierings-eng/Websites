import Link from "next/link";
import "@/components/city/city.css";
import { Bench } from "./Bench";
import { scenarios } from "./scenarios";

export default async function TeststandPage({ searchParams }: { searchParams: Promise<{ scenario?: string }> }) {
  const { scenario } = await searchParams;
  if (scenarios.some((s) => s.id === scenario)) return <Bench id={scenario!} />;
  const link = "block rounded-[12px] bg-(--stad-paper-2) px-4 py-3 hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)";
  return (
    <main className="stad min-h-dvh bg-(--stad-paper) px-5 py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-[family-name:var(--font-fraunces)] text-[2.125rem] leading-tight font-semibold">Teststand</h1>
        <p className="mt-2 text-[1rem]">Voorbeeldsteden om de spelregels na te lopen. Deze pagina bestaat niet op de productiesite. Elke stad heeft een eigen opslag in je browser.</p>
        <ul className="mt-6 space-y-2">{scenarios.map((s) => <li key={s.id}><Link href={`/stad/teststand?scenario=${s.id}`} className={link}><span className="block text-[1.0625rem] font-semibold">{s.title}</span><span className="text-[0.9375rem]">{s.text}</span></Link></li>)}</ul>
        <h2 className="mt-8 text-[1.25rem] font-semibold">Onderdelen los bekijken</h2>
        <ul className="mt-3 space-y-2">{[["spelvormen", "Spelvormenlab: alle achttien vormen"], ["gebouwen", "Alle gebouwen in elke bouwfase"], ["stadsbeeld", "Stadsbeeld met kleine en grote steden"]].map(([href, label]) => <li key={href}><Link href={`/stad/teststand/${href}`} className={link}>{label}</Link></li>)}</ul>
      </div>
    </main>
  );
}
