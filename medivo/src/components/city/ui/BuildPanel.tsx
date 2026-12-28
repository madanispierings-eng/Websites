"use client";

import { useState } from "react";
import { buyStatus, setGoal } from "@/lib/city/actions";
import { currentGoal, gapPlan, nextStep, search, suggestions } from "@/lib/city/advice";
import { ancestry, buildings, districts, districtTitle, getBuilding } from "@/lib/city/catalog";
import { isPlayable, playableTargets } from "@/lib/city/content";
import { DECORATION_PRICE, priceOf } from "@/lib/city/economy";
import type { DecorationKind } from "@/lib/city/types";
import { BuildingThumb, DecorationArt } from "../art";
import { MODES } from "../task/modes";
import { theBuilding } from "./names";
import { Btn, coins, Fold, H3, nf, Panel, Pick } from "./parts";
import type { PracticePreset } from "./PracticePanel";
import type { ReadyCity } from "./useCity";

const DECO: { kind: DecorationKind; label: string }[] = [
  { kind: "boom", label: "Boom" }, { kind: "bloemen", label: "Bloemperk" }, { kind: "bank", label: "Bank" }, { kind: "lantaarn", label: "Lantaarn" },
  { kind: "plein", label: "Pleintje" }, { kind: "brug", label: "Bruggetje" }, { kind: "fontein", label: "Fontein" },
];

export function BuildPanel({ city, first, detail, onDetail, onPlace, onDecorate, onPractice, onOpen, onClose }: {
  city: ReadyCity; first: boolean; detail: string | null; onDetail: (id: string | null) => void; onPlace: (id: string) => void;
  onDecorate: (item: DecorationKind | "pad") => void; onPractice: (buildingId: string, preset: PracticePreset) => void; onOpen: (id: string) => void; onClose: () => void;
}) {
  const { save, content } = city;
  const [everything, setEverything] = useState(!first);
  const [tab, setTab] = useState<"gebouwen" | "versiering">("gebouwen");
  const [query, setQuery] = useState("");
  if (detail) return <Detail {...{ city, id: detail, onBack: () => onDetail(null), onDetail, onPlace, onPractice, onOpen, onClose }} />;

  const tips = suggestions(save, content);
  const goal = everything ? null : currentGoal(save, content);
  const plan = goal ? gapPlan(save, content, goal) : null;
  const hits = query.trim().length > 1 ? search(null, query).buildings : null;
  return (
    <Panel title={first && !everything ? "Je eerste vervolggebouw" : "Bouwboek"} sub={`${coins(save.balance)} te besteden`} onClose={onClose}>
      {!(first && !everything) && (
        <div className="mb-4 flex flex-wrap gap-2 *:flex-[1_1_45%]">
          <Pick on={tab === "gebouwen"} onClick={() => setTab("gebouwen")} className="justify-center">Gebouwen</Pick>
          <Pick on={tab === "versiering"} onClick={() => setTab("versiering")} className="justify-center text-center">Versiering en paden</Pick>
        </div>
      )}
      {tab === "versiering" ? (
        <>
          {save.freeTreeAvailable && <p className="mb-3 text-[0.9375rem]">Je eerste boom is gratis. Kies een vrij stuk gras.</p>}
          <div className="space-y-2">
            {DECO.map((d) => {
              const price = d.kind === "boom" && save.freeTreeAvailable ? 0 : DECORATION_PRICE[d.kind];
              return (
                <button key={d.kind} type="button" disabled={save.balance < price} onClick={() => onDecorate(d.kind)} className="flex min-h-16 w-full items-center gap-3 rounded-[12px] bg-(--stad-paper-2) px-3 text-left text-[1rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action) disabled:opacity-60">
                  <svg viewBox="-40 -52 80 88" className="size-14 shrink-0" aria-hidden="true"><DecorationArt kind={d.kind} animate={false} /></svg><span className="flex-1 font-semibold">{d.label}</span><span className="text-[0.9375rem]">{price ? coins(price) : "Gratis"}</span>
                </button>
              );
            })}
            <button type="button" onClick={() => onDecorate("pad")} className="flex min-h-14 w-full items-center gap-3 rounded-[12px] bg-(--stad-paper-2) px-4 text-left text-[1rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><span className="flex-1 font-semibold">Pad aanleggen of weghalen</span><span className="text-[0.9375rem]">Gratis</span></button>
          </div>
        </>
      ) : (
        <>
          {!hits && tips.length > 0 && (
            <>
              {everything && <H3>Nu een logische stap</H3>}
              <div className="space-y-2">{tips.map(({ b }) => <Row key={b.id} city={city} id={b.id} onDetail={onDetail} big />)}</div>
            </>
          )}
          {!everything ? <>{goal && plan && (plan.fresh || plan.repeat) && <GapAdvice plan={plan} goal={goal} onPractice={onPractice} />}<Btn className="mt-4 w-full" onClick={() => setEverything(true)}>Bekijk alle bouwopties</Btn></> : (
            <>
              <label className="mt-5 block text-[0.9375rem] font-semibold" htmlFor="bouwzoek">Zoek een gebouw of onderwerp</label>
              <input id="bouwzoek" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" className="mt-1 h-11 w-full rounded-[10px] border-2 border-(--stad-paper-3) bg-white px-3 text-[1rem] outline-none focus:border-(--stad-action)" />
              {hits ? (
                <div className="mt-3 space-y-2" aria-live="polite">{hits.length ? hits.map((id) => <Row key={id} city={city} id={id} onDetail={onDetail} />) : <p className="text-[0.9375rem]">Niets gevonden. Probeer een ander woord.</p>}</div>
              ) : <>{!tips.length && <p className="mt-3 text-[0.9375rem] text-(--stad-ink-soft)">Alles waarvoor al oefenstof is, staat in je stad. De andere gebouwen volgen later.</p>}{districts.map((d) => {
                const own = buildings.filter((b) => b.districtId === d.id && !save.buildings[b.id] && !tips.some((t) => t.b.id === b.id));
                const ready = own.filter((b) => isPlayable(content, b.id));
                const later = own.filter((b) => !ready.includes(b));
                if (!own.length) return null;
                return (
                  <section key={d.id} className="mt-6">
                    <H3>{d.title}</H3>
                    <div className="space-y-2">
                      {ready.map((b) => <Row key={b.id} city={city} id={b.id} onDetail={onDetail} />)}
                      {later.length > 0 && <Fold summary={`Later in deze wijk: ${later.length} ${later.length === 1 ? "gebouw" : "gebouwen"}`}><ul className="grid gap-x-3 sm:grid-cols-2">{later.map((b) => <li key={b.id}><button type="button" onClick={() => onDetail(b.id)} className="min-h-11 text-left underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-(--stad-action)">{b.title}</button></li>)}</ul></Fold>}
                    </div>
                  </section>
                );
              })}</>}
            </>
          )}
        </>
      )}
    </Panel>
  );
}

