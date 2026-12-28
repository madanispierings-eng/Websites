"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getBuilding } from "@/lib/city/catalog";
import { examReadiness, playableTargets, targetsOf } from "@/lib/city/content";
import { knownTargets } from "@/lib/city/knowledge";
import { fillLanguage } from "@/lib/city/packs/skelet/language";
import { targetsInFilter } from "@/lib/city/selection";
import { EXAM_BLOCK, expectedPayout, startExam } from "@/lib/city/sessions";
import type { LearningTarget, Media, RoundFilter, Save } from "@/lib/city/types";
import { regionNamer, targetName, theBuilding } from "./names";
import { Btn, coins, H3, nf, Panel, Pick, plural } from "./parts";
import { estimate, type PracticePreset } from "./PracticePanel";
import type { ReadyCity } from "./useCity";

const pathOf = (m: Media, polygons: [number, number][][]) => polygons.map((p) => `M${p.map(([x, y]) => `${(x * m.width).toFixed(1)} ${(y * m.height).toFixed(1)}`).join("L")}Z`).join("");

function Screen({ title, sub, onClose, children }: { title: string; sub: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-(--stad-paper)" role="region" aria-label={title} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <header className="flex items-center gap-3 border-b border-(--stad-paper-3) px-4 py-2 md:px-6">
        <div className="min-w-0 flex-1"><h2 ref={ref} tabIndex={-1} className="truncate text-[1.125rem] font-semibold outline-none">{title}</h2><p className="truncate text-[0.875rem] text-(--stad-ink-soft)">{sub}</p></div>
        <Btn look="stil" onClick={onClose}>Sluiten</Btn>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain"><div className="mx-auto w-full max-w-5xl px-4 py-5 md:px-6">{children}</div></div>
    </div>
  );
}

