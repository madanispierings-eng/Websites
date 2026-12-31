"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Rng } from "@/lib/selectie/rng";
import { answerLabels, contradictions, getScale, hardSituations, mixedStatements, points, profile, scales, situations, statements, verdict, type Scale, type ScaleId, type Statement } from "@/lib/selectie/studie";
import { cn } from "@/lib/utils";
import { AccountGate } from "./account-gate";
import { QuestionForms } from "./question-forms";
import { clock, readLocal, useTimer, writeLocal } from "./use-timer";

type Tab = "vormen" | "leren" | "situaties" | "lijst";
const tabs: { id: Tab; label: string }[] = [{ id: "vormen", label: "Vraagvormen" }, { id: "leren", label: "Tien schalen" }, { id: "lijst", label: "Oefentest" }, { id: "situaties", label: "Situaties" }];
const key = "medivo-selectie-vragenlijst";
const FREE: ScaleId = "discipline";

export function StudySkills({ signedIn, next }: { signedIn: boolean; next: string }) {
  const [tab, setTab] = useState<Tab>("vormen");
  return (
    <div>
      <div className="flex gap-4 overflow-x-auto border-b border-line sm:gap-8" role="group" aria-label="Manier van oefenen">
        {tabs.map((t) => <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)} className={cn("shrink-0 border-b-2 py-3 text-sm font-semibold transition-colors sm:text-base", tab === t.id ? "border-blue text-navy" : "border-transparent text-muted-ink hover:text-navy")}>{t.label}</button>)}
      </div>
      <div className="mt-5">
        {tab === "vormen" ? <QuestionForms onDone={() => setTab("lijst")} /> : tab === "leren" ? <ScaleTraining signedIn={signedIn} next={next} />
          : !signedIn ? <AccountGate next={next} title="Maak een gratis account om verder te gaan" text="De vraagvormen en de schaal zelfdiscipline kun je zonder account oefenen. Met een gratis account open je ook de andere negen schalen, de situaties en de oefentest op tijd. Je antwoorden blijven op je eigen apparaat." />
          : tab === "situaties" ? <Situations /> : <Questionnaire />}
      </div>
    </div>
  );
}

function AnswerScale({ value, onChange, name }: { value?: number; onChange?: (v: number) => void; name: string }) {
  return (
    <fieldset disabled={!onChange} className="grid gap-2 sm:grid-cols-5">
      <legend className="sr-only">In hoeverre ben je het hiermee eens?</legend>
      {answerLabels.map((label, i) => (
        <label key={label} className={cn("flex min-h-12 items-center rounded-lg border px-4 py-2.5 text-sm font-medium text-navy transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring sm:justify-center sm:px-2 sm:text-center", onChange && "cursor-pointer hover:border-accent-blue/60", value === i + 1 ? "border-accent-blue bg-sky ring-1 ring-accent-blue" : "border-line bg-white")}>
          <input type="radio" name={name} className="sr-only" checked={value === i + 1} onChange={() => onChange?.(i + 1)} />{label}
        </label>
      ))}
    </fieldset>
  );
}

/** Which side of the scale an answer points to. Never right or wrong: this is about understanding the statement. */
function meaning(s: Statement, answer: number, scale: Scale) {
  const v = verdict(points(s, answer)), name = scale.title.toLowerCase();
  return v === "hoog" ? `Dit wijst op meer ${name}.` : v === "laag" ? `Dit wijst op minder ${name}.` : `Dit zit in het midden van de schaal ${name}.`;
}