function stateText(city: ReadyCity, id: string) {
  const st = buyStatus(city.save, city.content, id);
  if (st.state === "gebouwd") return "Staat in je stad";
  if (city.missing.includes(id)) return "Oefenstof niet geladen";
  if (st.state === "inhoud") return "Inhoud volgt nog";
  if (st.state === "route") return `Eerst ${theBuilding(getBuilding(st.chain[0]).title)}`;
  return st.state === "koopbaar" ? "Je kunt dit nu bouwen" : `Nog ${coins(st.missingCoins)}`;
}

function Row({ city, id, onDetail, big }: { city: ReadyCity; id: string; onDetail: (id: string) => void; big?: boolean }) {
  return (
    <button type="button" onClick={() => onDetail(id)} className="flex w-full items-center gap-3 rounded-[12px] bg-(--stad-paper-2) p-2 text-left hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)">
      <BuildingThumb buildingId={id} phase={1} className={big ? "size-24 shrink-0" : "size-16 shrink-0"} />
      <span className="min-w-0 flex-1 text-[0.9375rem]"><span className="block text-[1.0625rem] leading-tight font-semibold">{getBuilding(id).title}</span><span className="mt-1 block">{coins(priceOf(id))}</span><span className="block text-(--stad-ink-soft)">{stateText(city, id)}</span></span>
    </button>
  );
}

