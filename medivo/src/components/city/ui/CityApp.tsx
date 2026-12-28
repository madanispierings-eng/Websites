"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buyBuilding, moveBuilding, placeDecoration, togglePath } from "@/lib/city/actions";
import { currentGoal, dueTargets, suggestions } from "@/lib/city/advice";
import { ACADEMY_ID, districts, getBuilding, START_BUILDING } from "@/lib/city/catalog";
import { priceOf } from "@/lib/city/economy";
import { autoSpot, buildSpots, freeSpots, placementProblem, type Tile } from "@/lib/city/map";
import { isCurrentRun, missingBuildings, type RouteDefinition } from "@/lib/city/routes";
import { openExam, resumeSession, startExam } from "@/lib/city/sessions";
import { freshSave } from "@/lib/city/storage";
import type { ContentMode, DecorationKind, Media, OwnedBuilding, RoundFilter, Save } from "@/lib/city/types";
import type { CitySceneHandle, CitySceneProps, SceneMode } from "../contracts";
import { CityScene } from "../scene/CityScene";
import { BuildingPanel } from "./BuildingPanel";
import { BuildPanel } from "./BuildPanel";
import { theBuilding } from "./names";
import { nextActions, type NextAction } from "./next";
import { Bar, Btn, Coin, coins, nf, Panel, PanelSize, plural } from "./parts";
import { RouteScreen, PlazaPanel } from "./Plaza";
import { PracticePanel, type PracticePreset } from "./PracticePanel";
import { ResultScreen } from "./ResultScreen";
import { SessionScreen } from "./SessionScreen";
import { AcademyPanel, MapPanel, PlotPanel, ProfilePanel, ReviewPanel } from "./SmallPanels";
import { CardsScreen, CollectionPanel, ExamPanel, ExploreScreen } from "./StudyScreens";
import { useCity, type CitySource, type ReadyCity } from "./useCity";

type PanelState =
  | { kind: "gebouw" | "proeve" | "vitrine"; id: string }
  | { kind: "oefenen"; id: string; preset?: PracticePreset; key: number }
  | { kind: "bouwen"; first: boolean; detail: string | null }
  | { kind: "kavel"; districtId: string; tile: Tile }
  | { kind: "academie" | "herhalen" | "kaart" | "profiel" }
  | { kind: "plein"; route: string | null };
type ScreenState = { kind: "ronde" | "uitslag"; id: string } | { kind: "verkennen" | "kaarten"; filter: RoundFilter } | { kind: "route"; id: string } | null;

function useCalm() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setCalm(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);
  return calm;
}
function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const q = matchMedia("(min-width: 768px)");
    const read = () => setWide(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);
  return wide;
}

