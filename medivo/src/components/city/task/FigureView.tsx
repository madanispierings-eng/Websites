"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { CheckResult, CurveStep, Figure } from "@/lib/city/types";
import { fmt, nl } from "./text";
import { BTN_QUIET, SOFT, useSize } from "./ui";

/** Voorlopige meetpunten; pas als alle nodige punten staan, is het een antwoord. */
export type Draft = [number | null, number | null];
export interface CurveUi { step: CurveStep; draft: Draft; onDraft?: (d: Draft) => void; result: CheckResult | null }

const COLORS = ["var(--stad-action)", "var(--stad-baksteen)", "var(--stad-water-deep)", "var(--stad-coin-ink)"];
const PAD = { left: 58, right: 16, top: 14, bottom: 48 };

/** Stapgrootte van het meetpunt: fijn genoeg voor de tolerantie, en een rond getal. */
export function resolution(step: Pick<CurveStep, "tolerance">, axis: Figure["x"]) {
  const span = axis.max - axis.min;
  const raw = step.tolerance > 0 ? Math.min(step.tolerance / 2, span / 100) : span / 200;
  const base = 10 ** Math.floor(Math.log10(raw));
  return base * (raw / base >= 5 ? 5 : raw / base >= 2 ? 2 : 1);
}
const snap = (x: number, step: CurveStep, axis: Figure["x"]) => {
  const r = resolution(step, axis);
  return Math.min(axis.max, Math.max(axis.min, Number((axis.min + Math.round((x - axis.min) / r) * r).toFixed(8))));
};
const valueAt = (points: [number, number][], x: number) => {
  const i = points.findIndex((p) => p[0] >= x);
  if (i < 0 || (i === 0 && points[0][0] > x)) return null;
  const [a, b] = [points[Math.max(0, i - 1)], points[i]];
  return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const unit = (a: Figure["x"]) => (a.unit ? ` (${a.unit})` : "");

/**
 * Grafiek met fysieke eenheden. Series met `after` staan pas in de pagina als die stap vastligt;
 * afspelen en terugspoelen is alleen beeld en verandert nooit een antwoord.
 */
export function FigureView({ figure, open, curves, reducedMotion, pin }: { figure: Figure; open: (stepId: string) => boolean; curves: CurveUi[]; reducedMotion: boolean; /** Blijft in een smal paneel boven de bediening staan. */ pin?: boolean }) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const [box, size] = useSize<HTMLDivElement>();
  const frame = useRef<HTMLElement>(null);
  // Alleen het assenvlak blijft staan; titel, legenda en afspeelknoppen schuiven weg.
  useLayoutEffect(() => {
    if (frame.current && box.current) frame.current.style.top = `${frame.current.getBoundingClientRect().top - box.current.getBoundingClientRect().top}px`;
  });
  const hidden = figure.series.filter((s) => s.after && !open(s.after));
  const visible = figure.series.filter((s) => !s.after || open(s.after));
  const played = visible.some((s) => s.after);
  const revealed = visible.filter((s) => s.after).length;
  const { x, y } = figure;
  const [head, setHead] = useState(x.max);
  const [running, setRunning] = useState(false);
  const seen = useRef(revealed);
  const hold = useRef<0 | 1 | null>(null);

  // Direct na het vastleggen speelt het scenario één keer af.
  useEffect(() => {
    if (revealed > seen.current && !reducedMotion) { setHead(x.min); setRunning(true); }
    seen.current = revealed;
  }, [revealed, reducedMotion, x.min]);
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const part = ((now - last) / 2600) * (x.max - x.min);
      last = now;
      setHead((h) => Math.min(x.max, h + part));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, x.max, x.min]);
  useEffect(() => { if (head >= x.max) setRunning(false); }, [head, x.max]);

  const W = size.w || 320;
  const H = Math.round(Math.min(360, Math.max(240, W * 0.58)));
  const [iw, ih] = [W - PAD.left - PAD.right, H - PAD.top - PAD.bottom];
  const px = (v: number) => PAD.left + ((v - x.min) / (x.max - x.min)) * iw;
  const py = (v: number) => PAD.top + ih - ((v - y.min) / (y.max - y.min)) * ih;
  const line = (pts: [number, number][]) => `M${pts.map((p) => `${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join("L")}`;

  const live = curves.find((c) => c.onDraft);
  const read = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return snap(x.min + ((e.clientX - r.left - PAD.left) / iw) * (x.max - x.min), live!.step, x);
  };
  const place = (v: number, start: boolean) => {
    const [a, b] = live!.draft;
    if (live!.step.mode === "point") return live!.onDraft!([v, null]);
    if (start) hold.current = a === null ? 0 : b === null ? 1 : Math.abs(v - a) <= Math.abs(v - b) ? 0 : 1;
    else if (hold.current === 0 && b === null && v !== a) hold.current = 1;
    live!.onDraft!(hold.current === 0 ? [v, b] : [a, v]);
  };

  if (!visible.length) return (
    <figure className="grid min-w-0 gap-2">
      <figcaption className="font-medium">{nl(figure.title)}</figcaption>
      <div className="grid min-h-28 place-content-center gap-1 rounded-[10px] border-2 border-dashed border-[var(--stad-kade)] bg-[var(--stad-paper-2)] p-5 text-center @3xl:min-h-72">
        <p className="font-medium">Uitkomst afgedekt</p>
        <p className={cn("text-sm", SOFT)}>De grafiek verschijnt zodra je antwoord vastligt.</p>
      </div>
    </figure>
  );
  return (
    <figure ref={frame} className={cn("grid min-w-0 gap-2", pin && "@max-3xl:sticky @max-3xl:z-10")}>
      <figcaption className="font-medium">{nl(figure.title)}</figcaption>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {visible.map((s) => (
            <li key={s.id} className="flex items-center gap-2"><svg width="28" height="8" aria-hidden><line x1="0" x2="28" y1="4" y2="4" stroke={COLORS[figure.series.indexOf(s) % 4]} strokeWidth="3" strokeDasharray={s.dashed ? "7 5" : undefined} /></svg>{nl(s.label)}</li>
          ))}
        </ul>
      {played && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={BTN_QUIET} onClick={() => { if (running) return setRunning(false); if (head >= x.max) setHead(x.min); setRunning(true); }}>{running ? "Pauzeer" : "Speel af"}</button>
          <button type="button" className={BTN_QUIET} onClick={() => { setRunning(false); setHead(x.min); }}>Terugspoelen</button>
          <label className="flex min-w-48 flex-1 items-center gap-3 text-sm">
            <span className="whitespace-nowrap tabular-nums">{fmt(Number(head.toFixed(1)))} {x.unit}</span>
            <input type="range" className="h-11 min-w-0 flex-1 accent-[var(--stad-action)]" aria-label={`Afspelen tot ${nl(x.label)}`} min={x.min} max={x.max} step={(x.max - x.min) / 100} value={head} onChange={(e) => { setRunning(false); setHead(Number(e.target.value)); }} />
          </label>
        </div>
      )}
      <div ref={box} className="relative w-full min-w-0 overflow-hidden rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper)]">
        <svg width={W} height={H} role="img" aria-label={`${nl(figure.title)}. Horizontaal ${nl(x.label)}${unit(x)} van ${fmt(x.min)} tot ${fmt(x.max)}, verticaal ${nl(y.label)}${unit(y)} van ${fmt(y.min)} tot ${fmt(y.max)}.`}
          className={cn("block select-none text-sm", live && "cursor-crosshair")} style={{ touchAction: "pan-y" }}
          onPointerDown={live && ((e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); place(read(e), true); })}
          onPointerMove={live && ((e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) place(read(e), false); })}>
          <defs>
            <clipPath id={`c${uid}`}><rect x={PAD.left} y={PAD.top} width={iw} height={ih} /></clipPath>
            <clipPath id={`h${uid}`}><rect x={PAD.left} y={PAD.top} width={Math.max(0, px(head) - PAD.left)} height={ih} /></clipPath>
            <pattern id={`r${uid}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="var(--stad-goed-soft)" /><rect width="3" height="8" fill="var(--stad-goed)" fillOpacity="0.5" /></pattern>
          </defs>
          {curves.filter((c) => c.result).map(({ step }) => {
            const [a, b] = step.mode === "range" ? step.target : [step.target[0] - step.tolerance, step.target[0] + step.tolerance];
            return <rect key={step.id} x={px(Math.max(a, x.min))} y={PAD.top} width={Math.max(3, px(Math.min(b, x.max)) - px(Math.max(a, x.min)))} height={ih} fill={`url(#r${uid})`} fillOpacity="0.8" />;
          })}
          {y.ticks.map((t) => <g key={t}><line x1={PAD.left} x2={W - PAD.right} y1={py(t)} y2={py(t)} stroke="var(--stad-paper-3)" /><text x={PAD.left - 8} y={py(t) + 5} textAnchor="end" fill="var(--stad-ink-soft)">{fmt(t)}</text></g>)}
          {x.ticks.map((t) => <g key={t}><line x1={px(t)} x2={px(t)} y1={PAD.top + ih} y2={PAD.top + ih + 5} stroke="var(--stad-ink-soft)" /><text x={px(t)} y={PAD.top + ih + 20} textAnchor="middle" fill="var(--stad-ink-soft)">{fmt(t)}</text></g>)}
          <path d={`M${PAD.left} ${PAD.top}V${PAD.top + ih}H${W - PAD.right}`} fill="none" stroke="var(--stad-ink-soft)" />
          <text x={PAD.left + iw / 2} y={H - 8} textAnchor="middle" fill="var(--stad-ink)">{nl(x.label)}{unit(x)}</text>
          <text transform={`translate(15 ${PAD.top + ih / 2}) rotate(-90)`} textAnchor="middle" fill="var(--stad-ink)">{nl(y.label)}{unit(y)}</text>
          {visible.map((s) => <path key={s.id} d={line(s.points)} fill="none" stroke={COLORS[figure.series.indexOf(s) % 4]} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={s.dashed ? "8 6" : undefined} clipPath={`url(#${s.after ? "h" : "c"}${uid})`} />)}
          {curves.map((c) => {
            const pts = c.draft.filter((v): v is number => v !== null);
            const color = c.result ? (c.result.passed ? "var(--stad-goed)" : "var(--stad-fout)") : "var(--stad-ink)";
            return (
              <g key={c.step.id}>
                {pts.length === 2 && <rect x={px(Math.min(...pts))} y={PAD.top} width={Math.abs(px(pts[1]) - px(pts[0]))} height={ih} fill={color} fillOpacity="0.1" />}
                {pts.map((v, i) => {
                  const on = valueAt((visible.find((s) => !s.dashed) ?? visible[0]).points, v);
                  return <g key={i}><line x1={px(v)} x2={px(v)} y1={PAD.top} y2={PAD.top + ih} stroke={color} strokeWidth="2" strokeDasharray={c.result && !c.result.passed ? "6 4" : undefined} /><circle cx={px(v)} cy={PAD.top + 8} r="8" fill={color} />{on !== null && <circle cx={px(v)} cy={py(on)} r="4.5" fill="var(--stad-paper)" stroke={color} strokeWidth="2" />}</g>;
                })}
              </g>
            );
          })}
        </svg>
      </div>
      {hidden.length > 0 && <p className={cn("text-sm", SOFT)}>Een deel van deze grafiek is nog afgedekt. Het verschijnt zodra je antwoord vastligt.</p>}
    </figure>
  );
}

