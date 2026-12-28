"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getBuilding } from "@/lib/city/catalog";
import { evaluate } from "@/lib/city/evaluate";
import { advance, answerNode, answerSpot, isCurrentRun, MAX_REMEDIATION, missingBuildings, nodePhase, routeFor, saveRoutePartial, scoreRoute, startRoute, type RouteDefinition, type RouteNode, type RouteTask } from "@/lib/city/routes";
import type { Evaluation, Media, Save, TaskResponse } from "@/lib/city/types";
import { MotionCompare } from "../task/Motion";
import { comparedMotions } from "../task/motions";
import { TaskRunner } from "../task/TaskRunner";
import { describe } from "../task/text";
import { dossierOf, filterChoices, filterRoutes, keptRoutes, lastReply, LEVELS, rankingOf, sayer, talksOf, toggleKept, type RouteFilter } from "./dossier";
import { regionNamer } from "./names";
import { Btn, focusStart, Fold, H3, Panel, Pick } from "./parts";
import type { ReadyCity } from "./useCity";

const MEDAL = { brons: "Brons", zilver: "Zilver", goud: "Goud" } as const;
const KIND = { kennismaking: "Kennismaking", regulier: "Reguliere route", overleg: "Overleg" } as const;
const placeName = (id: string) => (id === "plein" ? "Academieplein" : getBuilding(id).title);

