"use client";

import { useRef, useState } from "react";
import { buyStatus } from "@/lib/city/actions";
import { currentGoal, dueTargets, gapPlan, nextStep, openMistakes, search } from "@/lib/city/advice";
import { ACADEMY_ID, buildings, districts, districtTitle, getBuilding } from "@/lib/city/catalog";
import { isPlayable } from "@/lib/city/content";
import { coverageOf, knownTargets, LEVEL_NAMES } from "@/lib/city/knowledge";
import { BODYPARTS_ATTRIBUTION, BODYPARTS_SOURCE } from "@/lib/city/media";
import { exportSave, importSave } from "@/lib/city/save";
import { splitEvenly, startRound } from "@/lib/city/sessions";
import { targetsInFilter } from "@/lib/city/selection";
import type { Save } from "@/lib/city/types";
import { GapAdvice } from "./BuildPanel";
import { targetName, theBuilding } from "./names";
import { Bar, Btn, coins, H3, nf, Panel, Pick, plural } from "./parts";
import { estimate, LANGUAGES, MixForm, type PracticePreset } from "./PracticePanel";
import type { ReadyCity } from "./useCity";

type Practice = (buildingId: string, preset: PracticePreset) => void;
const inputClass = "h-11 w-full rounded-[10px] border-2 border-(--stad-paper-3) bg-white px-3 text-[1rem] outline-none focus:border-(--stad-action)";