function ScaleTraining({ signedIn, next }: { signedIn: boolean; next: string }) {
  const [id, setId] = useState<ScaleId>(FREE);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const scale = getScale(id), own = statements.filter((s) => s.scale === id);
  const done = own.filter((s) => answers[s.id]).length;
  const box = useRef<HTMLDivElement>(null);
  const pickScale = (s: ScaleId) => { setId(s); if (window.innerWidth < 1024) box.current?.scrollIntoView({ block: "start" }); };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Schalen" className="rounded-xl border border-line bg-white p-2 shadow-[var(--shadow-card)] lg:sticky lg:top-24">
        <ul className="grid grid-cols-2 gap-0.5 lg:grid-cols-1">
          {scales.map((s) => {
            const n = statements.filter((x) => x.scale === s.id && answers[x.id]).length;
            return <li key={s.id}><button type="button" aria-current={id === s.id ? "true" : undefined} onClick={() => pickScale(s.id)} className={cn("flex h-full w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-navy hover:bg-sky", id === s.id && "bg-sky font-semibold")}>{s.title}{n ? <span className="text-xs tabular-nums text-muted-ink">{n}/8</span> : null}</button></li>;
          })}
        </ul>
      </nav>
      <div ref={box} className="scroll-mt-24">
        {!signedIn && id !== FREE ? <AccountGate next={next} title={`${scale.title} oefenen`} text="Zelfdiscipline kun je zonder account oefenen. Voor de andere negen schalen maak je een gratis account." /> : (
          <section aria-label={scale.title} className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
            <h2 className="text-2xl font-semibold text-navy">{scale.title}</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-navy">{scale.measures}</p>
            <dl className="mt-5 grid gap-x-8 gap-y-4 border-y border-line py-5 sm:grid-cols-2">
              <div><dt className="font-semibold text-navy">Hoge score</dt><dd className="mt-1 leading-relaxed text-navy/85">{scale.high}</dd></div>
              <div><dt className="font-semibold text-navy">Lage score</dt><dd className="mt-1 leading-relaxed text-navy/85">{scale.low}</dd></div>
              <div className="sm:col-span-2"><dt className="font-semibold text-navy">Waarom een opleiding hierop let</dt><dd className="mt-1 max-w-2xl leading-relaxed text-navy/85">{scale.why}</dd></div>
              <div className="sm:col-span-2"><dt className="font-semibold text-navy">Is hoger altijd beter?</dt><dd className="mt-1 max-w-2xl leading-relaxed text-navy/85">{scale.note ?? "Dat is niet bekend. Leiden zegt niet welke antwoorden of profielen het best scoren."}</dd></div>
            </dl>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted-ink">Kies wat bij jou past. Daarna lees je wat de stelling wil weten en naar welke kant je antwoord wijst. Er is geen goed of fout.</p>
            <ol className="mt-6 space-y-8">
              {own.map((s, i) => {
                const a = answers[s.id];
                return (
                  <li key={s.id}>
                    <p className="mb-3 text-lg font-medium text-navy">{i + 1}. {s.text}</p>
                    <AnswerScale name={s.id} value={a} onChange={(v) => setAnswers((x) => ({ ...x, [s.id]: v }))} />
                    {a ? <p className="mt-3 rounded-lg bg-sky p-4 leading-relaxed text-navy" role="status"><strong>{meaning(s, a, scale)}</strong> {s.key === -1 ? "Let op: deze stelling is omgekeerd. " : ""}{s.why}</p> : null}
                  </li>
                );
              })}
            </ol>
            {done === own.length ? (() => {
              const next2 = scales[(scales.findIndex((s) => s.id === id) + 1) % scales.length];
              return <div className="mt-8 border-t border-line pt-6"><p className="max-w-2xl leading-relaxed text-navy">Je hebt alle acht stellingen gedaan. Stelling 1 en 2 vroegen hetzelfde, maar omgekeerd. Hetzelfde geldt voor 3 en 4. Zulke paren kunnen ook in de echte test zitten.</p><Button size="lg" className="mt-4" onClick={() => { setId(next2.id); box.current?.scrollIntoView({ block: "start" }); }}>Door naar {next2.title.toLowerCase()}</Button></div>;
            })() : null}
          </section>
        )}
      </div>
    </div>
  );
}