export function PlazaPanel({ city, routes, failed, selected, onSelect, onStart, onBuilding, onClose }: { city: ReadyCity; routes: RouteDefinition[]; failed: boolean; selected: string | null; onSelect: (id: string | null) => void; onStart: (id: string) => void; onBuilding: (id: string) => void; onClose: () => void }) {
  const { save, act } = city;
  const [filter, setFilter] = useState<RouteFilter>({});
  const [guided, setGuided] = useState(false);
  const kept = keptRoutes(save);
  const list = filterRoutes(routes, save, filter);
  const ready = list.filter((r) => !missingBuildings(save, r).length);
  const later = list.filter((r) => missingBuildings(save, r).length);
  const r = routes.find((x) => x.routeId === selected);
  if (r) {
    const missing = missingBuildings(save, r);
    const run = save.routeRuns[r.routeId];
    const busy = run && !run.finishedAt && isCurrentRun(r, run);
    const compact = missing.length ? routes.find((x) => x.routeId === r.compactRouteId) : undefined;
    const played = save.routes[r.routeId]?.playedVariants ?? [];
    const free = !busy && r.variants.every((v) => played.includes(v.variantId));
    const start = async () => {
      // Een nieuwe poging krijgt een andere casusvariant als die er is; een kennismaking begint altijd bij de eerste.
      const last = run ? r.variants.findIndex((v) => v.variantId === run.variantId) : -1;
      if (await act((s, ctx) => startRoute(s, r, ctx.now, last >= 0 ? last + 1 : r.kind === "kennismaking" ? 0 : ctx.seed(), guided))) onStart(r.routeId);
    };
    return (
      <Panel title={r.title} sub={`${KIND[r.kind]}, ongeveer ${r.minutes[0]} tot ${r.minutes[1]} minuten`} onClose={onClose} footer={
        <div className="flex gap-2"><Btn onClick={() => onSelect(null)}>Terug</Btn><Btn look="actie" className="flex-1" disabled={missing.length > 0} onClick={start}>{busy ? "Consult hervatten" : save.routes[r.routeId] ? "Opnieuw spelen" : "Start consult"}</Btn></div>
      }>
        <p className="text-[1rem]">{r.patient.name}, {r.patient.age} jaar. {r.complaint}</p>
        <blockquote className="mt-3 rounded-[14px] rounded-tl-[4px] bg-(--stad-paper-2) px-4 py-3 text-[1.0625rem]">“{r.patient.opening}”</blockquote>
        <H3>Haltes</H3>
        <ol className="space-y-1 text-[0.9375rem]">{r.requiredBuildings.map((b) => <li key={b} className="flex items-center justify-between gap-2"><span>{placeName(b)}</span>{save.buildings[b] ? <span className="text-(--stad-ink-soft)">staat in je stad</span> : <Btn look="stil" onClick={() => onBuilding(b)}>Bekijk gebouw</Btn>}</li>)}</ol>
        {missing.length > 0 && <p className="mt-3 text-[0.9375rem]">Deze casus gebruikt stof uit {missing.map(placeName).join(" en ")}. Speel intussen een kortere route die al helemaal kan.</p>}
        {compact && <Btn className="mt-2" onClick={() => onSelect(compact.routeId)}>Bekijk de korte route: {compact.title}</Btn>}
        {!busy && !missing.length && (
          <><H3>Hoe wil je spelen</H3><div className="flex flex-wrap gap-2 *:flex-[1_1_45%]"><Pick on={!guided} onClick={() => setGuided(false)} className="justify-center">Zelfstandig</Pick><Pick on={guided} onClick={() => setGuided(true)} className="justify-center">Begeleid</Pick></div>
            <p className="mt-2 text-[0.9375rem] text-(--stad-ink-soft)">Begeleid geeft je aanwijzingen. Alleen een aanwijzing die je echt opent, telt mee in het oordeel.</p></>
        )}
        <Pick on={kept.includes(r.routeId)} onClick={() => act((s) => ({ ok: true, value: toggleKept(s, r.routeId) }))} className="mt-4">{kept.includes(r.routeId) ? "Bewaard voor later" : "Bewaar voor later"}</Pick>
        {save.routes[r.routeId] && <p className="mt-4 text-[0.9375rem]">Beste medaille: {MEDAL[save.routes[r.routeId].medal]}, {save.routes[r.routeId].bestScore}/{save.routes[r.routeId].total} zelfstandig.{free && " Je hebt elke variant gespeeld. Nog een keer is vrij oefenen: je medaille verandert niet."}</p>}
        <p className="mt-4 text-[0.9375rem] text-(--stad-ink-soft)">Fictieve casus voor onderwijs. Testinhoud, nog niet medisch beoordeeld. Een route levert een haltebord op, geen munten.</p>
      </Panel>
    );
  }
  const Item = ({ x }: { x: RouteDefinition }) => {
    const missing = missingBuildings(save, x);
    const run = save.routeRuns[x.routeId];
    return (
      <button type="button" onClick={() => onSelect(x.routeId)} className="block w-full rounded-[12px] bg-(--stad-paper-2) px-4 py-3 text-left text-[0.9375rem] hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)">
        <span className="block text-[1.0625rem] leading-snug font-semibold">{x.title}</span>
        <span className="mt-0.5 block">{x.patient.name}, {x.minutes[0]} tot {x.minutes[1]} minuten{x.level && `, ${LEVELS[x.level].toLowerCase()}`}{kept.includes(x.routeId) && ", bewaard"}</span>
        <span className="block text-(--stad-ink-soft)">{missing.length ? `Nodig: ${missing.map(placeName).join(", ")}` : run && !run.finishedAt && isCurrentRun(x, run) ? "Halverwege, je kunt hervatten" : save.routes[x.routeId] ? `${MEDAL[save.routes[x.routeId].medal]} behaald` : "Wacht op het plein"}</span>
      </button>
    );
  };
  return (
    <Panel title="Academieplein" sub="Fictieve patiënten bij de tramhalte" onClose={onClose}>
      {failed && <div className="mb-4 rounded-[12px] bg-(--stad-fout-soft) px-4 py-3 text-[0.9375rem]"><p>De patiëntroutes konden niet worden geladen. Controleer je verbinding.</p><Btn className="mt-2 bg-white" onClick={() => location.reload()}>Opnieuw laden</Btn></div>}
      {routes.length > 4 && <RouteFilters routes={routes} filter={filter} onFilter={setFilter} canKeep={kept.length > 0} shown={list.length} />}
      {ready.length ? <div className="mt-4 space-y-2">{ready.map((x) => <Item key={x.routeId} x={x} />)}</div> : !failed && !later.length && Object.values(filter).some(Boolean) ? <p className="mt-4 text-[1rem]">Geen route past bij deze keuze. Haal een filter weg.</p> : !failed && !Object.values(filter).some(Boolean) && <p className="mt-4 text-[1rem]">Er wacht nog niemand. Na je eerste vervolggebouw komt er een patiënt naar het plein.</p>}
      {later.length > 0 && <><H3>Met meer gebouwen</H3><div className="space-y-2">{later.map((x) => <Item key={x.routeId} x={x} />)}</div></>}
    </Panel>
  );
}

