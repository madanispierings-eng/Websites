import Link from "next/link";
import { selectionPath } from "@/lib/site";

const samples = [
  { id: "cijferreeksen", name: "Cijferreeksen", ask: "Welk getal komt hierna? 3, 7, 15, 31, 63, …", options: ["95", "126", "127", "131"], answer: "127", why: "De sprongen zijn 4, 8, 16 en 32 en verdubbelen dus steeds. De volgende sprong is 64, en 63 + 64 = 127." },
  { id: "rekenvaardigheid", name: "Rekenvaardigheid", ask: "Welk getal ontbreekt? 18 × … = 306", options: ["16", "17", "18", "19"], answer: "17", why: "18 × 10 = 180, dan blijft er 126 over. 18 × 7 = 126, dus samen is het 17." },
  { id: "woordanalogieen", name: "Woordanalogieën", ask: "Thermometer staat tot temperatuur, zoals weegschaal staat tot …", options: ["kilogram", "gewicht", "keuken", "balans"], answer: "gewicht", why: "Een thermometer is een instrument dat temperatuur meet. Een weegschaal meet gewicht. Kilogram is de eenheid en niet wat je meet." },
  { id: "woordrelaties", name: "Woordrelaties", ask: "Welke twee woorden betekenen ongeveer hetzelfde, of juist het tegenovergestelde?", options: ["moedig", "gierig", "laf", "netjes"], answer: "moedig en laf", why: "Moedig en laf zijn elkaars tegenovergestelde. De andere woorden hebben geen verband met elkaar." },
];

/** Example questions in the page itself: visitors see at once what the test looks like, without starting a round. */
export function SampleQuestions() {
  return (
    <ul className="mt-8 grid gap-5 lg:grid-cols-2">
      {samples.map((s) => (
        <li key={s.id} className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
          <h3 className="font-semibold text-blue">{s.name}</h3>
          <p className="mt-2 text-lg font-medium text-navy">{s.ask}</p>
          <ul className="mb-5 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {s.options.map((o) => <li key={o} className="rounded-lg bg-canvas px-3 py-2 text-center font-medium tabular-nums text-navy">{o}</li>)}
          </ul>
          <details className="mt-auto border-t border-line pt-4">
            <summary className="cursor-pointer font-semibold text-blue hover:underline">Bekijk het antwoord</summary>
            <p className="mt-2 leading-relaxed text-navy/90"><strong>Het is {s.answer}.</strong> {s.why}</p>
            <Link href={`${selectionPath}/oefenen/${s.id}`} className="mt-2 inline-block font-semibold text-blue hover:underline">Oefen {s.name.toLowerCase()}</Link>
          </details>
        </li>
      ))}
    </ul>
  );
}