/** Schuiven en knoppen bij de meetpunten: zelfde punten als in de grafiek, maar met toetsenbord en fijne stapjes. */
export function CurveControls({ step, axis, draft, onDraft, result }: { step: CurveStep; axis: Figure["x"]; draft: Draft; onDraft?: (d: Draft) => void; result: CheckResult | null }) {
  const r = resolution(step, axis);
  const withUnit = (text: string) => (axis.unit ? `${text} ${axis.unit}` : text);
  const set = (i: 0 | 1, v: number) => onDraft?.(i === 0 ? [snap(v, step, axis), draft[1]] : [draft[0], snap(v, step, axis)]);
  return (
    <div className="grid gap-3">
      {onDraft && <p className={cn("text-sm", SOFT)}>{step.mode === "point" ? "Tik of sleep in de grafiek om het meetpunt te plaatsen." : "Sleep in de grafiek van begin tot eind, of tik beide punten aan."} Verfijnen kan met de schuif, de pijltjestoetsen of de knoppen. Stapgrootte {withUnit(fmt(r))}.</p>}
      {(step.mode === "point" ? ["Meetpunt"] : ["Begin", "Eind"]).map((title, n) => {
        const i = n as 0 | 1;
        const v = draft[i];
        return (
          <div key={title} className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center gap-2">
            <p className="col-span-3 flex justify-between"><span className="font-medium">{title}</span><span className="tabular-nums">{v === null ? "Nog niet geplaatst" : withUnit(fmt(v))}</span></p>
            {onDraft && <>
              <button type="button" className={cn(BTN_QUIET, "px-0 text-xl")} aria-label={`${title} eerder`} onClick={() => set(i, (v ?? axis.min) - r)}>−</button>
              <input type="range" className="h-11 w-full accent-[var(--stad-action)]" aria-label={`${title}, ${nl(axis.label)}`} aria-valuetext={v === null ? "Nog niet geplaatst" : withUnit(fmt(v))} min={axis.min} max={axis.max} step={r} value={v ?? axis.min} onChange={(e) => set(i, Number(e.target.value))} />
              <button type="button" className={cn(BTN_QUIET, "px-0 text-xl")} aria-label={`${title} later`} onClick={() => set(i, (v ?? axis.min) + r)}>+</button>
            </>}
          </div>
        );
      })}
      {result && <p className="text-[var(--stad-goed)]">Referentie (gearceerd): {withUnit(step.mode === "point" ? fmt(step.target[0]) : `${fmt(step.target[0])} tot ${fmt(step.target[1])}`)} (± {fmt(step.tolerance)}).</p>}
    </div>
  );
}