/** Vrij verkennen: namen aan, onbeperkt kijken, geen punten. */
export function ExploreScreen({ city, filter, onPractice, onClose }: { city: ReadyCity; filter: RoundFilter; onPractice: (b: string, p: PracticePreset) => void; onClose: () => void }) {
  const { content, save } = city;
  const id = filter.buildingIds[0];
  const lang = save.settings.language;
  const targets = useMemo(() => targetsInFilter(content, filter, save), [content, filter, save]);
  const nameOf = useMemo(() => regionNamer(content, lang), [content, lang]);
  const wanted = useMemo(() => new Set(targets.map((t) => t.id)), [targets]);
  const byTarget = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const t of targets) map.set(t.id, [...new Set([t.id, ...(content.questionsByTarget.get(t.id) ?? []).flatMap((q) => q.steps.flatMap((s) => (s.kind === "hotspot" ? s.accepted : [])))])]);
    return map;
  }, [targets, content]);
  const regionIds = useMemo(() => new Set([...byTarget.values()].flat()), [byTarget]);
  const views = useMemo(() => {
    const own = new Set((content.packs.get(id)?.media ?? []).map((m) => m.id));
    return [...content.media.values()].filter((m) => own.has(m.id)).map((m) => ({ m, n: m.regions.filter((r) => regionIds.has(r.id)).length })).filter((v) => v.n > 0).sort((a, b) => b.n - a.n);
  }, [content, id, regionIds]);
  const [viewId, setViewId] = useState<string | null>(null);
  const [chosen, setChosen] = useState<LearningTarget | null>(null);
  const [labels, setLabels] = useState(false);
  const [zoom, setZoom] = useState(1);
  const m = views.find((v) => v.m.id === viewId)?.m ?? views[0]?.m ?? null;
  const info = chosen ? content.questionsByTarget.get(chosen.id)?.[0] : null;
  const targetAt = (regionId: string) => targets.find((t) => byTarget.get(t.id)!.includes(regionId)) ?? null;

  return (
    <Screen title={`Verkennen in ${theBuilding(getBuilding(id).title)}`} sub={`${plural(targets.length, "begrip", "begrippen")}, zonder punten`} onClose={onClose}>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {m ? (
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <label className="flex min-w-0 flex-1 items-center gap-2 text-[0.9375rem]"><span className="shrink-0">Aanzicht</span>
                <select value={m.id} onChange={(e) => { setViewId(e.target.value); setZoom(1); }} className="h-11 min-w-0 flex-1 rounded-[10px] border-2 border-(--stad-paper-3) bg-white px-2 text-[1rem]">{views.map((v) => <option key={v.m.id} value={v.m.id}>{v.m.title}</option>)}</select>
              </label>
              <Btn aria-label="Uitzoomen" disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, z / 1.5))}>−</Btn><Btn aria-label="Inzoomen" disabled={zoom >= 5} onClick={() => setZoom((z) => Math.min(5, z * 1.5))}>+</Btn>
              <Pick on={labels} onClick={() => setLabels(!labels)}>Namen</Pick>
            </div>
            <div className="max-h-[62dvh] overflow-auto rounded-[12px] bg-(--stad-paper-2)">
              <svg viewBox={`0 0 ${m.width} ${m.height}`} style={{ width: `${zoom * 100}%`, maxHeight: zoom === 1 ? "62dvh" : undefined }} className="mx-auto block" role="group" aria-label={m.altText}>
                <image href={m.src} width={m.width} height={m.height} />
                {m.regions.filter((r) => regionIds.has(r.id)).map((r) => {
                  const t = targetAt(r.id);
                  const on = !!chosen && byTarget.get(chosen.id)!.includes(r.id);
                  return <path key={r.id} d={pathOf(m, r.polygons)} role="button" tabIndex={0} aria-label={nameOf(r.id) ?? "Structuur"} aria-pressed={on} onClick={() => setChosen(t)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setChosen(t); } }}
                    className="cursor-pointer outline-none focus-visible:stroke-(--stad-ink)" fill={on ? "var(--stad-action)" : "transparent"} fillOpacity={0.6} stroke={on ? "var(--stad-ink)" : "transparent"} strokeWidth={2} />;
                })}
                {labels && m.regions.filter((r) => regionIds.has(r.id) && r.area > 0.004 / (zoom * zoom)).map((r) => {
                  const pts = r.polygons[0];
                  const x = pts.reduce((n, q) => n + q[0], 0) / pts.length * m.width, y = pts.reduce((n, q) => n + q[1], 0) / pts.length * m.height;
                  return <text key={r.id} x={x} y={y} textAnchor="middle" fontSize={m.width / (42 * Math.sqrt(zoom))} fontWeight={600} fill="var(--stad-ink)" stroke="#fff" strokeWidth={m.width / 260} paintOrder="stroke" pointerEvents="none">{nameOf(r.id)}</text>;
                })}
              </svg>
            </div>
            <p className="mt-2 text-[0.875rem] text-(--stad-ink-soft)">{m.orientation} {m.attribution}</p>
          </div>
        ) : <p className="text-[1rem]">Voor deze selectie is nog geen gecontroleerd beeld. Gebruik de lijst met uitleg.</p>}
        <div>
          <div aria-live="polite" className="min-h-24 rounded-[12px] bg-(--stad-action-soft) px-4 py-3 text-[1rem]">
            {chosen ? <><p className="font-semibold">{targetName(chosen, lang)}</p><p className="mt-1">{info ? fillLanguage(info.explanation, lang) : ""}</p></> : <p>Kies een structuur op het beeld of een naam uit de lijst.</p>}
          </div>
          <Btn look="actie" className="mt-3 w-full" onClick={() => onPractice(id, filter.targetIds ? { targetIds: filter.targetIds, count: 5 } : { scopes: filter.scopes, count: 5 })}>Start vijf opdrachten over deze selectie</Btn>
          <ul className="mt-4 max-h-[44dvh] overflow-y-auto">{targets.filter((t) => wanted.has(t.id)).map((t) => <li key={t.id}><button type="button" aria-pressed={chosen?.id === t.id} onClick={() => setChosen(t)} className="min-h-11 w-full rounded-[10px] px-3 text-left text-[0.9375rem] hover:bg-(--stad-paper-2) focus-visible:outline-3 focus-visible:outline-(--stad-action) aria-pressed:font-semibold">{targetName(t, lang)}</button></li>)}</ul>
        </div>
      </div>
    </Screen>
  );
}

