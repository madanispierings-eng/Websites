"use client";

import { useState } from "react";
import { setAppearance, upgradeBuilding, upgradeStatus } from "@/lib/city/actions";
import { currentGoal, dueTargets, gapPlan, openMistakes } from "@/lib/city/advice";
import { getBuilding } from "@/lib/city/catalog";
import { examReadiness, playableTargets } from "@/lib/city/content";
import { priceOf } from "@/lib/city/economy";
import { coverageOf, knownTargets, LEVEL_NAMES, missingForRoute } from "@/lib/city/knowledge";
import { expectedPayout, openExam } from "@/lib/city/sessions";
import type { OwnedBuilding } from "@/lib/city/types";
import { BuildingThumb } from "../art";
import { MODES } from "../task/modes";
import { theBuilding } from "./names";
import { Bar, Btn, coins, Fold, H3, nf, Panel, Pick, plural } from "./parts";
import type { ReadyCity } from "./useCity";

export const PHASE_NAMES = ["", "Paviljoen", "Nieuwe gevel en terras", "Extra verdieping", "Volledige campus", "Stadsmonument"] as const;
const LEVEL_NEEDS = ["", "Geplaatst.", "10% van de begrippen.", "50% van de begrippen.", "80% van de begrippen en in elk gebied minstens 60%.", "De kennisroute behaald.", "Alle begrippen gekend en na minstens 7 dagen een herhaalronde van 20 met 18 of meer goed."];
const STYLES: { id: OwnedBuilding["activeStyle"]; label: string }[] = [{ id: "klassiek", label: "Klassiek" }, { id: "modern", label: "Modern" }, { id: "tuin", label: "Tuin" }];