function Situations() {
  const [hard, setHard] = useState(true);
  const list = hard ? hardSituations : situations;
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const s = list[at], pick = chosen[s.id];
  // The options are written in a fixed order; the order on screen is fixed per situation but mixed.
  const order = useMemo(() => new Rng(at * 7919 + (hard ? 5 : 11)).shuffle([0, 1, 2, 3]), [at, hard]);
  return (
    <section aria-label="Situatie" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Niveau">
        {[true, false].map((h) => <button key={String(h)} type="button" aria-pressed={hard === h} onClick={() => { setHard(h); setAt(0); }} className={cn("rounded-md border px-3.5 py-2 text-sm font-semibold", hard === h ? "border-accent-blue bg-sky text-navy" : "border-line bg-white text-navy hover:border-accent-blue/60")}>{h ? "Lastige afweging" : "Basis"}</button>)}
      </div>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-ink">{hard ? "Kies wat jij zou doen en lees daarna wat er over elke keuze te zeggen is. " : "Hier zie je hoe een eigenschap er in gedrag uitziet. "}Er is geen antwoordmodel. Of de echte test ook zulke situaties bevat, is niet bekend.</p>
      <p className="mt-6 text-sm font-medium text-muted-ink">Situatie {at + 1} van {list.length}</p>
      <h2 className="mt-1.5 max-w-2xl text-xl font-semibold leading-snug text-navy">{s.text}</h2>
      <ul className="mt-5 space-y-3">
        {order.map((k) => {
          const o = s.options[k], open = pick !== undefined;
          return (
            <li key={o.text}>
              <button type="button" aria-pressed={pick === k} disabled={open} onClick={() => setChosen({ ...chosen, [s.id]: k })}
                className={cn("w-full rounded-lg border px-4 py-3.5 text-left font-medium text-navy transition-colors", open ? cn("border-transparent bg-sky", pick === k && "ring-2 ring-navy") : "border-line bg-white hover:border-accent-blue/60")}>
                {o.text}
                {open ? <span className="mt-1.5 block font-normal leading-relaxed">{pick === k ? <strong>Jouw keuze. </strong> : null}{o.why}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      {pick !== undefined ? <p className="mt-5 text-navy" role="status">Dit gaat vooral over <strong>{getScale(s.scale).title.toLowerCase()}</strong>.</p> : null}
      <div className="mt-6 flex justify-between">
        <Button variant="outline" size="lg" disabled={at === 0} onClick={() => setAt(at - 1)}>Vorige</Button>
        <Button size="lg" disabled={at === list.length - 1} onClick={() => setAt(at + 1)}>Volgende situatie</Button>
      </div>
    </section>
  );
}

const PAGE = 5;
const TIME = 15 * 60;
const timeKey = `${key}-tijd`;
type Stage = "start" | "bezig" | "klaar";

/** The practice test: like the real one as far as we know, so mixed statements, a clock and no feedback on the way. */
function Questionnaire() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [stage, setStage] = useState<Stage>("start");
  const list = useMemo(() => mixedStatements(), []);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = readLocal<Record<string, number>>(key, {});
    setAnswers(old);
    if (list.every((s) => old[s.id])) setStage("klaar");
  }, [list]);
  const go = (s: Stage) => { setStage(s); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" })); };
  const reset = () => { setAnswers({}); writeLocal(key, null); writeLocal(timeKey, null); };
  const set = (id: string, v: number) => setAnswers((a) => { const n = { ...a, [id]: v }; writeLocal(key, n); return n; });
  const n = Object.keys(answers).length;
  return (
    <div ref={top} className="scroll-mt-24">
      {stage === "klaar" ? <Profile answers={answers} onAgain={() => { reset(); go("start"); }} />
        : stage === "bezig" ? <Running list={list} answers={answers} onAnswer={set} onDone={() => { writeLocal(timeKey, null); go("klaar"); }} />
        : (
          <section aria-label="Oefentest" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="text-2xl font-semibold text-navy">Oefentest: 80 stellingen in 15 minuten</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-navy">Antwoord eerlijk en vlot: kies wat bij je past en ga door. De stellingen staan door elkaar en je krijgt tussendoor geen uitleg.</p>
            <p className="mt-3 max-w-2xl leading-relaxed text-navy">Er zitten 20 controleparen in: twee stellingen die hetzelfde vragen, maar andersom. Aan het eind zie je of je consequent antwoordde en hoe je op de tien schalen uitkomt.</p>
            <p className="mt-5 font-semibold text-navy">De tien schalen van NOA, met elk acht stellingen</p>
            <ul className="mt-2 grid gap-x-6 gap-y-1.5 text-navy sm:grid-cols-2">{scales.map((x) => <li key={x.id} className="flex gap-2.5"><span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent-blue" />{x.title}</li>)}</ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => go("bezig")}>{n ? "Verder met de oefentest" : "Start de oefentest"}</Button>
              {n ? <Button size="lg" variant="outline" onClick={reset}>Opnieuw beginnen</Button> : null}
            </div>
            {n ? <p className="mt-3 text-sm text-muted-ink">Je hebt {n} van de {list.length} stellingen beantwoord.</p> : null}
          </section>
        )}
    </div>
  );
}

function Running({ list, answers, onAnswer, onDone }: { list: Statement[]; answers: Record<string, number>; onAnswer: (id: string, v: number) => void; onDone: () => void }) {
  const pages = Math.ceil(list.length / PAGE);
  const [page, setPage] = useState(() => { const i = list.findIndex((s) => !answers[s.id]); return i < 0 ? 0 : Math.floor(i / PAGE); });
  const [seconds] = useState(() => readLocal<number>(timeKey, TIME));
  const left = useTimer(seconds, () => {}, seconds > 0);
  const top = useRef<HTMLDivElement>(null);
  const shown = list.slice(page * PAGE, page * PAGE + PAGE), ready = shown.every((s) => answers[s.id]);
  // Kept per five seconds, so a refresh does not start the clock again.
  useEffect(() => { if (left % 5 === 0) writeLocal(timeKey, left); }, [left]);
  const turn = (p: number) => { setPage(p); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" })); };
  return (
    <div ref={top} className="scroll-mt-24 rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex items-baseline justify-between text-sm text-muted-ink"><p className="tabular-nums">Scherm {page + 1} van {pages}</p><p role="timer" className={cn("text-lg font-semibold tabular-nums text-navy", left <= 60 && "text-danger")}><span className="sr-only">Tijd over: </span>{clock(left)}</p></div>
      <div className="mt-3 h-1.5 rounded-full bg-sky" aria-hidden="true"><div className="h-full rounded-full bg-accent-blue" style={{ width: `${(Object.keys(answers).length / list.length) * 100}%` }} /></div>
      {left === 0 ? <p className="mt-5 rounded-lg bg-canvas p-4 leading-relaxed text-navy" role="status">De 15 minuten zijn om. Maak de test rustig af, en probeer het de volgende keer iets sneller.</p> : null}
      <p className="mt-6 font-medium text-muted-ink">In hoeverre ben je het eens met deze stellingen?</p>
      <ol className="mt-5 space-y-8">{shown.map((s, i) => <li key={s.id}><p className="mb-3 text-lg font-medium text-navy">{page * PAGE + i + 1}. {s.text}</p><AnswerScale name={`lijst-${s.id}`} value={answers[s.id]} onChange={(v) => onAnswer(s.id, v)} /></li>)}</ol>
      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="outline" size="lg" disabled={!page} onClick={() => turn(page - 1)}>Vorige</Button>
        <Button size="lg" disabled={!ready} onClick={() => { if (page === pages - 1) onDone(); else turn(page + 1); }}>{page === pages - 1 ? "Bekijk je profiel" : "Volgende"}</Button>
      </div>
      {!ready ? <p className="mt-3 text-right text-sm text-muted-ink">Beantwoord alle stellingen op dit scherm om verder te gaan.</p> : null}
    </div>
  );
}

function Profile({ answers, onAgain }: { answers: Record<string, number>; onAgain: () => void }) {
  const rows = profile(answers), { total, off } = contradictions(answers);
  const middle = Object.values(answers).filter((a) => a === 3).length;
  const low = rows.filter((r) => r.mean !== null && advice[r.scale.id]).sort((a, b) => a.mean! - b.mean!).slice(0, 2);
  return (
    <section aria-label="Je profiel" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
      <h2 className="text-2xl font-semibold text-navy">{off.length ? `${off.length} van de ${total} paren spreken elkaar tegen` : "Je antwoorden passen bij elkaar"}</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-navy">{off.length ? "Bij deze stellingen gaf je twee antwoorden die niet samengaan. Volgens Leiden leidt tegenspraak tot een lagere score. Lees ze nog eens. Vaak is een omgekeerde stelling te snel gelezen, of koos je de ene keer wat je doet en de andere keer wat goed klinkt." : `Bij alle ${total} paren die hetzelfde vragen, gaf je antwoorden die kloppen met elkaar.`}</p>
      {off.length ? <ul className="mt-4 space-y-3">{off.map(([a, b]) => <li key={a.id} className="rounded-lg bg-canvas p-4 leading-relaxed text-navy">{[a, b].map((s) => <p key={s.id}>{s.text} <strong>{answerLabels[answers[s.id] - 1]}</strong></p>)}</li>)}</ul> : null}
      {middle >= 30 ? <p className="mt-4 max-w-2xl leading-relaxed text-navy">Je koos {middle} keer het midden. Dat mag, maar vaak weet je bij doorlezen wel welke kant het meest bij je past.</p> : null}
      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-semibold text-navy">Je profiel</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-muted-ink">Dit is het gemiddelde van je antwoorden per eigenschap. NOA vergelijkt je met een grote groep anderen. Dat kunnen wij niet, dus zie dit als een indruk en niet als een score.</p>
      <div className="mt-7 grid grid-cols-3 text-xs text-muted-ink sm:ml-[13rem]" aria-hidden="true"><span>Minder</span><span className="text-center">Midden</span><span className="text-right">Meer</span></div>
      <ul className="mt-2 space-y-3.5">
        {rows.map((r) => (
          <li key={r.scale.id} className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[12rem_1fr]">
            <span className="font-medium text-navy">{r.scale.title}</span>
            <span className="relative h-2.5 rounded-full bg-sky-strong" role="img" aria-label={`${r.mean!.toFixed(1).replace(".", ",")} van 5`}>
              <span className="absolute inset-y-0 left-1/3 w-px bg-white" /><span className="absolute inset-y-0 left-2/3 w-px bg-white" />
              <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue shadow" style={{ left: `${2 + ((r.mean! - 1) / 4) * 96}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <h3 className="mt-10 text-lg font-semibold text-navy">Hier kun je in je studie aan werken</h3>
      <ul className="mt-3 max-w-2xl space-y-3">{low.map((r) => <li key={r.scale.id} className="leading-relaxed text-navy"><strong>{r.scale.title}.</strong> {advice[r.scale.id]}</li>)}</ul>
      <Button size="lg" variant="outline" className="mt-8" onClick={onAgain}>Oefentest opnieuw doen</Button>
    </section>
  );
}

const advice: Partial<Record<ScaleId, string>> = {
  discipline: "Zet elke dag op een vast tijdstip een halfuur studie in je agenda en leg je telefoon in een andere kamer. Houd dit tot de test vol.",
  regels: "Maak een lijst van al je deadlines en werk die elke zondag bij. Controleer je werk één keer voordat je het inlevert.",
  integer: "Vertel de volgende keer meteen dat iets niet af is of dat je een fout maakte. Je merkt dat dit bijna altijd goed valt.",
  leergierig: "Zoek elke week één ding uit de les verder uit dat niet op de toets komt. Bekijk na elke toets waarom je antwoorden fout waren.",
  initiatief: "Doe bij de volgende groepsopdracht het eerste voorstel, of vraag uit jezelf om feedback op een werkstuk.",
  vertrouwen: "Schrijf na elke toets op wat goed ging. Doe de toetsmodus een paar keer: weten wat er komt, geeft rust.",
  aanpassen: "Verander bewust iets kleins: studeer op een andere plek, of werk samen met iemand die je minder goed kent.",
  sociaal: "Leg iemand uit je klas een lastig onderwerp uit. Vraag bij onenigheid eerst wat de ander bedoelt.",
};