const FILTERS = [["theme", "Klacht of thema"], ["level", "Moeilijkheid"], ["length", "Duur"], ["building", "Vak"]] as const;

/** Filters staan ingeklapt, zodat de lijst de hoofdzaak blijft. */
function RouteFilters({ routes, filter, onFilter, canKeep, shown }: { routes: RouteDefinition[]; filter: RouteFilter; onFilter: (f: RouteFilter) => void; canKeep: boolean; shown: number }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const choices = useMemo(() => filterChoices(routes, placeName), [routes]);
  const count = FILTERS.filter(([key]) => filter[key]).length;
  const any = Object.values(filter).some(Boolean);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Pick on={Boolean(filter.now)} onClick={() => onFilter({ ...filter, now: !filter.now })}>Nu te spelen</Pick>
        {(canKeep || filter.kept) && <Pick on={Boolean(filter.kept)} onClick={() => onFilter({ ...filter, kept: !filter.kept })}>Bewaard</Pick>}
        <Btn aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{count ? `Filters (${count})` : "Filters"}</Btn>
      </div>
      <div id={id} hidden={!open} className="mt-3">
        <div className="grid grid-cols-2 gap-x-2 gap-y-3">
          {FILTERS.map(([key, label]) => (
            <label key={key} className="min-w-0 text-[0.875rem] font-medium">{label}
              <select value={filter[key] ?? ""} onChange={(e) => onFilter({ ...filter, [key]: e.target.value || undefined })} className={cn("mt-1 block min-h-11 w-full rounded-[10px] border-2 bg-(--stad-paper) px-2 text-[1rem] font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--stad-action)", filter[key] ? "border-(--stad-action)" : "border-(--stad-kade)")}>
                <option value="">Alles</option>{choices[key].map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </label>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p role="status" className={cn("text-[0.9375rem] text-(--stad-ink-soft)", any && "py-2.5")}>{any && `${shown} van ${routes.length} routes`}</p>
        {any && <Btn look="stil" className="-mr-4" onClick={() => onFilter({})}>Wis keuzes</Btn>}
      </div>
    </div>
  );
}

const deep = <T,>(value: T, fn: (s: string) => string): T =>
  typeof value === "string" ? (fn(value) as T) : Array.isArray(value) ? (value.map((v) => deep(v, fn)) as T)
    : value && typeof value === "object" ? (Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deep(v, fn)])) as T) : value;