export function ReviewPanel({ city, onStarted, onPractice, onClose }: { city: ReadyCity; onStarted: (s: Save) => void; onPractice: Practice; onClose: () => void }) {
  const { save, content, act } = city;
  const now = new Date().toISOString();
  const due = dueTargets(save, content, now);
  const own = Object.keys(save.buildings).filter((b) => isPlayable(content, b));
  const [mix, setMix] = useState<string[]>(own.slice(0, 5));
  const [size, setSize] = useState(20);
  const [late, setLate] = useState(own.length < 2);
  const [busy, setBusy] = useState(false);
  const perBuilding = own.map((id) => ({ id, due: due.filter((t) => t.buildingId === id).length, wrong: openMistakes(save, content, id).length }));
  const upcoming = Object.values(save.progress).map((p) => p.nextReviewAt).filter((d): d is string => !!d && d > now).sort()[0];
  const count = Math.min(20, due.length);
  const start = async (type: "herhalen" | "mix", buildingIds: string[], n: number, exam: { feedback?: "achteraf"; clock?: number } = {}) => {
    if (busy) return;
    setBusy(true);
    const next = await act((s, ctx) => startRound(s, ctx, { type, count: n, filter: { buildingIds, scopes: [], side: null }, ...exam }));
    setBusy(false);
    if (next) onStarted(next);
  };
  const groups = mix.map((buildingId) => ({ buildingId, available: targetsInFilter(content, { buildingIds: [buildingId], scopes: [], side: null }, save).length }));
  const shares = splitEvenly(size, groups.map((g) => g.available));
  return (
    <Panel title="Herhalen" onClose={onClose}>
      {due.length ? (
        <>
          <p className="text-[1rem]">{plural(due.length, "begrip staat", "begrippen staan")} vandaag klaar. Je begint met wat het langst wacht.</p>
          <Btn look="actie" className="mt-3 w-full" onClick={() => start("herhalen", own, count)}>Herhaal {count}, {estimate(count)}</Btn>
        </>
      ) : <p className="text-[1rem]">Er staat nu niets klaar. {upcoming ? `De volgende herhaling is op ${new Date(upcoming).toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}.` : "Begrippen die je goed hebt, komen na 1, 3, 7, 14 en 30 dagen terug."}</p>}
      <p className="mt-3 text-[0.9375rem] text-(--stad-ink-soft)">Een gemiste dag kost niets. Je stad en je niveaus blijven zoals ze zijn.</p>

      <H3>Per gebouw</H3>
      <ul className="space-y-2">
        {perBuilding.map((b) => (
          <li key={b.id} className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-[12px] bg-(--stad-paper-2) px-3 py-1.5 text-[0.9375rem]">
            <p className="font-semibold">{getBuilding(b.id).title}</p>
            {b.due || b.wrong ? (
              <div className="flex flex-wrap gap-2">
                {b.due > 0 && <Btn className="bg-(--stad-paper)" onClick={() => onPractice(b.id, { kind: "herhalen", scopes: [], count: 20 })}>Herhalen: {b.due}</Btn>}
                {b.wrong > 0 && <Btn className="bg-(--stad-paper)" onClick={() => onPractice(b.id, { kind: "fouten", scopes: [], count: 20 })}>Fouten: {b.wrong}</Btn>}
              </div>
            ) : <span className="text-(--stad-ink-soft)">Niets klaar</span>}
          </li>
        ))}
      </ul>

      <H3>{own.length < 2 ? "Oefenmix" : "Mix van gebouwen"}</H3>
      {own.length > 1 && (
        <>
          <div className="mb-3 flex flex-wrap gap-2 *:flex-[1_1_45%]" role="group" aria-label="Soort mix">
            <Pick on={!late} onClick={() => setLate(false)}>Uitleg na elke vraag</Pick>
            <Pick on={late} onClick={() => setLate(true)}>Oefenmix: uitslag aan het eind</Pick>
          </div>
          <div className="flex flex-wrap gap-2">{own.map((id) => <Pick key={id} on={mix.includes(id)} disabled={!mix.includes(id) && mix.length >= 5} onClick={() => setMix((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))}>{getBuilding(id).title}</Pick>)}</div>
        </>
      )}
      {late ? <div className="mt-3 rounded-[12px] bg-(--stad-paper-2) px-3 py-3 text-[0.9375rem]"><MixForm groups={groups} busy={busy} onStart={(n, clock) => start("mix", mix, n, { feedback: "achteraf", clock })} /></div> : (
        <>
          <div className="mt-2 flex flex-wrap gap-2 *:flex-[1_1_30%]">{[10, 20, 40].map((n) => <Pick key={n} on={size === n} onClick={() => setSize(n)} className="justify-center">{n}</Pick>)}</div>
          <p className="mt-2 text-[0.9375rem]">{mix.length < 2 ? "Kies minstens twee gebouwen." : `${groups.map((g, i) => `${getBuilding(g.buildingId).title} ${shares[i]}`).join(", ")}. Elk gebouw houdt zijn eigen voortgang.`}</p>
          <Btn look="actie" className="mt-2 w-full" disabled={busy || mix.length < 2} onClick={() => start("mix", mix, size)}>Start mix</Btn>
        </>
      )}
    </Panel>
  );
}