/** Escape sluit de plaats- of versierbalk, waar de focus ook staat. */
function useEscape(onEscape: () => void) {
  const run = useRef(onEscape);
  useEffect(() => { run.current = onEscape; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") run.current(); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
}
/** Duur van de bouwanimatie; daarna pas schuift het paneel over de stad. */
const BUILD_MS = 1700;

export interface CityAppProps { mode: ContentMode; saveKey: string; create?: CitySource["create"]; showTestRoutes?: boolean; bar?: ReactNode }

export function CityApp({ mode, saveKey, create, showTestRoutes = false, bar }: CityAppProps) {
  const city = useCity({ mode, key: saveKey, create });
  if (city.failed && !city.save) return <Shell><Message title="De stad opent niet" text={city.failed}><Btn look="actie" onClick={() => location.reload()}>Probeer opnieuw</Btn></Message></Shell>;
  if (!city.save) return <Shell><p className="grid h-full place-items-center text-[1.0625rem]" role="status">Je stad wordt opgebouwd</p></Shell>;
  return <Shell>{bar}<Game city={city as typeof city & { save: Save }} showTestRoutes={showTestRoutes} /></Shell>;
}
const Shell = ({ children }: { children: ReactNode }) => <div className="stad fixed inset-0 z-50 overflow-hidden bg-(--stad-water) font-sans text-[1rem]">{children}</div>;
const Message = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => <div className="grid h-full place-items-center p-6"><div className="max-w-md rounded-[16px] bg-white p-6"><h1 className="text-[1.375rem] font-semibold">{title}</h1><p className="mt-2 mb-4">{text}</p>{children}</div></div>;

const visit = (lastDistrict: string) => (s: Save) => ({ ok: true as const, value: { ...s, settings: { ...s.settings, lastDistrict } } });

function Game({ city, showTestRoutes }: { city: Omit<ReadyCity, "content"> & { content: ReadyCity["content"] | null }; showTestRoutes: boolean }) {
  const { save, content, act, notice, setNotice } = city;
  const scene = useRef<CitySceneHandle>(null);
  const systemCalm = useCalm();
  const wide = useWide();
  const calm = systemCalm || save.settings.reducedMotion;
  const [panel, setPanel] = useState<PanelState | null>(null);
  const [screen, setScreen] = useState<ScreenState>(null);
  const [sceneMode, setSceneMode] = useState<SceneMode>({ kind: "bekijk" });
  const [celebrate, setCelebrate] = useState<CitySceneProps["celebrate"]>(null);
  const [preview, setPreview] = useState<{ phase: OwnedBuilding["activePhase"]; style: OwnedBuilding["activeStyle"] } | null>(null);
  const [routes, setRoutes] = useState<{ list: RouteDefinition[]; media: Media[]; failed: boolean }>({ list: [], media: [], failed: false });
  const [hideWelcome, setHideWelcome] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hideMissing, setHideMissing] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  /** Net geplaatst gebouw: eerst de camera erheen, daarna het paneel. */
  const [arrival, setArrival] = useState<{ id: string; districtId: string; tile: Tile; wait: number } | null>(null);
  const counter = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { void import("@/lib/city/routes-data").then((m) => setRoutes({ list: m.routes.filter((r) => showTestRoutes || !r.testOnly), media: m.routeMedia, failed: false })).catch(() => setRoutes({ list: [], media: [], failed: true })); }, [showTestRoutes]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 6000); return () => clearTimeout(t); }, [notice, setNotice]);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !scene.current) return;
    opened.current = true;
    if (save.settings.lastDistrict !== "anatomie") scene.current.focusDistrict(save.settings.lastDistrict);
  }, [save.settings.lastDistrict]);

  const layer = screen ? "scherm" : sceneMode.kind !== "bekijk" ? "balk" : panel ? "paneel" : "stad";
  const layerNow = useRef(layer);
  const opener = useRef<HTMLElement | null>(null);
  // Terug in de stad staat de focus weer op de knop waarmee je begon, of anders op de stadsnaam.
  useEffect(() => {
    const was = layerNow.current;
    layerNow.current = layer;
    if (was === layer || layer !== "stad" || (document.activeElement && document.activeElement !== document.body)) return;
    const el = opener.current;
    if (el?.isConnected && el.getClientRects().length) el.focus({ preventScroll: true });
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, [layer]);
  useEffect(() => {
    if (!arrival) return;
    scene.current?.focusSpot(arrival.districtId, arrival.tile);
    const t = setTimeout(() => { setArrival(null); if (layerNow.current === "stad") setPanel({ kind: "gebouw", id: arrival.id }); }, arrival.wait);
    return () => clearTimeout(t);
  }, [arrival]);

  const closePanel = useCallback(() => { setPanel(null); setPreview(null); }, []);
  const openBuilding = useCallback((id: string) => {
    setPreview(null);
    if (id === ACADEMY_ID) { setPanel({ kind: "academie" }); return; }
    setPanel({ kind: "gebouw", id });
    scene.current?.focusBuilding(id);
    const d = save.buildings[id]?.districtId;
    if (d && d !== save.settings.lastDistrict) void act(visit(d), true);
  }, [act, save.buildings, save.settings.lastDistrict]);
  const practise = useCallback((id: string, preset?: PracticePreset) => { setScreen(null); setPreview(null); setPanel({ kind: "oefenen", id, preset, key: ++counter.current }); }, []);
  const seenIntro = () => save.settings.introSeen || void act((s) => ({ ok: true, value: { ...s, settings: { ...s.settings, introSeen: true } } }), true);

  const startPlacing = (id: string, spot?: { districtId: string; tile: Tile }) => {
    const owned = save.buildings[id];
    const at = spot ?? (owned ? { districtId: owned.districtId, tile: owned.tile } : autoSpot(save, getBuilding(id).districtId));
    setPanel(null); setPreview(null);
    setSceneMode({ kind: "plaats", buildingId: id, spot: at, rotation: owned?.rotation ?? 0, moving: Boolean(owned) });
    requestAnimationFrame(() => scene.current?.focusSpot(at.districtId, at.tile));
  };
  const stopPlacing = () => setSceneMode({ kind: "bekijk" });

  const ready = content ? (city as ReadyCity) : null;
  const goal = content ? currentGoal(save, content) : null;
  const now = useMemo(() => new Date().toISOString(), [save]); // eslint-disable-line react-hooks/exhaustive-deps
  const due = content ? dueTargets(save, content, now).length : 0;
  const openRoute = routes.list.find((r) => save.routeRuns[r.routeId] && !save.routeRuns[r.routeId].finishedAt && isCurrentRun(r, save.routeRuns[r.routeId]));
  const patient = openRoute ?? routes.list.find((r) => !missingBuildings(save, r).length && !save.routes[r.routeId]) ?? null;
  const fresh = !save.settings.introSeen && !Object.keys(save.sessions).length;
  const openRouteId = openRoute?.routeId, openRouteName = openRoute?.patient.name;
  const actions = useMemo(() => (content ? nextActions(save, content, now, openRouteId ? { routeId: openRouteId, name: openRouteName! } : null) : []), [save, content, now, openRouteId, openRouteName]);
  const hasNext = Object.keys(save.buildings).length > 1;

  const openBuildBook = () => {
    setSceneMode({ kind: "bekijk" });
    setPanel({ kind: "bouwen", first: !hasNext, detail: null });
  };
  const resume = async (id: string) => { const s = await act((v, ctx) => resumeSession(v, ctx, id)); if (s) { setPanel(null); setScreen({ kind: "ronde", id }); } };
  const started = (s: Save) => { setPanel(null); seenIntro(); setScreen({ kind: "ronde", id: s.activeSessionId! }); };
  const follow = (a: NextAction) => {
    if (a.kind === "ronde") void resume(a.sessionId);
    else if (a.kind === "route") setScreen({ kind: "route", id: a.routeId });
    else if (a.kind === "oefenen") practise(a.buildingId, a.preset);
    else if (a.kind === "bouwen") openBuildBook();
    else setPanel({ kind: "herhalen" });
  };
  const exam = async (id: string) => {
    if (!openExam(save, id)) { setPanel({ kind: "proeve", id }); return; }
    const s = await act((v, ctx) => startExam(v, ctx, id));
    if (s) started(s);
  };

  const confirmPlace = async () => {
    if (sceneMode.kind !== "plaats" || !sceneMode.spot || busy) return;
    setBusy(true);
    const { buildingId, spot, rotation, moving } = sceneMode;
    const next = await act((s, ctx) => (moving ? moveBuilding(s, { buildingId, ...spot, rotation }) : buyBuilding(s, ctx, { buildingId, ...spot, rotation })));
    setBusy(false);
    if (!next) return;
    stopPlacing();
    if (!moving) setCelebrate({ buildingId, kind: "bouw", key: `${buildingId}:${next.revision}` });
    if (next.settings.lastDistrict !== spot.districtId) void act(visit(spot.districtId), true);
    setArrival({ id: buildingId, ...spot, wait: moving || calm ? 0 : BUILD_MS });
  };
  const cycleSpot = (districtId?: string) => {
    if (sceneMode.kind !== "plaats") return;
    const d = districtId ?? sceneMode.spot?.districtId ?? "anatomie";
    const own = sceneMode.moving ? save.buildings[sceneMode.buildingId] : null;
    const free = buildSpots(d).filter((p) => freeSpots(save, d).includes(p) || (own?.districtId === d && own.tile.col === p.col && own.tile.row === p.row));
    if (!free.length) { setNotice("In deze wijk is geen vrije kavel meer."); return; }
    const i = districtId ? -1 : free.findIndex((p) => p.col === sceneMode.spot?.tile.col && p.row === sceneMode.spot?.tile.row);
    const tile = free[(i + 1) % free.length];
    setSceneMode({ ...sceneMode, spot: { districtId: d, tile } });
    scene.current?.focusSpot(d, tile);
  };

  // Het paneel meldt zijn echte maat, zodat het gekozen gebouw in het vrije deel van de stad staat.
  const inset = !panel ? { right: 0, bottom: fresh ? 250 : !hideWelcome && actions.length ? 150 : 72 } : wide ? { right: size.width + 20, bottom: 0 } : { right: 0, bottom: size.height };
  const selected = panel && "id" in panel ? panel.id : panel?.kind === "academie" ? ACADEMY_ID : null;
  const routeShown = panel?.kind === "plein" && panel.route ? routes.list.find((r) => r.routeId === panel.route) : null;
  const inScreen = screen !== null;

  return (
    <PanelSize.Provider value={setSize}>
      <div ref={root} className="absolute inset-0" inert={inScreen} aria-hidden={inScreen} onFocusCapture={(e) => { if (e.target instanceof HTMLElement && e.target !== heading.current && !e.target.closest(".stad-paneel,.stad-balk")) opener.current = e.target; }}>
        <CityScene
          ref={scene} save={save} content={content} mode={sceneMode} selected={selected}
          highlights={panel?.kind === "bouwen" && panel.detail && save.buildings[panel.detail] ? [panel.detail] : routeShown ? routeShown.requiredBuildings.filter((b) => save.buildings[b]) : []}
          routeLine={routeShown ? routeShown.requiredBuildings.filter((b) => save.buildings[b]) : []}
          patient={patient ? { name: patient.patient.name } : null} celebrate={celebrate} preview={preview && panel?.kind === "gebouw" ? { buildingId: panel.id, ...preview } : null}
          reducedMotion={calm} inset={inset}
          onSelect={(id) => { if (sceneMode.kind !== "bekijk") return; if (id) openBuilding(id); else closePanel(); }}
          onPatient={() => setPanel({ kind: "plein", route: patient?.routeId ?? null })}
          onSpot={(districtId, tile) => {
            if (sceneMode.kind === "plaats") setSceneMode({ ...sceneMode, spot: { districtId, tile } });
            else if (sceneMode.kind === "bekijk") setPanel({ kind: "kavel", districtId, tile });
          }}
          onTile={(districtId, tile) => {
            if (sceneMode.kind !== "versier") return;
            const { item } = sceneMode;
            void act((s, ctx) => (item === "pad" ? togglePath(s, districtId, tile) : placeDecoration(s, ctx, { kind: item, districtId, tile })));
          }}
          onHold={(id) => id !== ACADEMY_ID && startPlacing(id)}
        />

        <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-2 md:p-4">
          <div className="min-w-0 flex-[2_1_6.5rem]"><div className="pointer-events-auto w-fit rounded-[12px] bg-(--stad-paper) px-3 py-2 md:px-4">
            <h1 ref={heading} tabIndex={-1} className="line-clamp-3 wrap-break-word outline-none font-[family-name:var(--font-fraunces)] text-[1rem] leading-tight font-semibold md:text-[1.25rem]">{save.cityName}</h1>
            {save.mode === "preview" && <p className="text-[0.875rem] leading-tight font-semibold whitespace-nowrap text-(--stad-fout)">Testinhoud</p>}
          </div></div>
          <div className="pointer-events-auto flex max-w-max min-w-0 flex-[1_1_11rem] items-stretch gap-3 rounded-[12px] bg-(--stad-paper) px-3 py-1 md:flex-initial">
            <p className="flex shrink-0 items-center gap-1.5 text-[1.0625rem] font-semibold tabular-nums"><Coin />{nf.format(save.balance)}<span className="sr-only"> munten</span></p>
            {goal && <button type="button" onClick={() => setPanel({ kind: "bouwen", first: false, detail: goal })} className="min-h-11 w-24 min-w-0 sm:w-28 rounded-[8px] text-left focus-visible:outline-3 focus-visible:outline-(--stad-action) md:w-44"><span className="mb-1 block truncate text-[0.875rem] leading-tight">{getBuilding(goal).title}</span><Bar value={save.balance} max={priceOf(goal)} label={`Gespaard voor ${theBuilding(getBuilding(goal).title)}`} tone="coin" /></button>}
          </div>
        </header>

        {sceneMode.kind === "bekijk" && (
          <div className={`absolute right-2 z-10 flex flex-col gap-1.5 md:right-4 ${panel ? "hidden" : "top-20 md:top-auto md:bottom-24"}`}>
            <ZoomBtn label="Inzoomen" onClick={() => scene.current?.zoomBy(1.4)} d="M10 4v12M4 10h12" /><ZoomBtn label="Uitzoomen" onClick={() => scene.current?.zoomBy(1 / 1.4)} d="M4 10h12" /><ZoomBtn label="Terug naar het plein" onClick={() => scene.current?.home()} d="M3.5 10L10 4l6.5 6M5.5 9v7h9V9" />
          </div>
        )}

        {sceneMode.kind === "plaats" && <PlaceBar save={save} mode={sceneMode} busy={busy} onRotate={() => setSceneMode({ ...sceneMode, rotation: sceneMode.rotation ? 0 : 1 })} onNext={() => cycleSpot()} onDistrict={cycleSpot} onConfirm={confirmPlace} onCancel={stopPlacing} />}
        {sceneMode.kind === "versier" && <DecorBar item={sceneMode.item} save={save} map={() => root.current?.querySelector<HTMLElement>(".sb") ?? null} onDone={stopPlacing} />}

        <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 *:pointer-events-auto md:bottom-4 ${sceneMode.kind !== "bekijk" || (panel && !wide) ? "hidden" : panel ? "md:max-xl:right-[27.625rem] md:max-xl:left-1" : ""}`}>
          {!panel && fresh && (
            <section aria-label="Welkom" className="mx-3 max-w-md rounded-[16px] bg-(--stad-paper) px-5 py-4">
              <p className="font-[family-name:var(--font-fraunces)] text-[1.375rem] leading-tight font-semibold text-balance">Jij bouwt deze stad met wat je weet.</p>
              <p className="mt-1.5 text-[0.9375rem]">Begin in het Skeletmuseum. Elk bot dat je zelf herkent, levert munten op voor je volgende gebouw.</p>
              <div className="mt-3 flex gap-2"><Btn look="actie" className="flex-1" disabled={!content} onClick={() => { seenIntro(); practise(START_BUILDING); }}>Speel</Btn><Btn onClick={seenIntro}>Sla over</Btn></div>
            </section>
          )}
          {!panel && !fresh && !hideWelcome && !arrival && actions.length > 0 && (
            <section aria-label="Verder spelen" className="relative mx-3 flex max-w-2xl flex-wrap items-center gap-2 rounded-[16px] bg-(--stad-paper) p-2.5 pr-14">
              {actions.map((a, i) => <Btn key={a.label} look={i ? "gewoon" : "actie"} onClick={() => follow(a)}>{a.label}</Btn>)}
              <button type="button" aria-label="Verberg dit" onClick={() => { setHideWelcome(true); heading.current?.focus(); }} className="absolute top-2.5 right-2.5 grid size-11 place-items-center rounded-[10px] hover:bg-(--stad-paper-2) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><svg viewBox="0 0 20 20" className="size-4" aria-hidden="true"><path d="M4.5 4.5l11 11m0-11l-11 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
            </section>
          )}
          <nav aria-label="Stad" className="flex w-full flex-wrap bg-(--stad-paper) px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:w-auto md:max-w-full md:rounded-[16px] md:p-1.5">
            {([["Bouwen", openBuildBook, "bouwen"], ["Herhalen", () => setPanel({ kind: "herhalen" }), "herhalen"], ["Kaart", () => setPanel({ kind: "kaart" }), "kaart"], ["Profiel", () => setPanel({ kind: "profiel" }), "profiel"]] as const).map(([label, go, kind]) => (
              <button key={label} type="button" disabled={!content} aria-pressed={panel?.kind === kind} onClick={go} className={`relative min-h-14 flex-[1_1_20%] rounded-[10px] px-1.5 text-[1rem] font-semibold hover:bg-(--stad-paper-2) focus-visible:outline-3 focus-visible:outline-(--stad-action) aria-pressed:bg-(--stad-action-soft) md:min-h-12 md:flex-none ${panel ? "md:px-2 xl:px-5" : "md:px-5"}`}>
                {label}{kind === "herhalen" && due > 0 && <span className="ml-1 text-[0.875rem] font-semibold text-(--stad-action)">{due}</span>}
              </button>
            ))}
          </nav>
        </div>

        {sceneMode.kind === "bekijk" && panel && (ready ? renderPanel() : (
          <Panel title="De oefenstof wordt geladen" onClose={closePanel}><p className="text-[1rem]" role="status">Dit duurt meestal een paar tellen. Daarna gaat dit scherm vanzelf open. Duurt het lang, controleer dan je verbinding.</p><Btn className="mt-4" onClick={() => location.reload()}>Opnieuw laden</Btn></Panel>
        ))}
      </div>

      {ready && screen && renderScreen()}
      {(city.failed || (city.missing.length > 0 && !hideMissing)) && !screen && !panel && (
        <div role="alert" className="absolute inset-x-3 top-24 z-50 mx-auto max-w-md rounded-[12px] bg-(--stad-fout-soft) px-4 py-3 text-[0.9375rem] text-(--stad-fout)">
          <p>{city.failed ?? `Niet geladen: de oefenstof van ${city.missing.map((id) => getBuilding(id).title).join(", ")}. Controleer je verbinding. De rest van je stad werkt gewoon.`}</p>
          <div className="mt-2 flex flex-wrap gap-2"><Btn className="bg-white" onClick={() => location.reload()}>Opnieuw laden</Btn>{!city.failed && <Btn look="stil" onClick={() => setHideMissing(true)}>Verder spelen</Btn>}</div>
        </div>
      )}
      <div aria-live="polite" className="pointer-events-none absolute inset-x-3 top-20 z-50 mx-auto max-w-md">{notice && <p className="rounded-[12px] bg-(--stad-ink) px-4 py-3 text-[0.9375rem] text-white">{notice}</p>}</div>
    </PanelSize.Provider>
  );

  function renderPanel() {
    const c = ready!;
    const p = panel!;
    switch (p.kind) {
      case "gebouw": return <BuildingPanel key={p.id} city={c} buildingId={p.id} onClose={closePanel} onPractice={() => practise(p.id)} onExam={() => void exam(p.id)} onExplore={() => setScreen({ kind: "verkennen", filter: { buildingIds: [p.id], scopes: [], side: null } })} onCollection={() => setPanel({ kind: "vitrine", id: p.id })} onMove={() => startPlacing(p.id)} onPreview={setPreview} onUpgraded={() => setCelebrate({ buildingId: p.id, kind: "verbouw", key: `${p.id}:${++counter.current}` })} />;
      case "proeve": return <ExamPanel city={c} buildingId={p.id} onBack={() => openBuilding(p.id)} onClose={closePanel} onStarted={started} />;
      case "vitrine": return <CollectionPanel city={c} buildingId={p.id} onBack={() => openBuilding(p.id)} onClose={closePanel} onPractice={practise} />;
      case "oefenen": return <PracticePanel key={p.key} city={c} buildingId={p.id} preset={p.preset} onBack={() => openBuilding(p.id)} onClose={closePanel} onStarted={started} onExplore={(filter) => setScreen({ kind: "verkennen", filter })} onCards={(filter) => setScreen({ kind: "kaarten", filter })} />;
      case "bouwen": return <BuildPanel city={c} first={p.first && suggestions(save, c.content).length > 0} detail={p.detail} onDetail={(detail) => setPanel({ ...p, detail })} onPlace={(id) => startPlacing(id)} onDecorate={(item) => { setPanel(null); setSceneMode({ kind: "versier", item }); }} onPractice={practise} onOpen={openBuilding} onClose={closePanel} />;
      case "kavel": return <PlotPanel city={c} onPlaceHere={(id) => startPlacing(id, { districtId: p.districtId, tile: p.tile })} onBook={openBuildBook} onPractice={practise} onClose={closePanel} />;
      case "academie": return <AcademyPanel city={c} onBuilding={openBuilding} onBook={openBuildBook} onReview={() => setPanel({ kind: "herhalen" })} onMap={() => setPanel({ kind: "kaart" })} onPlaza={() => setPanel({ kind: "plein", route: null })} onClose={closePanel} />;
      case "herhalen": return <ReviewPanel city={c} onStarted={started} onPractice={practise} onClose={closePanel} />;
      case "kaart": return <MapPanel city={c} onDistrict={(id) => { if (!wide) closePanel(); scene.current?.focusDistrict(id); }} onBuilding={openBuilding} onDetail={(id) => setPanel({ kind: "bouwen", first: false, detail: id })} onPractice={practise} onPlaza={() => setPanel({ kind: "plein", route: null })} onClose={closePanel} />;
      case "profiel": return <ProfilePanel city={c} onClose={closePanel} onReset={async () => { await c.replace(freshSave(save.mode, new Date().toISOString())); setPanel(null); setHideWelcome(false); scene.current?.home(); }} />;
      case "plein": return <PlazaPanel city={c} routes={routes.list} failed={routes.failed} selected={p.route} onSelect={(route) => setPanel({ kind: "plein", route })} onStart={(id) => { setPanel(null); setScreen({ kind: "route", id }); }} onBuilding={(id) => setPanel({ kind: "bouwen", first: false, detail: id })} onClose={closePanel} />;
    }
  }
  function renderScreen() {
    const c = ready!;
    const s = screen!;
    const leave = () => { setScreen(null); setHideWelcome(false); };
    switch (s.kind) {
      case "ronde": return <SessionScreen city={c} sessionId={s.id} reducedMotion={calm} onLeave={leave} onDone={() => setScreen({ kind: "uitslag", id: s.id })} />;
      case "uitslag": {
        const r = save.sessions[s.id]?.result;
        const big = Boolean(r?.payouts.some((p) => p.routeAchieved) || r?.perfectExam);
        return <ResultScreen city={c} sessionId={s.id} onPractice={practise} onBuild={() => { setScreen(null); openBuildBook(); if (big) scene.current?.home(); }} onCity={() => { leave(); if (big && !hasNext) { openBuildBook(); scene.current?.home(); } }} />;
      }
      case "verkennen": return <ExploreScreen city={c} filter={s.filter} onPractice={practise} onClose={leave} />;
      case "kaarten": return <CardsScreen city={c} filter={s.filter} onPractice={practise} onClose={leave} />;
      case "route": {
        const route = routes.list.find((r) => r.routeId === s.id);
        return route ? <RouteScreen city={c} route={route} extraMedia={routes.media} reducedMotion={calm} onLeave={leave} /> : null;
      }
    }
  }
}

function ZoomBtn({ label, d, onClick }: { label: string; d: string; onClick: () => void }) {
  return <button type="button" aria-label={label} onClick={onClick} className="grid size-11 place-items-center rounded-[10px] bg-(--stad-paper) hover:bg-(--stad-paper-2) focus-visible:outline-3 focus-visible:outline-(--stad-action)"><svg viewBox="0 0 20 20" className="size-5" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>;
}

const barClass = "stad-balk absolute inset-x-0 bottom-0 z-20 bg-(--stad-paper) px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[37.5rem] md:max-w-[calc(100%-2rem)] md:-translate-x-1/2 md:rounded-[16px]";
function PlaceBar({ save, mode, busy, onRotate, onNext, onDistrict, onConfirm, onCancel }: { save: Save; mode: Extract<SceneMode, { kind: "plaats" }>; busy: boolean; onRotate: () => void; onNext: () => void; onDistrict: (id: string) => void; onConfirm: () => void; onCancel: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, []);
  useEscape(onCancel);
  const def = getBuilding(mode.buildingId);
  const problem = mode.spot ? placementProblem(save, mode.spot.districtId, mode.spot.tile, mode.moving ? mode.buildingId : undefined) : "Kies een kavel op de kaart.";
  const price = priceOf(mode.buildingId);
  return (
    <section aria-label={`${def.title} plaatsen`} className={barClass}>
      <h2 ref={head} tabIndex={-1} className="text-[1.0625rem] font-semibold outline-none">{def.title} {mode.moving ? "verplaatsen" : "plaatsen"}</h2>
      <p aria-live="polite" className={`mt-0.5 text-[0.9375rem] ${problem ? "text-(--stad-fout)" : ""}`}>{problem ?? (mode.moving ? "Deze kavel is vrij. Verplaatsen is gratis." : `Deze kavel is vrij. Na aankoop houd je ${coins(save.balance - price)} over.`)}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="flex min-w-0 flex-[1_1_15rem] items-center md:flex-[1_1_10rem] gap-2 text-[0.9375rem] font-semibold">Wijk
        <select value={mode.spot?.districtId ?? "anatomie"} onChange={(e) => onDistrict(e.target.value)} className="h-11 min-w-0 flex-1 rounded-[10px] border-2 border-(--stad-paper-3) bg-white px-2 text-[1rem] font-normal">{districts.map((d) => <option key={d.id} value={d.id}>{d.title}{save.districts.includes(d.id) ? "" : " (nieuw, gratis)"}</option>)}</select></label>
        <Btn className="flex-1 md:flex-none" onClick={onNext}>Volgende kavel</Btn><Btn className="flex-1 md:flex-none" onClick={onRotate}>Draaien</Btn>
      </div>
      <div className="mt-2 flex flex-wrap gap-2"><Btn className="flex-1" onClick={onCancel}>Annuleren</Btn><Btn look="actie" className="flex-[2_1_10rem]" disabled={Boolean(problem) || busy} onClick={onConfirm}>{mode.moving ? "Hier neerzetten" : `Bouwen voor ${coins(price)}`}</Btn></div>
    </section>
  );
}
const DECOR_NAME: Record<DecorationKind | "pad", string> = { boom: "Boom", bloemen: "Bloemperk", bank: "Bank", lantaarn: "Lantaarn", plein: "Pleintje", brug: "Bruggetje", fontein: "Fontein", pad: "Pad" };
function DecorBar({ item, save, map, onDone }: { item: DecorationKind | "pad"; save: Save; map: () => HTMLElement | null; onDone: () => void }) {
  const getMap = useRef(map);
  useEscape(onDone);
  // De focus gaat naar de kaart, zodat de pijltjestoetsen meteen werken; de uitleg wordt erbij voorgelezen.
  useEffect(() => {
    const el = getMap.current();
    el?.setAttribute("aria-describedby", "versieruitleg");
    el?.focus({ preventScroll: true });
    return () => el?.removeAttribute("aria-describedby");
  }, []);
  return (
    <section aria-label="Versieren" className={barClass}>
      <h2 className="text-[1.0625rem] font-semibold">{DECOR_NAME[item]}</h2>
      <p id="versieruitleg" className="mt-0.5 text-[0.9375rem]">{item === "boom" && save.freeTreeAvailable ? "Je eerste boom is gratis. " : ""}{item === "pad" ? "Tik op gras om een pad te leggen. Nog een keer tikken haalt het weg." : `Tik op een vrij stuk gras. Straten en kavels blijven altijd vrij. Je hebt ${coins(save.balance)}.`} {save.decorations.length > 0 && <>Er {save.decorations.length === 1 ? "staat" : "staan"} {plural(save.decorations.length, "versiering", "versieringen")} in je stad.</>}<span className="pointer-coarse:sr-only"> Met het toetsenbord: kies een plek met de pijltjes, zet neer met Enter en stop met Escape.</span></p>
      <Btn look="actie" className="mt-2 w-full" onClick={onDone}>Klaar</Btn>
    </section>
  );
}
