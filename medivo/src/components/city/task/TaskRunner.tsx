"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { isComplete } from "@/lib/city/evaluate";
import type { RouteTask } from "@/lib/city/routes";
import type { Evaluation, StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";
import type { TaskRunnerProps, TaskView } from "../contracts";
import { CurveControls, FigureView, type CurveUi, type Draft } from "./FigureView";
import { Broken, MediaViewer } from "./MediaViewer";
import { ModeFrame } from "./ModeFrame";
import { ClassifyStepView, type BinLook } from "./steps/Classify";
import { GraphStepView } from "./steps/Graph";
import { NumberStepView, TextStepView } from "./steps/Input";
import { ChoiceStepView, marksRows, MultiStepView, PredictStepView } from "./steps/Options";
import { OrderStepView } from "./steps/Order";
import type { ResponseOf } from "./steps/types";
import { motionsFor } from "./motions";
import { layoutFor, showsMain, stageShots } from "./stage";
import { TableView } from "./TableView";
import { cellValue, describe, fallbackFeedback, isFreeOrder, nl, solution, type RegionName, type Token } from "./text";
import { BTN_MAIN, BTN_QUIET, Mark, SOFT } from "./ui";

export interface TaskRunnerViewProps extends TaskRunnerProps {
  task: TaskView & Pick<RouteTask, "motions">;
  /** Naam van een structuur op het beeld; wordt alleen na de beoordeling gebruikt. */
  regionName?: RegionName;
}

/** Speelt één opdracht, stap voor stap. Een andere `taskKey` begint opnieuw. */
export function TaskRunner(props: TaskRunnerViewProps) {
  return <Runner key={props.taskKey} {...props} />;
}

const get = <K extends TaskStep["kind"]>(r: TaskResponse, s: { id: string; kind: K }) => {
  const v = r[s.id];
  return v?.kind === s.kind ? (v as ResponseOf<K>) : undefined;
};
const BIN_LOOK: Partial<Record<string, BinLook>> = { "17": "bord", "18": "overdracht" };
/** Deze soorten tikken of schuiven snel door; bewaar ze met een korte pauze. */
const CONTINUOUS = new Set<StepResponse["kind"]>(["text", "number", "curve"]);
/** Na het vastzetten blijft bij deze soorten het hele bord zichtbaar, bij de rest volstaat het antwoord. */
const KEEP_BOARD = new Set<TaskStep["kind"]>(["classify", "graph", "hotspot", "curve"]);

const ORDINAL = ["Eerste", "Tweede", "Derde", "Vierde"];

function Runner({ task, optionOrder, media, initial, onPartial, onSubmit, onSkip, onUnusable, allowHint, evaluation, submitted, submitLabel, reducedMotion, regionName }: TaskRunnerViewProps) {
  const uid = useId();
  const { steps } = task;
  const layout = layoutFor(task);
  const [state, setState] = useState(() => ({ response: initial?.response ?? {}, lockedSteps: initial?.lockedSteps ?? [], assisted: initial?.assisted ?? false }));
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [tokens, setTokens] = useState<Token[]>([]);
  const [sent, setSent] = useState(false);

  const reviewing = evaluation !== null;
  const response = reviewing ? (submitted ?? state.response) : state.response;
  const isLocked = (id: string) => reviewing || state.lockedSteps.includes(id);
  const active = reviewing ? undefined : steps.find((s) => !isLocked(s.id));
  const last = active && steps.filter((s) => !isLocked(s.id)).length === 1;
  const ready = active ? isComplete(active, response[active.id]) : false;

  // --- Bewaren -------------------------------------------------------------
  const report = useRef(onPartial);
  useEffect(() => { report.current = onPartial; });
  const waiting = useRef<{ timer: number; next: typeof state } | null>(null);
  const flush = useCallback(() => {
    if (!waiting.current) return;
    clearTimeout(waiting.current.timer);
    const { next } = waiting.current;
    waiting.current = null;
    report.current?.(next);
  }, []);
  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, [flush]);
  const commit = (next: typeof state, later = false) => {
    setState(next);
    if (waiting.current) clearTimeout(waiting.current.timer);
    waiting.current = { next, timer: window.setTimeout(flush, 350) };
    if (!later) flush();
  };

  const answer = (step: TaskStep) => (value: StepResponse) => {
    if (isLocked(step.id)) return;
    commit({ ...state, response: { ...state.response, [step.id]: value } }, CONTINUOUS.has(value.kind));
  };
  const submit = (next: typeof state) => {
    if (sent) return;
    setSent(true);
    onSubmit(next.response, next.assisted);
  };
  const lock = () => {
    if (!active || !ready || sent) return;
    const next = { ...state, lockedSteps: [...state.lockedSteps, active.id] };
    setTokens([]);
    if (!last) return commit(next);
    flush();
    setState(next);
    submit(next);
  };

  // --- Focus naar de volgende stap of het oordeel ---------------------------
  const activeId = active?.id;
  const headings = useRef(new Map<string, HTMLElement>());
  const shots = useRef(new Map<string, HTMLElement>());
  const verdict = useRef<HTMLHeadingElement>(null);
  const before = useRef({ activeId, reviewing });
  useEffect(() => {
    const was = before.current;
    before.current = { activeId, reviewing };
    const goal = reviewing && !was.reviewing ? verdict.current : activeId && was.activeId !== activeId ? headings.current.get(activeId) : null;
    if (!goal) return;
    goal.focus({ preventScroll: true });
    // In een smal paneel staat het beeld boven het werk: breng dan eerst het beeld in zicht waar het om gaat.
    const above = (el?: HTMLElement | null) => (el && el.getBoundingClientRect().bottom <= goal.getBoundingClientRect().top ? el : null);
    const failed = evaluation?.checks.find((c) => !c.passed)?.stepId;
    const picture = above(shots.current.get(reviewing ? (failed ?? steps[0].id) : activeId!));
    (picture ?? goal).scrollIntoView({ block: picture ? (reviewing ? "start" : "end") : "center", behavior: reducedMotion ? "auto" : "smooth" });
  }, [activeId, reviewing, reducedMotion, evaluation, steps]);

  // --- Meetpunten op de grafiek ----------------------------------------------
  const draftOf = (s: Extract<TaskStep, { kind: "curve" }>): Draft => {
    const r = get(response, s);
    return drafts[s.id] ?? (r ? [r.from, s.mode === "range" ? r.to : null] : [null, null]);
  };
  const setDraft = (s: Extract<TaskStep, { kind: "curve" }>) => (d: Draft) => {
    setDrafts((all) => ({ ...all, [s.id]: d }));
    const [from, to] = s.mode === "point" ? [d[0], d[0]] : d;
    if (from !== null && to !== null) answer(s)({ kind: "curve", from: Math.min(from, to), to: Math.max(from, to) });
  };
  // Een vrije rangorde krijgt geen oordeel: elke volgorde telt, dus "Goed" zou de gekozen volgorde bevestigen.
  const resultOf = (id: string) => {
    const check = evaluation?.checks.find((c) => c.stepId === id) ?? null;
    return check?.passed && isFreeOrder(steps.find((s) => s.id === id)!) ? null : check;
  };

  const viewer = (s: Extract<TaskStep, { kind: "hotspot" }>, open = true) => {
    const m = media.get(s.mediaId);
    if (!m) return <Broken key={s.id} onUnusable={reviewing ? undefined : onUnusable} />;
    // Een beeld van een latere stap staat er al bij, maar zonder markering en nog niet aan te tikken.
    return <MediaViewer key={s.id} media={m} size={!open ? "klein" : pair ? "gewoon" : "groot"} highlight={open ? s.highlight : undefined} chosen={get(response, s)?.regionId} accepted={reviewing ? s.accepted : null} regionName={regionName} onUnusable={reviewing ? undefined : onUnusable} reducedMotion={reducedMotion}
      onChoose={isLocked(s.id) || !open ? undefined : (regionId) => answer(s)({ kind: "hotspot", regionId })} />;
  };

  const body = (s: TaskStep, labelledBy: string) => KEEP_BOARD.has(s.kind) || s.kind === "order" ? content(s, labelledBy) : <div className="max-w-3xl">{content(s, labelledBy)}</div>;
  const content = (s: TaskStep, labelledBy: string) => {
    const common = { order: optionOrder?.[s.id], disabled: isLocked(s.id), result: resultOf(s.id), labelledBy, onChange: answer(s) };
    switch (s.kind) {
      case "choice": return <ChoiceStepView {...common} step={s} value={get(response, s)} motions={motionsFor(task.motions, s.options)} reducedMotion={reducedMotion} />;
      case "multi": return <MultiStepView {...common} step={s} value={get(response, s)} table={task.table} />;
      case "predict": return <PredictStepView {...common} step={s} value={get(response, s)} />;
      case "text": return <TextStepView {...common} step={s} value={get(response, s)} />;
      case "number": return <NumberStepView {...common} step={s} value={get(response, s)} tokens={tokens} onTokens={setTokens} withSheet={hasSheet} />;
      case "order": return <OrderStepView {...common} step={s} value={get(response, s)} rail={layout === "tijdlijn"} />;
      case "classify": return <ClassifyStepView {...common} step={s} value={get(response, s)} look={BIN_LOOK[task.modeId ?? ""] ?? "vakken"} />;
      case "graph": return <GraphStepView {...common} step={s} value={get(response, s)} />;
      case "hotspot": return layout === "beeld" ? <p className={SOFT}>{reviewing ? "De juiste plek staat in het beeld." : isLocked(s.id) ? "Je markering staat vast in het beeld." : `Tik het vlak aan in het ${pair ? `${ORDINAL[nth(s)]?.toLowerCase()} ` : ""}beeld en bevestig daarna.`}</p> : viewer(s);
      case "curve": {
        const axis = task.figures?.find((f) => f.id === s.figureId)?.x;
        return axis ? <CurveControls step={s} axis={axis} draft={draftOf(s)} onDraft={isLocked(s.id) ? undefined : setDraft(s)} result={resultOf(s.id)} /> : null;
      }
    }
  };

  // --- Bronmateriaal en beelden ------------------------------------------------
  const hasSheet = task.modeId === "07" || Boolean(task.table?.rows.some((r) => r.cells.slice(1).some((c) => cellValue(c) !== null)));
  // Bij rekenen gaat de tabel terug naar het bronvak, zodat de waarden daar aan te tikken zijn.
  const marksTable = (s: TaskStep) => s.kind === "multi" && marksRows(s, task.table) && active?.kind !== "number";
  const tableInStep = steps.some((s) => marksTable(s) && (s.id === activeId || isLocked(s.id)));
  const quote = layout === "gesprek" ? task.context?.match(/[“"]([^”"]+)[”"]/) : null;
  const context = task.context && nl(quote ? task.context.replace(quote[0], "").trim() : task.context);
  const table = task.table && !tableInStep && <TableView table={task.table} onCell={active?.kind === "number" ? (value, label) => setTokens((t) => [...t, { value, label }]) : undefined} />;
  const source = (context || table || quote) ? (
    <div className="grid gap-4">
      {context && <p className="max-w-[65ch] whitespace-pre-line leading-relaxed">{context}</p>}
      {quote && <Bubble who="Gesprekspartner">{nl(quote[1])}</Bubble>}
      {table}
    </div>
  ) : null;
  const opened = steps.filter((s) => isLocked(s.id) || s.id === activeId);
  const main = task.mediaId ? media.get(task.mediaId) : undefined;
  const showMain = showsMain(task);
  const spots = stageShots(task, (id) => isLocked(id) || id === activeId);
  const pair = spots.length + (showMain ? 1 : 0) > 1;
  const nth = (s: TaskStep) => (showMain ? 1 : 0) + spots.findIndex((x) => x.step.id === s.id);
  const titled = (n: number, el: React.ReactNode, step?: Extract<TaskStep, { kind: "hotspot" }>) => (
    <div key={step?.id ?? "main"} ref={(el) => { if (el) shots.current.set(step?.id ?? "main", el); else shots.current.delete(step?.id ?? "main"); }} className="grid min-w-0 content-start gap-2 scroll-mb-32 scroll-mt-2">
      {pair && <p className="font-medium">{ORDINAL[n]} beeld{step?.id === activeId && step && <span aria-hidden className="font-normal @3xl:hidden">. {nl(step.prompt)}</span>}</p>}
      {el}
    </div>
  );
  const pin = !reviewing && task.figures?.length === 1 && (layout === "kamer" || layout === "beeld");
  const figures = task.figures?.map((f) => (
    <FigureView key={f.id} figure={f} open={isLocked} reducedMotion={reducedMotion} pin={pin}
      curves={opened.filter((s) => s.kind === "curve").filter((s) => s.figureId === f.id).map((s): CurveUi => ({ step: s, draft: draftOf(s), onDraft: isLocked(s.id) ? undefined : setDraft(s), result: resultOf(s.id) }))} />
  ));
  const stage = showMain || figures?.length || spots.length ? (
    <>
      {showMain && titled(0, main ? <MediaViewer media={main} size={pair ? "klein" : "gewoon"} highlight={task.highlight} accepted={null} onUnusable={reviewing ? undefined : onUnusable} reducedMotion={reducedMotion} /> : <Broken onUnusable={reviewing ? undefined : onUnusable} />)}
      {figures}
      {spots.map(({ step, open }) => titled(nth(step), viewer(step, open), step))}
    </>
  ) : null;
  const credits = layout === "beeld" ? [...new Set([showMain && main?.attribution, ...spots.map(({ step }) => media.get(step.mediaId)?.attribution)].filter(Boolean))].join(" ") : "";

  // --- Stappen -------------------------------------------------------------------
  const rail = layout === "tijdlijn" && steps.length > 1;
  const work = (
    <>
      <ol className={cn("grid gap-6 [&_button]:scroll-mb-24 [&_input]:scroll-mb-24", pin && "@max-3xl:[&_button]:scroll-mt-64 @max-3xl:[&_input]:scroll-mt-64", rail && "relative before:absolute before:bottom-2 before:left-[13px] before:top-3 before:w-0.5 before:bg-[var(--stad-kade)]")}>
        {steps.map((s, n) => {
          const id = `${uid}s${n}`;
          const now = s.id === activeId;
          if (!now && !isLocked(s.id)) return layout === "plan" ? <li key={s.id} className={cn("rounded-[10px] border border-dashed border-[var(--stad-kade)] px-4 py-3 text-sm", SOFT)}>Vak {n + 1}, nog leeg</li> : null;
          const result = resultOf(s.id);
          const picked = s.kind === "choice" ? s.options.find((o) => o.id === get(response, s)?.optionId) : undefined;
          const talk = layout === "gesprek" && s.kind === "choice" && !now && !reviewing;
          return (
            <li key={s.id} className={cn("relative min-w-0", rail && "pl-11", layout === "plan" && "rounded-[10px] border-2 border-[var(--stad-kade)] p-4", n > 0 && !rail && layout !== "plan" && layout !== "gesprek" && "border-t border-[var(--stad-paper-3)] pt-5")}
              onKeyDown={(e) => { if (now && e.key === "Enter" && !e.defaultPrevented && (e.target as HTMLInputElement).type === "text") lock(); }}>
              {rail && <span aria-hidden className={cn("absolute left-0 top-0 flex size-7 items-center justify-center rounded-full border-2 text-sm font-semibold", now ? "border-[var(--stad-action)] bg-[var(--stad-action)] text-[var(--stad-action-ink)]" : "border-[var(--stad-kade)] bg-[var(--stad-paper)]")}>{n + 1}</span>}
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
                <h4 id={id} tabIndex={-1} ref={(el) => { if (el) headings.current.set(s.id, el); }} className="max-w-[60ch] font-semibold outline-none">
                  {steps.length > 1 && !rail && <span className={cn("mr-2 text-sm font-normal", SOFT)}>{layout === "plan" ? `Vak ${n + 1}` : `Stap ${n + 1} van ${steps.length}`}</span>}
                  {nl(s.prompt) || "Geef je antwoord"}
                </h4>
                {result ? <Mark good={result.passed}>{result.passed ? "Goed" : "Niet goed"}</Mark> : !now && <span className={cn("text-sm", SOFT)}>Vastgelegd</span>}
              </div>
              {talk ? <Bubble who="Jij" own>{picked && nl(picked.label)}</Bubble>
                : now || reviewing || KEEP_BOARD.has(s.kind) || marksTable(s) ? body(s, id)
                : <p className="rounded-[10px] bg-[var(--stad-action-soft)] px-4 py-3">{describe(s, response[s.id])}</p>}
              {!now && !reviewing && picked?.detail && (layout === "gesprek" ? <Bubble who="Gesprekspartner">{nl(picked.detail)}</Bubble> : <p className={cn("mt-2", SOFT)}>{nl(picked.detail)}</p>)}
              {!now && s.reveal && (layout === "gesprek" ? <Bubble who="Gesprekspartner">{nl(s.reveal)}</Bubble>
                : <div className="mt-3 rounded-[10px] bg-[var(--stad-ivoor)] px-4 py-3"><p className="text-sm font-semibold">Nieuwe informatie</p><p className="max-w-[65ch] whitespace-pre-line">{nl(s.reveal)}</p></div>)}
            </li>
          );
        })}
      </ol>
      {reviewing ? <Feedback ref={verdict} task={task} response={response} evaluation={evaluation} regionName={regionName} onPicture={layout === "beeld" && (showMain || spots.length) ? () => [...shots.current.values()][0]?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" }) : undefined} />
        : (<>
          <div className="sticky bottom-0 z-20 -mx-1 mt-5 grid gap-3 border-t border-[var(--stad-paper-3)] bg-[var(--stad-paper)] px-1 py-3">
            {state.assisted && task.hint && <p className="rounded-[10px] bg-[var(--stad-ivoor)] px-4 py-3"><span className="font-semibold">Hint. </span>{nl(task.hint)}</p>}
            <div className="flex flex-wrap items-center gap-2 @max-xl:[&>button]:px-3">
              {active ? <button type="button" className={BTN_MAIN} disabled={!ready || sent} onClick={lock}>{last ? (submitLabel ?? "Controleer antwoord") : "Leg vast en ga door"}</button>
                : <button type="button" className={BTN_MAIN} disabled={sent} onClick={() => submit(state)}>{submitLabel ?? "Controleer antwoord"}</button>}
              {allowHint && task.hint && !state.assisted && <button type="button" className={BTN_QUIET} onClick={() => commit({ ...state, assisted: true })}><span>Hint<span className="@max-xl:sr-only">, telt als hulp</span></span></button>}
              {onSkip && <button type="button" className={BTN_QUIET} disabled={sent} onClick={() => { flush(); onSkip(); }}>Sla over</button>}
            </div>
          </div>
          {active && !last && <p className={cn("text-sm", SOFT)}>Na het vastleggen kun je deze stap niet meer wijzigen.</p>}
          {allowHint && task.hint && !state.assisted && <p className={cn("text-sm @xl:hidden", SOFT)}>Een hint telt als hulp.</p>}
        </>)}
    </>
  );

  return (
    <>
      <ModeFrame modeId={task.modeId} stem={nl(task.stem)} source={source} stage={stage} work={work} pair={pair} credit={credits} />
      {task.limitation && <p className={cn("mt-4 text-sm", SOFT)}>{nl(task.limitation)}</p>}
    </>
  );
}

function Bubble({ who, own, children }: { who: string; own?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("mt-3 w-fit max-w-[88%] rounded-[10px] px-4 py-3", own ? "ml-auto bg-[var(--stad-action-soft)]" : "border border-[var(--stad-kade)] bg-[var(--stad-paper)]")}>
      <p className={cn("text-sm font-medium", SOFT)}>{who}</p>
      <p className="whitespace-pre-line">{children}</p>
    </div>
  );
}

const TITLES: Record<Evaluation["verdict"], string> = {
  zelfstandig: "Goed, zelfstandig beantwoord",
  "met-hulp": "Goed, met hulp",
  fout: "Nog niet goed",
  onbeoordeelbaar: "Deze opdracht telt niet mee",
};

/** Eerste fout eerst, dan de overige stappen, dan de uitleg. */
function Feedback({ ref, task, response, evaluation, regionName, onPicture }: { ref: React.Ref<HTMLHeadingElement>; task: TaskView; response: TaskResponse; evaluation: Evaluation; regionName?: RegionName; /** In een smal paneel staat het beeld boven het oordeel. */ onPicture?: () => void }) {
  const good = evaluation.verdict === "zelfstandig" || evaluation.verdict === "met-hulp";
  const failed = evaluation.checks.filter((c) => !c.passed);
  const rankings = task.modeId === "12" ? task.steps.filter((s) => s.kind === "order") : [];
  // Staat de uitleg al helemaal in de feedback, dan volgt hij niet nog een keer.
  const told = failed.some((c) => c.feedback?.includes(task.explanation));
  const answers = (step: TaskStep): StepResponse[] => step.kind === "choice" ? step.accepted.map((optionId) => ({ kind: "choice", optionId }))
    : step.kind === "hotspot" ? step.accepted.map((regionId) => ({ kind: "hotspot", regionId })) : [solution(step, response[step.id])];
  const explain = (stepId: string) => {
    const step = task.steps.find((s) => s.id === stepId)!;
    const r = response[stepId];
    const given = isComplete(step, r);
    // Borden en voorspellingen laten hun fouten al per kaart of regel zien.
    const onBoard = step.kind === "order" || step.kind === "classify" || step.kind === "graph" || step.kind === "predict";
    const check = failed.find((c) => c.stepId === stepId)!;
    const unitOf = step.kind === "curve" ? ` ${task.figures?.find((f) => f.id === step.figureId)?.x.unit ?? ""}` : "";
    return (
      <>
        <p>{nl(check.feedback ?? fallbackFeedback(step, r))}</p>
        {!onBoard && (
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            {given && <><dt className={SOFT}>Jouw antwoord</dt><dd>{describe(step, r, regionName)}{unitOf}</dd></>}
            <dt className={SOFT}>Goed antwoord</dt><dd className="font-medium">{[...new Set(answers(step).map((x) => describe(step, x, regionName)))].map((x, i) => <span key={x} className="block">{i > 0 && <span className={cn("font-normal", SOFT)}>of: </span>}{x}{unitOf}</span>)}</dd>
          </dl>
        )}
        {check.critical && <p className="mt-2 text-sm font-medium">Dit was een kritieke stap.</p>}
      </>
    );
  };
  return (
    <section className={cn("mt-6 grid gap-4 rounded-[10px] border-2 p-4", good ? "border-[var(--stad-goed)]" : evaluation.verdict === "fout" ? "border-[var(--stad-fout)]" : "border-[var(--stad-kade)]")}>
      <h3 ref={ref} tabIndex={-1} className={cn("text-lg font-semibold outline-none", good ? "text-[var(--stad-goed)]" : evaluation.verdict === "fout" && "text-[var(--stad-fout)]")}>{TITLES[evaluation.verdict]}</h3>
      {failed.map((c, i) => (
        <div key={c.stepId}>
          {task.steps.length > 1 && <p className="font-semibold">{i === 0 ? "Eerste fout" : "Ook niet goed"}, stap {task.steps.findIndex((s) => s.id === c.stepId) + 1}: {nl(task.steps.find((s) => s.id === c.stepId)?.prompt ?? "")}</p>}
          {explain(c.stepId)}
        </div>
      ))}
      {rankings.length > 1 && (
        <div className="grid gap-3 @md:grid-cols-2">
          {[rankings[0], rankings[rankings.length - 1]].map((s, i) => (
            <div key={s.id}><p className="font-semibold">{i ? "Laatste rangorde" : "Eerste rangorde"}</p><ol className="list-decimal pl-6">{(get(response, s)?.order ?? []).map((id) => <li key={id}>{nl(s.items.find((x) => x.id === id)?.label ?? "")}</li>)}</ol></div>
          ))}
        </div>
      )}
      {!told && <div><p className="font-semibold">Uitleg</p><p className="max-w-[65ch] whitespace-pre-line leading-relaxed">{nl(task.explanation)}</p></div>}
      {onPicture && <button type="button" className={cn(BTN_QUIET, "justify-self-start @3xl:hidden")} onClick={onPicture}>Terug naar het beeld</button>}
    </section>
  );
}