export interface BuildingPanelProps {
  city: ReadyCity;
  buildingId: string;
  onClose: () => void;
  onPractice: () => void;
  onExam: () => void;
  onExplore: () => void;
  onCollection: () => void;
  onMove: () => void;
  onPreview: (p: { phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"] } | null) => void;
  onUpgraded: () => void;
}

export function BuildingPanel(p: BuildingPanelProps) {
  const { save, content, act } = p.city;
  const [view, setView] = useState<"start" | "verbouw">("start");
  const def = getBuilding(p.buildingId);
  const owned = save.buildings[p.buildingId];
  if (!owned) return null;
  const known = knownTargets(save, content, def.id);
  const cov = coverageOf(content, def.id, known);
  const reward = save.rewards[def.id];
  const exam = examReadiness(content, def.id);
  const running = openExam(save, def.id);
  const goal = currentGoal(save, content);
  const due = dueTargets(save, content, new Date().toISOString(), def.id).length;
  const mistakes = openMistakes(save, content, def.id).length;
  const things = def.id === "skelet" ? "botten" : "begrippen";
  const sub = `Kennis ${owned.knowledgeLevel}/6 · Bouwfase ${owned.purchasedPhase}/5`;

  if (view === "verbouw") return <Rebuild {...p} owned={owned} sub={sub} act={act} onBack={() => { p.onPreview(null); setView("start"); }} />;

  if (p.city.missing.includes(def.id)) return (
    <Panel title={def.title} sub={sub} onClose={p.onClose}>
      <p className="text-[1rem]">De oefenstof van dit gebouw kon niet worden geladen. Controleer je verbinding en laad opnieuw. Je voortgang is bewaard.</p>
      <div className="mt-4 flex flex-wrap gap-2 *:flex-[1_1_45%]"><Btn look="actie" onClick={() => location.reload()}>Opnieuw laden</Btn><Btn onClick={() => setView("verbouw")}>Verbouwen</Btn><Btn onClick={p.onMove}>Verplaatsen</Btn></div>
    </Panel>
  );

  const all = playableTargets(content, def.id).map((t) => t.id);
  const extra = expectedPayout(save, content, def.id, all, true).knowledge;
  const missing = missingForRoute(cov);
  const goalPrice = goal ? priceOf(goal) : 0;
  const plan = goal ? gapPlan(save, content, goal) : null;

  return (
    <Panel title={def.title} sub={sub} onClose={p.onClose}>
      <div className="flex flex-wrap gap-4">
        <BuildingThumb buildingId={def.id} phase={owned.activePhase} style={owned.activeStyle} className="h-28 w-28 shrink-0 rounded-[12px] bg-(--stad-paper-2)" />
        <div className="min-w-0 flex-[1_1_9rem] text-[0.9375rem]">
          <p className="font-semibold">{LEVEL_NAMES[owned.knowledgeLevel]}</p>
          <p className="mt-1">{nf.format(cov.known)}/{nf.format(cov.total)} {things} gekend</p>
          <p className="mt-1 text-(--stad-ink-soft)">{reward?.bestExam ? `Beste proeve ${reward.bestExam.correct}/${reward.bestExam.total}` : "Nog geen proeve gemaakt"}</p>
          {due > 0 && <p className="mt-1">{plural(due, "begrip", "begrippen")} klaar om te herhalen</p>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 *:flex-[1_1_45%]">
        <Btn look="actie" onClick={p.onPractice}>Oefenen</Btn>
        <Btn onClick={p.onExam} disabled={!running && !exam.ready}>{running ? "Proeve hervatten" : "Proeve"}</Btn>
        <Btn onClick={() => setView("verbouw")}>Verbouwen</Btn>
        <Btn onClick={p.onMove}>Verplaatsen</Btn>
      </div>
      <p className="mt-3 text-[0.9375rem]">
        {def.id === "skelet" ? "Grote skeletproeve" : `Proeve ${def.title}`} • {nf.format(def.coreTargets)} {things} • pauzeren kan altijd
      </p>
      {!exam.ready
        ? <p className="mt-1 text-[0.9375rem] text-(--stad-ink-soft)">De proeve gaat open als alle {nf.format(exam.total)} begrippen een toetsvraag hebben. Nu zijn dat er {nf.format(exam.covered)}. Oefenen en sparen kan gewoon.</p>
        : <p className="mt-1 text-[0.9375rem] text-(--stad-ink-soft)">{extra > 0 ? `Nog mogelijk: ${coins(extra)} extra.` : "Je hebt het volledige kennisbedrag van dit gebouw al ontvangen."}</p>}

      <div className="mt-5 space-y-2">
        <Fold summary={<><span className="mb-1.5 block">{reward?.routeAchievedAt ? "Kennisroute behaald" : <>Kennisroute {nf.format(cov.known)}/{nf.format(cov.threshold)} • alle regio’s</>}</span><Bar value={cov.known} max={cov.threshold} label="Kennisroute" /></>}>
          {reward?.routeAchievedAt
            ? <p>{reward.routeVia === "proeve" ? "In één proeve behaald." : "Verspreid geleerd."} Deze route is klaar.</p>
            : <ul className="list-disc space-y-1 pl-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul>}
          <table className="mt-3 w-full text-left text-[0.875rem]">
            <thead><tr><th className="py-1 font-semibold">Gebied</th><th className="py-1 text-right font-semibold">Gekend</th><th className="py-1 pl-3 text-right font-semibold">Minimaal</th></tr></thead>
            <tbody>{cov.regions.map((r) => <tr key={r.id}><td className="py-1 pr-2">{r.title}</td><td className="text-right tabular-nums">{r.known}/{r.total}</td><td className="pl-3 text-right tabular-nums">{r.minimum || "volgt"}</td></tr>)}</tbody>
          </table>
        </Fold>
        {goal && (
          <Fold summary={<><span className="mb-1.5 block">Spaarroute {nf.format(Math.min(save.balance, goalPrice))}/{nf.format(goalPrice)} munten</span><Bar value={save.balance} max={goalPrice} label="Spaarroute" tone="coin" /></>}>
            <p>Je spaart voor {theBuilding(getBuilding(goal).title)}. Daar is geen toets of kennisniveau voor nodig{getBuilding(goal).parentId ? `, alleen ${theBuilding(getBuilding(getBuilding(goal).parentId!).title)} in je stad` : ""}.</p>
            {plan && plan.missing > 0 && <p className="mt-2">Nog {coins(plan.missing)}. {plan.fresh && plan.fresh.count <= 60 ? `Genoeg zijn ${plan.fresh.count} nieuwe begrippen` : ""}{plan.fresh && plan.fresh.count <= 60 && plan.repeat ? " of " : ""}{plan.repeat ? `${plan.repeat.count} bekende begrippen opnieuw goed` : ""}{(plan.fresh && plan.fresh.count <= 60) || plan.repeat ? "." : ""}</p>}
            {plan?.missing === 0 && <p className="mt-2">Je hebt genoeg. Open Bouwen om het te plaatsen.</p>}
          </Fold>
        )}
      </div>

      <H3>Spelvormen</H3>
      <ul className="space-y-1.5 text-[0.9375rem]">{def.modes.map((m) => <li key={m}><span className="font-semibold">{MODES[m].title}.</span> {MODES[m].intro}</li>)}</ul>

      <H3>Verder in dit gebouw</H3>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={p.onExplore}>Vrij verkennen</Btn>
        <Btn onClick={p.onCollection}>{def.id === "skelet" ? "Vitrine" : "Verzameling"} {known.size}/{cov.total}</Btn>
      </div>
      {mistakes > 0 && <p className="mt-3 text-[0.9375rem]">{plural(mistakes, "begrip staat", "begrippen staan")} nog in je foutenlijst. Kies bij Oefenen voor Mijn fouten.</p>}
    </Panel>
  );
}

function Rebuild({ buildingId, city, owned, sub, act, onBack, onClose, onPreview, onUpgraded }: BuildingPanelProps & { owned: OwnedBuilding; sub: string; act: ReadyCity["act"]; onBack: () => void }) {
  const st = upgradeStatus(city.save, buildingId);
  const [shown, setShown] = useState<{ phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"] }>({ phase: owned.activePhase, style: owned.activeStyle });
  const [busy, setBusy] = useState(false);
  const show = (next: Partial<typeof shown>) => { const v = { ...shown, ...next }; setShown(v); onPreview(v.phase === owned.activePhase && v.style === owned.activeStyle ? null : v); };
  const goal = city.save.goalBuildingId ?? currentGoal(city.save, city.content);
  const canUse = shown.phase <= owned.purchasedPhase && (shown.phase !== owned.activePhase || shown.style !== owned.activeStyle);
  const buyable = st.nextPhase === shown.phase;
  const shortAfter = goal ? Math.max(0, priceOf(goal) - (city.save.balance - st.price)) : 0;

  const buy = async () => {
    if (busy || !st.nextPhase) return;
    setBusy(true);
    const next = await act((s, ctx) => {
      const r = upgradeBuilding(s, ctx, buildingId, st.nextPhase!);
      return r.ok && st.nextPhase === 5 ? setAppearance(r.value, buildingId, { style: shown.style }) : r;
    });
    setBusy(false);
    if (next) { onPreview(null); onUpgraded(); }
  };
  const use = async () => { if (await act((s) => setAppearance(s, buildingId, shown))) onPreview(null); };

  return (
    <Panel title={`${getBuilding(buildingId).title} verbouwen`} sub={sub} onClose={onClose} footer={
      <>
        <div className="mb-2 space-y-1 empty:hidden text-[0.9375rem]" aria-live="polite">
          {st.nextPhase && buyable && !st.levelOk && <p>Hiervoor heb je kennisniveau {st.needsLevel} nodig: {LEVEL_NEEDS[st.needsLevel].toLowerCase()}</p>}
          {st.nextPhase && buyable && st.levelOk && st.missingCoins > 0 && <p>Je hebt nog {coins(st.missingCoins)} nodig.</p>}
          {buyable && st.levelOk && !st.missingCoins && goal && shortAfter > 0 && <p>Let op: na deze verbouwing mis je nog {coins(shortAfter)} voor {theBuilding(getBuilding(goal).title)}.</p>}
          {st.nextPhase && shown.phase > st.nextPhase && <p>Koop eerst bouwfase {st.nextPhase}.</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={onBack}>Terug</Btn>
          {buyable && <Btn look="actie" className="flex-1" onClick={buy} disabled={busy || !st.levelOk || st.missingCoins > 0}>Verbouwen voor {nf.format(st.price)} munten</Btn>}
          {canUse && <Btn look="actie" className="flex-1" onClick={use}>Dit uiterlijk gebruiken</Btn>}
        </div>
      </>
    }>
      <p className="text-[0.9375rem]">Tik een bouwfase aan voor een gratis voorvertoning in je stad. Wat je hebt gekocht, kun je altijd gratis afwisselen.</p>
      <BuildingThumb buildingId={buildingId} phase={shown.phase} style={shown.style} className="mx-auto my-3 h-48 w-full rounded-[12px] bg-(--stad-paper-2)" />
      <div className="space-y-2">
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <Pick key={n} on={shown.phase === n} onClick={() => show({ phase: n, style: n === 5 ? shown.style : "klassiek" })} className="w-full justify-between">
            <span>{n}. {PHASE_NAMES[n]}</span>
            <span className="shrink-0 text-[0.875rem] font-normal text-(--stad-ink-soft)">{n <= owned.purchasedPhase ? (n === owned.activePhase ? "In gebruik" : "Gekocht") : `Kennis ${n}`}</span>
          </Pick>
        ))}
      </div>
      {shown.phase === 5 && <div className="mt-3 flex flex-wrap gap-2 *:flex-[1_1_30%]">{STYLES.map((s) => <Pick key={s.id} on={shown.style === s.id} onClick={() => show({ style: s.id })} className="justify-center">{s.label}</Pick>)}</div>}
    </Panel>
  );
}