export function MapPanel({ city, onDistrict, onBuilding, onDetail, onPractice, onPlaza, onClose }: { city: ReadyCity; onDistrict: (id: string) => void; onBuilding: (id: string) => void; onDetail: (id: string) => void; onPractice: Practice; onPlaza: () => void; onClose: () => void }) {
  const { save, content } = city;
  const [query, setQuery] = useState("");
  const hits = query.trim().length > 1 ? search(content, query) : null;
  const lang = save.settings.language;
  return (
    <Panel title="Kaart" sub={save.cityName} onClose={onClose}>
      <label htmlFor="kaartzoek" className="block text-[0.9375rem] font-semibold">Zoek een begrip of gebouw</label>
      <input id="kaartzoek" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Bijvoorbeeld tibia" autoComplete="off" className={`mt-1 ${inputClass}`} />
      {hits && (
        <div className="mt-3 space-y-2" aria-live="polite">
          {hits.targets.map((t) => <button key={t.id} type="button" onClick={() => (save.buildings[t.buildingId] ? onPractice(t.buildingId, { targetIds: [t.id], label: targetName(t, lang), count: 5 }) : onDetail(t.buildingId))} className="block min-h-11 w-full rounded-[10px] bg-(--stad-paper-2) px-3 py-2 text-left text-[0.9375rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><span className="block font-semibold">{targetName(t, lang)}</span><span className="text-(--stad-ink-soft)">{t.partTitle}, {getBuilding(t.buildingId).title}{save.buildings[t.buildingId] ? "" : ". Nog niet gebouwd"}</span></button>)}
          {hits.buildings.map((id) => <button key={id} type="button" onClick={() => (save.buildings[id] ? onBuilding(id) : onDetail(id))} className="block min-h-11 w-full rounded-[10px] bg-(--stad-paper-2) px-3 py-2 text-left text-[0.9375rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><span className="block font-semibold">{getBuilding(id).title}</span><span className="text-(--stad-ink-soft)">Gebouw, {districtTitle(getBuilding(id).districtId)}</span></button>)}
          {!hits.targets.length && !hits.buildings.length && <p className="text-[0.9375rem]">Niets gevonden. Probeer de Latijnse of de Nederlandse naam.</p>}
        </div>
      )}
      <Btn className="mt-4 w-full" onClick={onPlaza}>Patiënten op het academieplein</Btn>
      <H3>Jouw stad als lijst</H3>
      {save.districts.map((d) => {
        const here = Object.values(save.buildings).filter((b) => b.districtId === d);
        return (
          <section key={d} className="mb-4">
            <div className="flex items-center justify-between gap-2"><p className="text-[1rem] font-semibold">{districtTitle(d)}</p><Btn look="stil" onClick={() => onDistrict(d)}>Ga erheen</Btn></div>
            <ul className="space-y-1.5">
              {d === "anatomie" && <li><button type="button" onClick={() => onBuilding(ACADEMY_ID)} className="min-h-11 w-full rounded-[10px] bg-(--stad-paper-2) px-3 text-left text-[0.9375rem] hover:bg-(--stad-paper-3)">Anatomieacademie</button></li>}
              {here.map((b) => <li key={b.buildingId}><button type="button" onClick={() => onBuilding(b.buildingId)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-[10px] bg-(--stad-paper-2) px-3 text-left text-[0.9375rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><span>{getBuilding(b.buildingId).title}</span><span className="text-(--stad-ink-soft)">Kennis {b.knowledgeLevel}/6</span></button></li>)}
            </ul>
          </section>
        );
      })}
      {save.districts.length < districts.length && <p className="text-[0.9375rem] text-(--stad-ink-soft)">Een nieuwe wijk opent gratis zodra je er een gebouw plaatst.</p>}
    </Panel>
  );
}

export function AcademyPanel({ city, onBuilding, onBook, onReview, onMap, onPlaza, onClose }: { city: ReadyCity; onBuilding: (id: string) => void; onBook: () => void; onReview: () => void; onMap: () => void; onPlaza: () => void; onClose: () => void }) {
  const { save, content } = city;
  const due = dueTargets(save, content, new Date().toISOString()).length;
  const owned = Object.values(save.buildings);
  const honours = owned.filter((b) => b.knowledgeLevel === 6);
  return (
    <Panel title="Anatomieacademie" sub="Hier komt je hele stad samen" onClose={onClose}>
      <div className="flex flex-wrap gap-2 *:flex-[1_1_45%]"><Btn onClick={onBook}>Bouwboek</Btn><Btn onClick={onMap}>Kaart</Btn><Btn onClick={onReview}>Studieplanning{due ? ` (${due})` : ""}</Btn><Btn onClick={onPlaza}>Patiënten</Btn></div>
      <H3>Voortgang</H3>
      <ul className="space-y-3">
        {owned.map((b) => {
          const cov = coverageOf(content, b.buildingId, knownTargets(save, content, b.buildingId));
          return <li key={b.buildingId}><button type="button" onClick={() => onBuilding(b.buildingId)} className="w-full rounded-[12px] bg-(--stad-paper-2) px-3 py-3 text-left text-[0.9375rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><span className="mb-2 flex justify-between gap-3"><span className="font-semibold">{getBuilding(b.buildingId).title}</span><span>{LEVEL_NAMES[b.knowledgeLevel]}</span></span><Bar value={cov.known} max={cov.total} label={`Gekende begrippen in ${getBuilding(b.buildingId).title}`} /><span className="mt-1 block text-(--stad-ink-soft)">{city.missing.includes(b.buildingId) ? "Oefenstof niet geladen" : `${cov.known}/${cov.total} gekend`}</span></button></li>;
        })}
      </ul>
      <H3>Ereplaatsen</H3>
      <p className="text-[0.9375rem]">{honours.length ? honours.map((b) => getBuilding(b.buildingId).title).join(", ") : "Een gebouw op kennisniveau 6 krijgt hier een ereplaats."}</p>
      <H3>Laatste boekingen</H3>
      {save.ledger.length ? <ul className="space-y-1 text-[0.9375rem]">{save.ledger.slice(-8).reverse().map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.reason}</span><span className="shrink-0 tabular-nums">{l.delta > 0 ? "+" : "−"}{nf.format(Math.abs(l.delta))}</span></li>)}</ul> : <p className="text-[0.9375rem]">Je hebt nog niets verdiend of uitgegeven.</p>}
    </Panel>
  );
}

/** Tik op een lege kavel: wat past hier, en hoe kom je er. */
export function PlotPanel({ city, onPlaceHere, onBook, onPractice, onClose }: { city: ReadyCity; onPlaceHere: (id: string) => void; onBook: () => void; onPractice: Practice; onClose: () => void }) {
  const { save, content } = city;
  const goal = currentGoal(save, content);
  const step = goal ? nextStep(save, goal) : null;
  const st = step ? buyStatus(save, content, step) : null;
  return (
    <Panel title="Vrije kavel" sub={step ? `Je spaart voor ${theBuilding(getBuilding(step).title)}` : undefined} onClose={onClose}>
      {step && st?.state === "koopbaar" && <><p className="text-[1rem]">Je hebt genoeg munten. Zet {theBuilding(getBuilding(step).title)} hier neer of kies iets anders.</p><Btn look="actie" className="mt-3 w-full" onClick={() => onPlaceHere(step)}>Hier plaatsen voor {nf.format(st.price)} munten</Btn></>}
      {step && st && st.state !== "koopbaar" && <GapAdvice plan={gapPlan(save, content, step)} goal={step} onPractice={onPractice} />}
      <Btn className="mt-3 w-full" onClick={onBook}>Bekijk alle bouwopties</Btn>
    </Panel>
  );
}

export function ProfilePanel({ city, onReset, onClose }: { city: ReadyCity; onReset: () => Promise<void>; onClose: () => void }) {
  const { save, content, act, replace, setNotice } = city;
  const file = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(save.cityName);
  const [sure, setSure] = useState<null | "opnieuw" | Save>(null);
  const set = (settings: Partial<Save["settings"]>) => act((s) => ({ ok: true, value: { ...s, settings: { ...s.settings, ...settings } } }));
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportSave(save)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `stad-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };
  const read = async (f: File | undefined) => {
    if (!f) return;
    const r = importSave(await f.text(), save.mode);
    if (r.ok) setSure(r.value); else setNotice(r.error);
    if (file.current) file.current.value = "";
  };
  const learned = Object.values(save.progress).filter((p) => p.firstIndependentSuccessAt).length;
  return (
    <Panel title="Profiel" sub={`${plural(Object.keys(save.buildings).length, "gebouw", "gebouwen")}, ${plural(learned, "begrip", "begrippen")} gekend`} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); void act((s) => ({ ok: true, value: { ...s, cityName: name.trim().slice(0, 40) || "Mijn universiteitsstad" } })); }}>
        <label htmlFor="stadsnaam" className="block text-[0.9375rem] font-semibold">Naam van je stad</label>
        <div className="mt-1 flex gap-2"><input id="stadsnaam" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={inputClass} /><Btn type="submit">Bewaar</Btn></div>
      </form>
      <H3>Taal van de namen</H3>
      <div className="flex flex-wrap gap-2 *:flex-[1_1_30%]">{LANGUAGES.map((l) => <Pick key={l.id} on={save.settings.language === l.id} onClick={() => set({ language: l.id })} className="justify-center">{l.label}</Pick>)}</div>
      <H3>Beeld en beweging</H3>
      <div className="space-y-2">
        <Pick on={save.settings.reducedMotion} onClick={() => set({ reducedMotion: !save.settings.reducedMotion })} className="w-full">Minder beweging</Pick>
        <Pick on={save.settings.quiet} onClick={() => set({ quiet: !save.settings.quiet })} className="w-full">Stille modus: geen fietsers, boten en tram</Pick>
        <Pick on={save.settings.textOnly} onClick={() => set({ textOnly: !save.settings.textOnly })} className="w-full">Alleen tekstvragen, zonder beeld</Pick>
      </div>
      <p className="mt-2 text-[0.9375rem] text-(--stad-ink-soft)">Nog niet af: geluid in de stad.</p>

      <H3>Je stad bewaren</H3>
      <p className="text-[0.9375rem]">Je stad staat in deze browser. Maak een reservekopie voordat je browsergegevens wist of van apparaat wisselt.</p>
      <div className="mt-2 flex flex-wrap gap-2"><Btn onClick={download}>Reservekopie downloaden</Btn><Btn onClick={() => file.current?.click()}>Kopie terugzetten</Btn><Btn look="gevaar" onClick={() => setSure("opnieuw")}>Opnieuw beginnen</Btn></div>
      <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Reservekopie kiezen" onChange={(e) => void read(e.target.files?.[0])} />
      {sure && (
        <div role="alertdialog" aria-label="Weet je het zeker" className="mt-3 rounded-[12px] bg-(--stad-fout-soft) px-4 py-3 text-[0.9375rem]">
          <p>{sure === "opnieuw" ? "Hiermee wis je deze stad, je munten en je voortgang in deze browser." : `De kopie heeft ${plural(Object.keys(sure.buildings).length, "gebouw", "gebouwen")} en ${coins(sure.balance)}. Je huidige stad wordt vervangen.`}</p>
          <div className="mt-2 flex gap-2"><Btn onClick={() => setSure(null)}>Annuleren</Btn><Btn look="gevaar" className="bg-white" onClick={async () => { if (sure === "opnieuw") await onReset(); else await replace(sure); setSure(null); }}>{sure === "opnieuw" ? "Wis en begin opnieuw" : "Vervang mijn stad"}</Btn></div>
        </div>
      )}

      <H3>Over de inhoud</H3>
      <p className="text-[0.9375rem]">{save.mode === "preview" ? "Je speelt met testinhoud. Alle vragen, beelden en casussen zijn concept en nog niet door een arts of anatoom beoordeeld. Deze stad staat los van je echte studievoortgang." : "Je speelt met gepubliceerde inhoud."}</p>
      <p className="mt-2 text-[0.9375rem]">Beelden: {BODYPARTS_ATTRIBUTION} <a className="underline underline-offset-4" href={BODYPARTS_SOURCE.url} target="_blank" rel="noreferrer">Bron</a>, <a className="underline underline-offset-4" href="https://creativecommons.org/licenses/by/4.0/deed.nl" target="_blank" rel="noreferrer">licentie</a>.</p>
      <p className="mt-2 text-[0.9375rem] text-(--stad-ink-soft)">{buildings.length} gebouwen in het bouwboek, waarvan {buildings.filter((b) => isPlayable(content, b.id)).length} speelbaar.</p>
    </Panel>
  );
}