/** Flashcards: zelf beoordelen stuurt alleen wat je daarna oefent. */
export function CardsScreen({ city, filter, onPractice, onClose }: { city: ReadyCity; filter: RoundFilter; onPractice: (b: string, p: PracticePreset) => void; onClose: () => void }) {
  const { content, save } = city;
  const lang = save.settings.language;
  const [deck] = useState(() => [...targetsInFilter(content, filter, save)].sort(() => Math.random() - 0.5).slice(0, 20));
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [unsure, setUnsure] = useState<string[]>([]);
  const t = deck[i];
  const back = t ? content.questionsByTarget.get(t.id)?.[0] : null;
  const front = t ? (content.questionsByTarget.get(t.id) ?? []).find((q) => q.mediaId && q.highlight?.length) : null;
  const m = front ? content.media.get(front.mediaId!) : null;
  const mark = (sure: boolean) => { if (!sure) setUnsure((u) => [...u, t.id]); setOpen(false); setI(i + 1); };
  return (
    <Screen title="Flashcards" sub={`${getBuilding(filter.buildingIds[0]).title}, zonder punten`} onClose={onClose}>
      <div className="mx-auto max-w-xl">
        {t ? (
          <>
            <p className="text-[0.9375rem] text-(--stad-ink-soft)">Kaart {i + 1} van {deck.length}</p>
            <div className="mt-2 rounded-[14px] bg-(--stad-paper-2) p-5 text-[1.0625rem]">
              {m ? <><p className="mb-3 font-semibold">Hoe heet de gemarkeerde structuur?</p><svg viewBox={`0 0 ${m.width} ${m.height}`} className="mx-auto max-h-[40dvh] w-auto max-w-full" role="img" aria-label={m.altText}><image href={m.src} width={m.width} height={m.height} />{m.regions.filter((r) => front!.highlight!.includes(r.id)).map((r) => <path key={r.id} d={pathOf(m, r.polygons)} fill="var(--stad-action)" fillOpacity={0.6} stroke="var(--stad-ink)" strokeWidth={2} />)}</svg></>
                : <p className="font-semibold">Wat weet je van {targetName(t, lang)}?</p>}
              {open && <div className="mt-4 border-t border-(--stad-paper-3) pt-4" aria-live="polite">{m && <p className="font-semibold">{targetName(t, lang)}</p>}<p className="mt-1 text-[1rem]">{back ? fillLanguage(back.explanation, lang) : ""}</p></div>}
            </div>
            <div className="mt-4 flex gap-2">{open ? <><Btn className="flex-1" onClick={() => mark(false)}>Onzeker</Btn><Btn look="actie" className="flex-1" onClick={() => mark(true)}>Wist ik</Btn></> : <Btn look="actie" className="w-full" onClick={() => setOpen(true)}>Draai om</Btn>}</div>
          </>
        ) : (
          <>
            <p className="text-[1.375rem] font-semibold">{unsure.length ? `${plural(unsure.length, "kaart", "kaarten")} nog onzeker` : "Alles leek bekend"}</p>
            <p className="mt-2 text-[1rem]">Je eigen oordeel levert geen vinkje op. Een echte opdracht wel.</p>
            <Btn look="actie" className="mt-4 w-full" onClick={() => onPractice(filter.buildingIds[0], unsure.length ? { targetIds: unsure, label: "Onzekere flashcards", count: 20 } : { targetIds: deck.map((x) => x.id), label: "Deze flashcards", count: 10 })}>Oefen {unsure.length ? "de onzekere" : "deze"} met opdrachten</Btn>
          </>
        )}
      </div>
    </Screen>
  );
}