function Detail({ city, id, onBack, onDetail, onPlace, onPractice, onOpen, onClose }: { city: ReadyCity; id: string; onBack: () => void; onDetail: (id: string) => void; onPlace: (id: string) => void; onPractice: (b: string, p: PracticePreset) => void; onOpen: (id: string) => void; onClose: () => void }) {
  const { save, content, act } = city;
  const def = getBuilding(id);
  const st = buyStatus(save, content, id);
  const goal = currentGoal(save, content);
  const step = st.state === "gebouwd" ? id : nextStep(save, id);
  const plan = st.state === "sparen" || st.state === "route" ? gapPlan(save, content, step) : null;
  const path = ancestry(id);
  const written = playableTargets(content, id).length;
  return (
    <Panel title={def.title} sub={`${districtTitle(def.districtId)} · ${def.rank === 0 ? "gratis" : coins(st.price)}`} onClose={onClose} footer={
      <div className="flex gap-2">
        <Btn onClick={onBack}>Terug</Btn>
        {st.state === "koopbaar" && <Btn look="actie" className="flex-1" onClick={() => onPlace(id)}>Kies een plek</Btn>}
        {st.state === "gebouwd" && <Btn look="actie" className="flex-1" onClick={() => onOpen(id)}>Openen</Btn>}
        {(st.state === "sparen" || st.state === "route") && (goal === id && save.goalBuildingId === id
          ? <Btn className="flex-1" onClick={() => act((s) => setGoal(s, null))}>Spaardoel loslaten</Btn>
          : <Btn look="actie" className="flex-1" onClick={() => act((s) => setGoal(s, id))}>Maak dit mijn spaardoel</Btn>)}
      </div>
    }>
      <BuildingThumb buildingId={id} phase={1} className="h-44 w-full rounded-[12px] bg-(--stad-paper-2)" />
      <p className="mt-4 text-[1rem]">{def.exampleTask}</p>
      {city.missing.includes(id) ? <p className="mt-3 text-[0.9375rem]">De oefenstof van dit gebouw kon niet worden geladen. Controleer je verbinding en open de stad opnieuw.</p> : st.state === "inhoud" && <p className="mt-3 text-[0.9375rem]">De oefenstof van dit gebouw is nog niet geschreven. Je kunt het bouwen zodra er minstens tien begrippen met een werkende opdracht zijn.</p>}
      {path.length > 2 && st.state !== "gebouwd" && (
        <>
          <H3>Kortste route</H3>
          <ol className="space-y-1.5 text-[0.9375rem]">{path.map((b) => <li key={b} className="flex justify-between gap-3">{b === id ? <span className="font-semibold">{getBuilding(b).title}</span> : <button type="button" className="min-h-8 text-left underline underline-offset-4" onClick={() => (save.buildings[b] ? onOpen(b) : onDetail(b))}>{getBuilding(b).title}</button>}<span className="shrink-0">{save.buildings[b] ? "staat er" : coins(priceOf(b))}</span></li>)}</ol>
          <p className="mt-2 text-[0.9375rem]">Samen nog {coins(st.chainPrice)}.</p>
        </>
      )}
      {plan && <GapAdvice plan={plan} goal={step} onPractice={onPractice} />}
      <H3>Zes gebieden</H3>
      <ul className="list-disc space-y-1 pl-5 text-[0.9375rem]">{def.regions.map((r) => <li key={r.id}>{r.title}</li>)}</ul>
      <H3>Spelvormen</H3>
      <ul className="space-y-1.5 text-[0.9375rem]">{def.modes.map((m) => <li key={m}><span className="font-semibold">{MODES[m].title}.</span> {MODES[m].intro}</li>)}</ul>
      <p className="mt-4 text-[0.9375rem] text-(--stad-ink-soft)">Volledige editie: {nf.format(def.coreTargets)} begrippen. Nu speelbaar: {nf.format(written)}, als testinhoud.</p>
    </Panel>
  );
}

/** Wat er nog nodig is voor een aankoop, met knoppen die meteen de passende ronde klaarzetten. */
export function GapAdvice({ plan, goal, onPractice }: { plan: ReturnType<typeof gapPlan>; goal: string; onPractice: (b: string, p: PracticePreset) => void }) {
  if (!plan.missing) return null;
  const { fresh, repeat } = plan;
  return (
    <div className="mt-4 rounded-[12px] bg-(--stad-action-soft) px-4 py-3 text-[0.9375rem]">
      <p className="font-semibold">Nog {coins(plan.missing)} voor {theBuilding(getBuilding(goal).title)}.</p>
      {(fresh || repeat) && <p className="mt-1">{fresh ? `${fresh.count === 1 ? "Eén nieuw begrip" : `${nf.format(fresh.count)} nieuwe begrippen`} in ${theBuilding(getBuilding(fresh.buildingId).title)}` : ""}{fresh && repeat ? " of " : ""}{repeat ? `${nf.format(repeat.count)} bekende opnieuw goed${repeat.buildingId === fresh?.buildingId ? "" : ` in ${theBuilding(getBuilding(repeat.buildingId).title)}`}` : ""} is genoeg.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {fresh && <Btn look="actie" onClick={() => onPractice(fresh.buildingId, { onlyNew: true, scopes: [], count: fresh.count <= 5 ? 5 : fresh.count <= 10 ? 10 : 20 })}>Nieuwe stof oefenen</Btn>}
        {repeat && <Btn className="bg-(--stad-paper)" onClick={() => onPractice(repeat.buildingId, { onlyKnown: true, label: "Begrippen die je al kent", count: repeat.count <= 5 ? 5 : repeat.count <= 10 ? 10 : 20 })}>Bekende stof herhalen</Btn>}
      </div>
    </div>
  );
}