export function RouteScreen({ city, route: definition, extraMedia, reducedMotion: lessMotion, onLeave }: { city: ReadyCity; route: RouteDefinition; extraMedia: Media[]; reducedMotion: boolean; onLeave: () => void }) {
  const { save, content, act } = city;
  const run = save.routeRuns[definition.routeId];
  const route = routeFor(definition, run?.variantId);
  const lang = save.settings.language;
  // De stille modus laat ook in een route niets vanzelf bewegen.
  const reducedMotion = lessMotion || save.settings.quiet;
  const media = useMemo(() => new Map([...extraMedia.map((m) => [m.id, m] as const), ...content.media]), [extraMedia, content]);
  const nameOf = useMemo(() => regionNamer(content, lang), [content, lang]);
  const [judged, setJudged] = useState<{ nodeId: string; repair: boolean; response: TaskResponse; evaluation: Evaluation } | null>(null);
  const [replay, setReplay] = useState<string[] | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const moving = useRef(false);
  // Bij een oordeel zet de opdracht zelf de focus; bij een nieuwe halte beginnen we bij de scène.
  useEffect(() => { top.current?.scrollTo({ top: 0 }); if (!judged) focusStart(top.current); }, [run?.nodeId, run?.finishedAt, judged, replay]);
  if (!run || !isCurrentRun(route, run)) return null;
  const node = route.nodes[run.nodeId];
  const say = sayer(route, run, lang);
  const phase = nodePhase(run, node);

  const submit = async (response: TaskResponse, assisted: boolean, repair: boolean) => {
    if (node.kind !== "opdracht") return;
    const task = repair ? node.remediation.task : node.task;
    const spot = answerSpot(run);
    const next = await act((s) => answerNode(s, route, response, assisted, spot));
    if (next) setJudged({ nodeId: node.id, repair, response, evaluation: evaluate(deep(task, say), response, { assisted }) });
  };
  const go = async (choice?: string) => {
    if (moving.current) return;
    moving.current = true;
    if (await act((s, ctx) => advance(s, route, ctx.now, choice))) setJudged(null);
    // Kort wachten: de tweede tik van een dubbelklik mag de volgende halte niet overslaan.
    setTimeout(() => { moving.current = false; }, 350);
  };

  const reply = lastReply(route, run);
  const before = reply && <PatientSays name={route.patient.name}>{say(reply)}</PatientSays>;
  const body = () => {
    if (replay) return <Replay nodes={replay.map((id) => route.nodes[id])} media={media} say={say} reducedMotion={reducedMotion} nameOf={nameOf} onDone={() => setReplay(null)} />;
    if (run.finishedAt) return <Debrief route={route} save={save} say={say} nameOf={nameOf} onReplay={setReplay} onLeave={onLeave} />;
    if (node.kind === "gesprek") return <><Scene before={before} text={say(node.scene)} /><div className="mt-5 flex flex-col gap-2">{node.choices.map((c) => <Btn key={c.id} className="justify-start text-left" onClick={() => go(c.id)}>{say(c.label)}</Btn>)}</div></>;
    if (node.kind === "einde") return <><Scene before={before} text={say(node.scene)} /><Btn look="actie" className="mt-5" onClick={() => go()}>Naar de eindbespreking</Btn></>;

    const here = judged?.nodeId === node.id ? judged : null;
    const repairing = here ? here.repair : phase === "herstel";
    if (!here && (phase === "klaar" || phase === "demonstratie")) return <><Scene text={say(node.scene)} /><p className="mt-4 text-[1rem]">{say(node.task.explanation)}</p><Btn look="actie" className="mt-5" onClick={() => go()}>Verder</Btn></>;
    const task = deep(repairing ? node.remediation.task : node.task, say) as RouteTask;
    const tries = run.remediationAttempts[node.id] ?? 0;
    const key = `${node.id}:${repairing ? `herstel${here ? tries - (here.evaluation.verdict === "fout" ? 1 : 0) : tries}` : "eerste"}`;
    const right = here && here.evaluation.verdict !== "fout";
    const compared = repairing ? comparedMotions(node.task, run.firstChoices[node.objectiveId]?.response) : null;
    const answer = here && !here.repair ? (right ? node.replyRight : node.replyWrong) : null;
    return (
      <>
        <Scene before={!here && !repairing && before} text={say(repairing ? node.remediation.text : node.scene)} />
        {compared && <div className="mt-5"><MotionCompare pair={compared} reducedMotion={reducedMotion} /></div>}
        <div className="mt-5">
          <TaskRunner key={key} taskKey={key} task={task} media={media} reducedMotion={reducedMotion} regionName={nameOf} allowHint={run.guided && !repairing}
            initial={here || repairing || !run.partial ? null : { ...run.partial, assisted: run.partial.assisted ?? false }}
            onPartial={repairing ? undefined : (p) => void act((s) => saveRoutePartial(s, route, { response: p.response, lockedSteps: p.lockedSteps, assisted: p.assisted }), true)}
            onSubmit={(r, assisted) => void submit(r, assisted, repairing)} evaluation={here?.evaluation ?? null} submitted={here?.response ?? null} />
        </div>
        {here && (
          <div className="mt-4">
            {answer && <PatientSays name={route.patient.name}>{say(answer)}</PatientSays>}
            {phase === "herstel" ? <Btn look="actie" onClick={() => setJudged(null)}>{here.repair ? `Nog een keer (${tries} van ${MAX_REMEDIATION})` : "Bekijk de uitleg en herstel"}</Btn>
              : <>{phase === "demonstratie" && <p className="mb-3 text-[1rem]">We lopen het samen door: {say(node.remediation.task.explanation)} Je eerste score blijft staan.</p>}<Btn look="actie" autoFocus onClick={() => go()}>Verder</Btn></>}
          </div>
        )}
      </>
    );
  };

  const ranking = rankingOf(route, run);
  const stops = [...new Set(run.visited.map((id) => route.nodes[id].buildingId))];
  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-(--stad-paper)" role="region" aria-label={route.title}>
      <header className="flex items-center gap-3 border-b border-(--stad-paper-3) px-4 py-2 md:px-6">
        <div className="min-w-0 flex-1"><p className="text-[1rem] leading-snug font-semibold">{route.title}</p><p className="text-[0.875rem] leading-snug text-(--stad-ink-soft)">{run.finishedAt ? "Eindbespreking" : `${placeName(node.buildingId)}: ${node.title}`}</p></div>
        <Btn look="stil" className="-mr-4 shrink-0" onClick={onLeave}>{run.finishedAt ? "Naar de stad" : "Bewaren en stoppen"}</Btn>
      </header>
      <div ref={top} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-5 md:grid-cols-[minmax(0,1fr)_16.25rem] md:px-6">
          <div className="min-w-0">{body()}</div>
          <aside className="text-[0.9375rem] md:border-l md:border-(--stad-paper-3) md:pl-6">
            <p className="font-semibold">Dossier van {route.patient.name}</p>
            <p className="mt-1">{route.patient.age} jaar. {route.complaint}</p>
            <Facts title={`Verteld door ${route.patient.name}`} rows={[{ label: "Openingszin", value: route.patient.opening }, ...dossierOf(route, run, "verteld")]} />
            {ranking.length > 0 && <><p className="mt-4 font-semibold">Jouw vermoeden, op volgorde</p><ol className="mt-1 list-decimal space-y-1 pl-5">{ranking.map((x) => <li key={x}>{say(x)}</li>)}</ol></>}
            <Facts title="Vastgesteld" rows={dossierOf(route, run, "vastgesteld")} />
            <p className="mt-4 font-semibold">Bezochte haltes</p>
            <p className="mt-1">{stops.map(placeName).join(", ")}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

const PatientSays = ({ name, children }: { name: string; children: ReactNode }) => <p className="mb-4 rounded-[14px] rounded-tl-[4px] bg-(--stad-paper-2) px-4 py-3 text-[1.0625rem]"><span className="font-semibold">{name}:</span> {children}</p>;
const Facts = ({ title, rows }: { title: string; rows: { label: string; value: string }[] }) => rows.length > 0 && (
  <><p className="mt-4 font-semibold">{title}</p><dl className="mt-1 space-y-1.5">{rows.map((f) => <div key={f.label}><dt className="text-(--stad-ink-soft)">{f.label}</dt><dd>{f.value}</dd></div>)}</dl></>
);
const Scene = ({ text, before }: { text: string; before?: ReactNode }) => <div data-begin="" className="space-y-2 text-[1.0625rem] leading-relaxed">{before}{text.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</div>;

/** Het eerste antwoord per stap, met de aanwijzing die toen gemist werd. */
function FirstAnswer({ node, response, say, nameOf }: { node: Extract<RouteNode, { kind: "opdracht" }>; response: TaskResponse; say: (s: string) => string; nameOf: (id: string) => string | null }) {
  const task = deep(node.task, say);
  const { checks } = evaluate(task, response);
  return (
    <Fold summary="Je eerste antwoord">
      <ol className="space-y-3">{task.steps.map((s, i) => (
        <li key={s.id}>
          <p>{s.prompt}</p>
          <p><span className="font-semibold">Jij koos:</span> {describe(s, response[s.id], nameOf)}</p>
          {!checks[i].passed && <p className="text-(--stad-fout)"><span className="font-semibold">Gemiste aanwijzing:</span> {checks[i].feedback ?? task.explanation}</p>}
        </li>
      ))}</ol>
    </Fold>
  );
}

/** Een terugblik met een oordeel per stap ("Plaats: ...") krijgt per stap een eigen regel. */
const Summary = ({ text }: { text: string }) => <div className="mt-4 space-y-1.5 text-[1rem] leading-relaxed">{text.split(/(?<=\.) (?=\p{Lu}[^.:]{2,40}: )/u).map((line) => <p key={line}>{line}</p>)}</div>;

function Debrief({ route, save, say, nameOf, onReplay, onLeave }: { route: RouteDefinition; save: Save; say: (s: string) => string; nameOf: (id: string) => string | null; onReplay: (ids: string[]) => void; onLeave: () => void }) {
  const run = save.routeRuns[route.routeId];
  const { score, total, medal, missedCritical } = scoreRoute(route, run);
  const [other, setOther] = useState(false);
  const nodeFor = (objectiveId: string) => run.visited.map((id) => route.nodes[id]).find((n): n is Extract<RouteNode, { kind: "opdracht" }> => n.kind === "opdracht" && n.objectiveId === objectiveId);
  const weak = route.objectives.flatMap((o) => (run.firstChoices[o.id]?.independent ? [] : nodeFor(o.id) ?? []));
  const talks = talksOf(route, run);
  const ranking = rankingOf(route, run);
  const others = route.variants.filter((v) => v.variantId !== run.variantId);
  return (
    <div>
      <h2 data-begin="" className="font-[family-name:var(--font-fraunces)] text-[1.875rem] leading-tight font-semibold">{MEDAL[medal]}: {score}/{total} zelfstandig</h2>
      <p className="mt-2 text-[1rem]">{run.free ? `Dit was vrij oefenen. Je beste medaille blijft ${MEDAL[save.routes[route.routeId].medal].toLowerCase()}.` : medal === "goud" ? "De tramhalte krijgt een gouden detail." : medal === "zilver" ? "Je haltebord krijgt een extra stijl." : "Het haltebord van deze route staat nu bij de tram."}{missedCritical && !run.free ? " Een kritieke stap ging niet meteen goed; daarom is dit nog geen zilver." : ""}</p>
      <Summary text={say(route.endSummary[run.variantId])} />
      {(talks.length > 0 || ranking.length > 0) && <h3 className="mt-6 text-[1.1875rem] font-semibold">Jouw keuzes onderweg</h3>}
      {talks.length > 0 && <dl className="mt-2 space-y-2 text-[1rem]">{talks.map((t) => <div key={t.title}><dt className="text-[0.9375rem] text-(--stad-ink-soft)">{t.title}</dt><dd>{say(t.choice)}</dd></div>)}</dl>}
      {ranking.length > 0 && <div className="mt-2 text-[1rem]"><p className="text-[0.9375rem] text-(--stad-ink-soft)">Je eerste rangorde</p><ol className="list-decimal pl-5">{ranking.map((x) => <li key={x}>{say(x)}</li>)}</ol></div>}
      <h3 className="mt-6 text-[1.1875rem] font-semibold">Jouw beslissingen</h3>
      <ul className="mt-2 divide-y divide-(--stad-paper-3)">
        {route.objectives.map((o) => {
          const n = nodeFor(o.id);
          const ok = run.firstChoices[o.id]?.independent;
          return <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[1rem]"><span className="w-full min-w-0 sm:w-auto sm:min-w-1/2 sm:flex-1">{o.label}<span className="block text-[0.9375rem] text-(--stad-ink-soft)">{ok ? "Meteen zelfstandig goed" : run.assistedObjectives.includes(o.id) ? "Goed met een aanwijzing" : run.recoveredObjectives.includes(o.id) ? "Hersteld na uitleg" : "Samen doorgelopen"}</span></span>{!ok && n && <Btn onClick={() => onReplay([n.id])}>Oefen: {n.practiceLabel.charAt(0).toLowerCase() + n.practiceLabel.slice(1)}</Btn>}{n && run.firstChoices[o.id] && <div className="w-full"><FirstAnswer node={n} response={run.firstChoices[o.id].response} say={say} nameOf={nameOf} /></div>}</li>;
        })}
      </ul>
      <h3 className="mt-6 text-[1.1875rem] font-semibold">Ook verdedigbaar</h3>
      <p className="mt-1 text-[1rem] leading-relaxed">{say(route.alternative)}</p>
      {other && others.map((v) => <div key={v.variantId} className="mt-4 rounded-[12px] bg-(--stad-paper-2) px-4 py-3 text-[1rem]"><p className="font-semibold">Een andere afloop, vrij verkennen</p><Summary text={say(route.endSummary[v.variantId])} /></div>)}
      <div className="mt-6 flex flex-wrap gap-2">
        {weak.length > 0 && <Btn onClick={() => onReplay(weak.slice(0, 2).map((n) => n.id))}>{weak.length > 1 ? "Oefen mijn twee lastigste stappen" : "Oefen mijn lastigste stap"}</Btn>}
        {others.length > 0 && !other && <Btn onClick={() => setOther(true)}>Bekijk een andere afloop</Btn>}
        <Btn look="actie" onClick={onLeave}>Naar de stad</Btn>
      </div>
    </div>
  );
}

/** Lastige stappen vrij opnieuw spelen; verandert niets aan de medaille. */
function Replay({ nodes, media, say, reducedMotion, nameOf, onDone }: { nodes: RouteNode[]; media: ReadonlyMap<string, Media>; say: (s: string) => string; reducedMotion: boolean; nameOf: (id: string) => string | null; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [done, setDone] = useState<{ response: TaskResponse; evaluation: Evaluation } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { focusStart(box.current); }, [i]);
  const steps = nodes.flatMap((n) => (n.kind === "opdracht" ? [{ key: `${n.id}a`, label: n.practiceLabel, task: n.remediation.task }, { key: `${n.id}b`, label: n.practiceLabel, task: n.task }] : []));
  const s = steps[i];
  if (!s) return <div ref={box}><p data-begin="" className="text-[1.125rem] font-semibold">Klaar met oefenen</p><Btn look="actie" className="mt-4" onClick={onDone}>Terug naar de eindbespreking</Btn></div>;
  return (
    <div ref={box}>
      <p data-begin="" className="mb-3 text-[0.9375rem] text-(--stad-ink-soft)">{s.label}, vrij oefenen ({i + 1} van {steps.length})</p>
      <TaskRunner key={s.key} taskKey={s.key} task={deep(s.task, say)} media={media} reducedMotion={reducedMotion} regionName={nameOf} allowHint onSubmit={(response, assisted) => setDone({ response, evaluation: evaluate(deep(s.task, say), response, { assisted }) })} evaluation={done?.evaluation ?? null} submitted={done?.response ?? null} />
      {done && <Btn look="actie" className="mt-4" onClick={() => { setDone(null); setI(i + 1); }}>Volgende</Btn>}
    </div>
  );
}