const CELL_TEXT = { verlicht: "verlicht", gemist: "verlicht, later gemist", donker: "nog donker" } as const;
/** Vakje in de vitrine: vorm en kleur verschillen, zodat de stand ook zonder kleur te lezen is. */
const Cell = ({ look }: { look: keyof typeof CELL_TEXT }) => (
  <svg viewBox="0 0 44 44" className="size-full" aria-hidden="true">
    <rect x="2" y="2" width="40" height="40" rx="8" fill={look === "verlicht" ? "var(--stad-coin)" : look === "gemist" ? "var(--stad-paper)" : "var(--stad-paper-3)"} stroke={look === "donker" ? "none" : "var(--stad-coin-ink)"} strokeWidth="3" />
    {look === "verlicht" && <path d="M13 23l6.5 6.5L31 16" fill="none" stroke="var(--stad-coin-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
    {look === "gemist" && <path d="M22 12v13m0 6.5v.5" fill="none" stroke="var(--stad-coin-ink)" strokeWidth="4.5" strokeLinecap="round" />}
  </svg>
);

/** Vitrine: elk begrip dat ooit zelfstandig is gelukt, licht op. */
export function CollectionPanel({ city, buildingId, onBack, onClose, onPractice }: { city: ReadyCity; buildingId: string; onBack: () => void; onClose: () => void; onPractice: (b: string, p: PracticePreset) => void }) {
  const { content, save } = city;
  const def = getBuilding(buildingId);
  const known = knownTargets(save, content, buildingId);
  const all = targetsOf(content, buildingId).filter((t) => t.core);
  const lang = save.settings.language;
  const [chosen, setChosen] = useState<LearningTarget | null>(null);
  const missing = playableTargets(content, buildingId).filter((t) => !known.has(t.id));
  const p = chosen ? save.progress[chosen.id] : null;
  return (
    <Panel title={buildingId === "skelet" ? "Vitrine" : `Verzameling ${def.title}`} sub={`${known.size}/${all.length} verlicht`} onClose={onClose} footer={
      <div className="flex gap-2"><Btn onClick={onBack}>Terug</Btn><Btn look="actie" className="flex-1" disabled={!missing.length} onClick={() => onPractice(buildingId, { targetIds: missing.map((t) => t.id), label: "Wat nog ontbreekt", count: 20 })}>{missing.length ? `Oefen wat ontbreekt (${nf.format(missing.length)})` : "Alles verlicht"}</Btn></div>
    }>
      <div aria-live="polite" className="sticky top-0 z-10 mb-2 min-h-14 rounded-[12px] bg-(--stad-paper-2) px-3 py-2 text-[0.9375rem]">
        {chosen ? <><span className="block font-semibold">{targetName(chosen, lang)}</span>{known.has(chosen.id) ? `Zelfstandig gelukt${p?.open ? ", later een keer gemist" : ""}.` : "Nog niet zelfstandig gelukt."}</> : "Tik een vakje aan voor de naam."}
      </div>
      <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.875rem]">{(["verlicht", "gemist", "donker"] as const).map((k) => <li key={k} className="flex items-center gap-1.5"><span className="size-5"><Cell look={k} /></span>{CELL_TEXT[k]}</li>)}</ul>
      {def.regions.map((r) => {
        const own = all.filter((t) => t.regionId === r.id);
        if (!own.length) return null;
        return (
          <section key={r.id} className="mb-6"><H3>{r.title} <span className="font-normal text-(--stad-ink-soft)">{own.filter((t) => known.has(t.id)).length}/{own.length}</span></H3>
            <div className="flex flex-wrap gap-1.5">{own.map((t) => {
              const look = !known.has(t.id) ? "donker" : save.progress[t.id]?.open ? "gemist" : "verlicht";
              return <button key={t.id} type="button" onClick={() => setChosen(t)} aria-pressed={chosen?.id === t.id} aria-label={`${targetName(t, lang)}, ${CELL_TEXT[look]}`} className={`grid size-11 place-items-center rounded-[8px] focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-(--stad-action) ${chosen?.id === t.id ? "ring-3 ring-(--stad-ink)" : ""}`}><Cell look={look} /></button>;
            })}</div>
          </section>
        );
      })}
    </Panel>
  );
}

export function ExamPanel({ city, buildingId, onBack, onClose, onStarted }: { city: ReadyCity; buildingId: string; onBack: () => void; onClose: () => void; onStarted: (s: Save) => void }) {
  const { content, save, act } = city;
  const [busy, setBusy] = useState(false);
  const def = getBuilding(buildingId);
  const ready = examReadiness(content, buildingId);
  const n = def.coreTargets;
  const full = Math.floor(n / EXAM_BLOCK), left = n % EXAM_BLOCK;
  const extra = expectedPayout(save, content, buildingId, targetsOf(content, buildingId).map((t) => t.id), true).knowledge;
  const start = async () => { setBusy(true); const s = await act((v, ctx) => startExam(v, ctx, buildingId)); setBusy(false); if (s) onStarted(s); };
  return (
    <Panel title={buildingId === "skelet" ? "Grote skeletproeve" : `Proeve ${def.title}`} sub={`${nf.format(n)} opdrachten, ${estimate(n)}`} onClose={onClose} footer={<div className="flex gap-2"><Btn onClick={onBack}>Terug</Btn><Btn look="actie" className="flex-1" disabled={busy || !ready.ready} onClick={start}>Start proeve</Btn></div>}>
      <ul className="list-disc space-y-2 pl-5 text-[1rem]">
        <li>Elk begrip komt precies één keer langs, in {full} blokken van {EXAM_BLOCK}{left ? ` en één van ${left}` : ""}.</li>
        <li>Pauzeren kan altijd, zonder tijdslimiet. Je gaat verder met dezelfde vragen.</li>
        <li>Er is geen hulp en geen uitslag tot je alles hebt ingeleverd.</li>
        <li>Voor de kennisroute heb je minstens {nf.format(def.threshold)} goed nodig en in elk gebied 80%.</li>
      </ul>
      <p className="mt-4 text-[1rem]">{extra > 0 ? `Bij alles goed krijg je nog ${coins(extra)}.` : "Je hebt het kennisbedrag van dit gebouw al volledig ontvangen. Herhalen in vrije rondes levert nog wel munten op."} Begrippen die je al kende, betalen in een proeve niet opnieuw.</p>
      {save.mode === "preview" && <p className="mt-4 text-[0.9375rem] text-(--stad-ink-soft)">Dit is testinhoud. De vragen zijn nog niet medisch beoordeeld.</p>}
    </Panel>
  );
}
