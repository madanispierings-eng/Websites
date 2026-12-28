"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { regionNear } from "@/lib/city/media";
import type { Media, MediaRegion } from "@/lib/city/types";
import { nl, type RegionName } from "./text";
import { BTN_QUIET, SOFT, useSize } from "./ui";

interface Props {
  media: Media;
  /** Vooraf gemarkeerde vlakken. */
  highlight?: string[];
  chosen?: string | null;
  /** Zonder `onChoose` is het beeld alleen te bekijken. */
  onChoose?: (regionId: string) => void;
  /** Pas gevuld na de beoordeling. */
  accepted?: string[] | null;
  regionName?: RegionName;
  onUnusable?: () => void;
  reducedMotion: boolean;
  /** Onder elkaar in een smal paneel: laag genoeg om de vraag erbij te zien. "klein" is een beeld dat alleen ter vergelijking dient. */
  size?: "groot" | "gewoon" | "klein";
}

const HEIGHT = {
  groot: "min-h-[220px] max-h-[min(46svh,420px)]",
  gewoon: "min-h-[200px] max-h-[min(32svh,320px)]",
  klein: "min-h-[150px] max-h-[min(24svh,240px)]",
};

const MAX_ZOOM = 12;
const LENS = 176;

const bounds = (list: MediaRegion[]) => {
  const pts = list.flatMap((r) => r.polygons.flat());
  const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

/** Vaste leesvolgorde op plek (rijen van boven naar beneden), zodat de volgorde geen namen verraadt. */
const byPlace = (m: Media) => m.regions.map((r) => ({ r, b: bounds([r]) }))
  .map(({ r, b }) => ({ r, row: Math.floor(((b.y0 + b.y1) / 2) * 14), x: (b.x0 + b.x1) / 2 }))
  .sort((a, b) => a.row - b.row || a.x - b.x).map(({ r }) => r);

const shape = (r: MediaRegion, m: Media) => r.polygons.map((p) => `M${p.map(([x, y]) => `${(x * m.width).toFixed(1)} ${(y * m.height).toFixed(1)}`).join("L")}Z`).join("");

type Tone = "markering" | "gekozen" | "zweef" | "goed" | "fout";
const LOOK: Record<Tone, { stroke: string; width: number; dash?: string; fill?: string }> = {
  markering: { stroke: "var(--stad-ink)", width: 3, fill: "var(--stad-coin)" },
  gekozen: { stroke: "var(--stad-action)", width: 4, fill: "var(--stad-action)" },
  zweef: { stroke: "var(--stad-ink)", width: 2, dash: "5 4" },
  goed: { stroke: "var(--stad-goed)", width: 4 },
  fout: { stroke: "var(--stad-fout)", width: 4, dash: "9 6" },
};

export function MediaViewer({ media, highlight, chosen, onChoose, accepted, regionName, onUnusable, reducedMotion, size: height = "gewoon" }: Props) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const [stage, size] = useSize<HTMLDivElement>();
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  // Alleen wie zelf inzoomt, sleept het beeld met één vinger; een vanzelf ingezoomd beeld laat de pagina scrollen.
  const [own, setOwn] = useState(false);
  const [glide, setGlide] = useState(false);
  const [lensOn, setLensOn] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number; touch: boolean } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [cursor, setCursor] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [show, setShow] = useState<"beide" | "goed" | "fout">("beide");
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, multi: false, x: 0, y: 0 });
  const places = useMemo(() => byPlace(media), [media]);
  const find = (id: string) => media.regions.find((r) => r.id === id);

  const fit = size.w && size.h ? Math.min(size.w / media.width, size.h / media.height) : 0;
  const clamp = useCallback((v: { s: number; x: number; y: number }) => {
    const s = Math.min(MAX_ZOOM, Math.max(1, v.s));
    const hold = (t: number, box: number, len: number) => (len <= box ? (box - len) / 2 : Math.min(0, Math.max(box - len, t)));
    return { s, x: hold(v.x, size.w, media.width * fit * s), y: hold(v.y, size.h, media.height * fit * s) };
  }, [size, fit, media]);
  const cam = clamp(view);
  const k = fit * cam.s;

  const zoomAt = useCallback((factor: number, x: number, y: number, smooth: boolean) => {
    setOwn(true);
    setGlide(smooth);
    setView((v) => {
      const c = clamp(v);
      const s = Math.min(MAX_ZOOM, Math.max(1, c.s * factor));
      return clamp({ s, x: x - ((x - c.x) * s) / c.s, y: y - ((y - c.y) * s) / c.s });
    });
  }, [clamp]);
  const focusOn = useCallback((list: MediaRegion[], share: number, max: number) => {
    if (!list.length || !fit) return;
    const b = bounds(list);
    const [w, h] = [(b.x1 - b.x0) * media.width * fit, (b.y1 - b.y0) * media.height * fit];
    const s = Math.max(1, Math.min(max, (size.w * share) / Math.max(w, 1), (size.h * share) / Math.max(h, 1)));
    setOwn(false);
    setGlide(true);
    setView(clamp({ s, x: size.w / 2 - ((b.x0 + b.x1) / 2) * media.width * fit * s, y: size.h / 2 - ((b.y0 + b.y1) / 2) * media.height * fit * s }));
  }, [clamp, fit, media, size]);

  // Kleine markering bij het begin, of de juiste en gekozen plek na de beoordeling, vanzelf in beeld brengen.
  const spot = accepted ? [...accepted, chosen ?? ""] : (highlight ?? []);
  const spotKey = `${spot.join()}|${fit > 0}`;
  const shown = useRef("");
  useEffect(() => {
    if (!fit || shown.current === spotKey) return;
    shown.current = spotKey;
    const list = media.regions.filter((r) => spot.includes(r.id));
    if (!list.length) return;
    const small = Math.min(...list.map((r) => { const b = bounds([r]); return Math.max((b.x1 - b.x0) * media.width, (b.y1 - b.y0) * media.height) * fit; }));
    if (small < 90) focusOn(list, 0.5, Math.min(5, 90 / small));
  });

  // Knijpen en scrollen moeten het standaardgedrag van de browser kunnen tegenhouden.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && document.activeElement !== el) return;
      if (cam.s <= 1 && e.deltaY > 0) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left - el.clientLeft, e.clientY - r.top - el.clientTop, false);
    };
    const two = (e: TouchEvent) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", two, { passive: false });
    el.addEventListener("touchmove", two, { passive: false });
    return () => { el.removeEventListener("wheel", wheel); el.removeEventListener("touchstart", two); el.removeEventListener("touchmove", two); };
  }, [stage, cam.s, zoomAt]);

  /** Plek binnen het kader: de rand van het kader hoort niet bij het beeld. */
  const local = (e: { clientX: number; clientY: number }) => { const el = stage.current!; const r = el.getBoundingClientRect(); return { x: e.clientX - r.left - el.clientLeft, y: e.clientY - r.top - el.clientTop }; };
  /** Vlak onder een punt, met een kleine marge in schermpixels; verder is lege ruimte gewoon leeg. */
  const pick = (x: number, y: number, slack: number) => regionNear(media, (x - cam.x) / k / media.width, (y - cam.y) / k / media.height, slack / k);

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const p = local(e);
    if (!pointers.current.size) gesture.current = { moved: false, multi: false, ...p };
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size > 1) gesture.current.multi = true;
    stage.current!.setPointerCapture(e.pointerId);
    setGlide(false);
    if (lensOn) setLens({ ...p, touch: e.pointerType === "touch" });
  };
  const move = (e: React.PointerEvent) => {
    const p = local(e);
    const last = pointers.current.get(e.pointerId);
    if (lensOn && (last || e.pointerType === "mouse")) setLens({ ...p, touch: e.pointerType === "touch" });
    if (!last) { if (e.pointerType === "mouse" && onChoose) setHover(pick(p.x, p.y, 0)?.id ?? null); return; }
    const others = [...pointers.current].filter(([id]) => id !== e.pointerId).map(([, q]) => q);
    if (others.length) {
      const o = others[0];
      zoomAt(Math.hypot(p.x - o.x, p.y - o.y) / Math.max(1, Math.hypot(last.x - o.x, last.y - o.y)), (p.x + o.x) / 2, (p.y + o.y) / 2, false);
      setView((v) => clamp({ ...v, x: v.x + (p.x - last.x) / 2, y: v.y + (p.y - last.y) / 2 }));
    } else if (!lensOn) {
      const g = gesture.current;
      if (!g.moved && Math.hypot(p.x - g.x, p.y - g.y) < 7) return;
      g.moved = true;
      setView((v) => { const c = clamp(v); return clamp({ ...c, x: c.x + p.x - last.x, y: c.y + p.y - last.y }); });
    }
    pointers.current.set(e.pointerId, p);
  };
  const up = (e: React.PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return;
    const g = gesture.current;
    if (lens?.touch) setLens(null);
    if (e.type !== "pointerup" || g.moved || g.multi || !onChoose) return;
    const p = local(e);
    const region = pick(p.x, p.y, e.pointerType === "touch" ? 12 : 4);
    if (region) { onChoose(region.id); setCursor(-1); }
  };

  const step = (to: number) => {
    const i = (to + places.length) % places.length;
    setCursor(i);
    const b = bounds([places[i]]);
    const [w, h] = [(b.x1 - b.x0) * media.width * k, (b.y1 - b.y0) * media.height * k];
    const [x, y] = [((b.x0 + b.x1) / 2) * media.width * k + cam.x, ((b.y0 + b.y1) / 2) * media.height * k + cam.y];
    if (Math.max(w, h) < 26) focusOn([places[i]], 0.4, Math.min(MAX_ZOOM, (cam.s * 60) / Math.max(w, h, 1)));
    else if (x < 0 || y < 0 || x > size.w || y > size.h) { setGlide(true); setView(clamp({ s: cam.s, x: cam.x + size.w / 2 - x, y: cam.y + size.h / 2 - y })); }
  };
  const whole = () => { setOwn(false); setGlide(true); setView({ s: 1, x: 0, y: 0 }); };
  const key = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget || e.metaKey || e.ctrlKey || e.altKey) return;
    const dir = { ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowUp: [0, -1] }[e.key];
    if (dir && (e.shiftKey || !onChoose)) { setGlide(true); setView(clamp({ ...cam, x: cam.x - dir[0] * 60, y: cam.y - dir[1] * 60 })); }
    else if (dir) step(cursor < 0 ? (dir[0] + dir[1] > 0 ? 0 : -1) : cursor + dir[0] + dir[1]);
    else if (e.key === "+" || e.key === "=") zoomAt(1.5, size.w / 2, size.h / 2, true);
    else if (e.key === "-") zoomAt(1 / 1.5, size.w / 2, size.h / 2, true);
    else if (e.key === "0") whole();
    else if (onChoose && e.key === "PageDown") step(cursor + 10);
    else if (onChoose && e.key === "PageUp") step(cursor - 10);
    else if (onChoose && cursor >= 0 && (e.key === "Enter" || e.key === " ")) onChoose(places[cursor].id);
    else return;
    e.preventDefault();
  };

  const wrong = accepted && chosen && !accepted.includes(chosen) ? chosen : null;
  const layers: [Tone, string][] = accepted
    ? [...(show !== "fout" ? accepted.map((id): [Tone, string] => ["goed", id]) : []), ...(wrong && show !== "goed" ? [["fout", wrong] as [Tone, string]] : [])]
    : [...(highlight ?? []).map((id): [Tone, string] => ["markering", id]), ...(hover && hover !== chosen ? [["zweef", hover] as [Tone, string]] : []), ...(chosen ? [["gekozen", chosen] as [Tone, string]] : []), ...(cursor >= 0 && onChoose ? [["zweef", places[cursor].id] as [Tone, string]] : [])];
  // Dezelfde tekenlaag staat ook in het vergrootglas; `scale` houdt patronen op leesbare grootte.
  const overlay = (scale: number, tag: string) => (
    <svg viewBox={`0 0 ${media.width} ${media.height}`} className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <pattern id={`g${uid}${tag}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / scale}) rotate(45)`}><rect width="9" height="9" fill="var(--stad-goed)" fillOpacity="0.35" /><rect width="4" height="9" fill="var(--stad-goed)" /></pattern>
        <pattern id={`f${uid}${tag}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / scale})`}><rect width="9" height="9" fill="var(--stad-fout)" fillOpacity="0.3" /><circle cx="4.5" cy="4.5" r="2.4" fill="var(--stad-fout)" /></pattern>
      </defs>
      {layers.map(([tone, id], i) => {
        const region = find(id);
        const look = LOOK[tone];
        const fill = tone === "goed" ? `url(#g${uid}${tag})` : tone === "fout" ? `url(#f${uid}${tag})` : (look.fill ?? "none");
        return region && <path key={i} d={shape(region, media)} fill={fill} fillOpacity={tone === "gekozen" || tone === "markering" ? 0.45 : 0.75} stroke={look.stroke} strokeWidth={look.width} strokeDasharray={look.dash} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
  const picture = (
    // Vast bestand uit public; zoomen vraagt om het origineel.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.src} alt="" width={media.width} height={media.height} draggable={false} className="block max-w-none select-none" style={{ width: media.width, height: media.height }}
      onError={() => setFailed(true)} onLoad={() => setLoaded(true)} ref={(el) => { if (el?.complete) (el.naturalWidth ? setLoaded : setFailed)(true); }} />
  );

  if (failed) return <Broken onUnusable={onUnusable} />;
  const legend = (tone: "goed" | "fout", title: string, ids: string[]) => {
    const named = [...new Set(ids.flatMap((id) => regionName?.(id) ?? []).map(nl))];
    return (
      <button type="button" aria-pressed={show === tone} onClick={() => { setShow(show === tone ? "beide" : tone); focusOn(ids.flatMap((id) => find(id) ?? []), 0.5, 5); }}
        className={cn("flex min-h-11 items-center gap-3 rounded-[10px] border-2 px-3 py-2 text-left", tone === "goed" ? "border-[var(--stad-goed)]" : "border-dashed border-[var(--stad-fout)]", show === tone && "bg-[var(--stad-paper-2)]")}>
        <svg width="26" height="26" aria-hidden className="shrink-0"><rect width="26" height="26" rx="4" fill={`url(#${tone === "goed" ? "g" : "f"}${uid}l)`} /></svg>
        <span className="min-w-0 break-words"><span className="block text-sm font-medium">{title}</span>{named.map((n, i) => <span key={n} className="block">{i > 0 && "of: "}{n}</span>)}{!named.length && "In het beeld gemarkeerd"}</span>
      </button>
    );
  };

  return (
    <figure className="grid min-w-0 gap-2">
      <div
        ref={stage} tabIndex={0} role="application"
        aria-label={`${nl(media.altText)} ${onChoose ? `${places.length} vlakken. Pijltjes lopen langs de vlakken, Enter kiest.` : ""} Plus en min zoomen.`}
        className={cn("relative w-full overflow-hidden rounded-[10px] border border-[var(--stad-kade)] bg-white @3xl:max-h-[min(64svh,680px)] @3xl:min-h-[220px]", HEIGHT[height])}
        style={{ aspectRatio: `${media.width} / ${media.height}`, touchAction: (own && cam.s > 1.01) || lensOn ? "none" : "pan-y", cursor: onChoose ? "crosshair" : cam.s > 1 ? "grab" : "default" }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { setHover(null); if (!pointers.current.size) setLens(null); }}
        onKeyDown={key} onBlur={() => setCursor(-1)}
      >
        <div className={cn("absolute left-0 top-0 origin-top-left", glide && !reducedMotion && "transition-transform duration-200 ease-out", (!fit || !loaded) && "opacity-0")} style={{ width: media.width, height: media.height, transform: `translate(${cam.x}px, ${cam.y}px) scale(${k || 1})` }}>
          {picture}
          {overlay(k || 1, "b")}
        </div>
        {!loaded && <p className={cn("absolute inset-0 grid place-content-center text-sm", SOFT)}>Beeld laden</p>}
        {lensOn && lens && (
          <div aria-hidden className="pointer-events-none absolute overflow-hidden rounded-full border-4 border-[var(--stad-ink)] bg-white" style={{ width: LENS, height: LENS, left: Math.min(size.w - LENS, Math.max(0, lens.x - LENS / 2)), top: lens.touch ? (lens.y > LENS + 30 ? lens.y - LENS - 30 : lens.y + 40) : lens.y - LENS / 2 }}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: media.width, height: media.height, transform: `translate(${LENS / 2 - 4 - (lens.x - cam.x) * 3}px, ${LENS / 2 - 4 - (lens.y - cam.y) * 3}px) scale(${k * 3})` }}>
              {picture}
              {overlay(k * 3, "v")}
            </div>
            <span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--stad-ink)]" />
          </div>
        )}
      </div>
      <div className={cn("flex flex-wrap items-center gap-2", height === "klein" && "@max-3xl:hidden")}>
        <button type="button" className={cn(BTN_QUIET, "w-11 px-0 text-xl")} aria-label="Zoom uit" disabled={cam.s <= 1} onClick={() => zoomAt(1 / 1.6, size.w / 2, size.h / 2, true)}>−</button>
        <button type="button" className={cn(BTN_QUIET, "w-11 px-0 text-xl")} aria-label="Zoom in" disabled={cam.s >= MAX_ZOOM} onClick={() => zoomAt(1.6, size.w / 2, size.h / 2, true)}>+</button>
        <button type="button" className={cn(BTN_QUIET, "px-3 text-sm")} disabled={cam.s <= 1} onClick={whole}>Heel beeld</button>
        <button type="button" className={cn(BTN_QUIET, "px-3 text-sm", lensOn && "border-[var(--stad-action)] bg-[var(--stad-action-soft)]")} aria-pressed={lensOn} onClick={() => { setLensOn(!lensOn); setLens(null); }}>Vergrootglas</button>
        <span role="status" className={cn("text-sm", SOFT)}>
          {!onChoose ? "" : cursor >= 0 ? `Vlak ${cursor + 1} van ${places.length}${chosen === places[cursor].id ? ", gekozen" : ""}` : chosen ? "Vlak gekozen. Wisselen kan nog." : "Nog geen vlak gekozen."}
        </span>
      </div>
      {accepted && <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2">{legend("goed", wrong || !chosen ? "Juiste plek" : "Juiste plek, jouw keuze", accepted)}{wrong && legend("fout", "Jouw keuze", [wrong])}
        <svg width="0" height="0" className="absolute" aria-hidden><defs>
          <pattern id={`g${uid}l`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="var(--stad-goed-soft)" /><rect width="4" height="9" fill="var(--stad-goed)" /></pattern>
          <pattern id={`f${uid}l`} width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="var(--stad-fout-soft)" /><circle cx="4.5" cy="4.5" r="2.4" fill="var(--stad-fout)" /></pattern>
        </defs></svg></div>}
      <figcaption className={cn("grid gap-1 text-sm", SOFT)}>
        <span>{nl(media.orientation)}</span>
        {onChoose && <span className="hidden pointer-fine:inline">Klik in het beeld om met het scrollwiel te zoomen. Toetsenbord: pijltjes lopen langs de vlakken, Enter kiest, + en − zoomen, Shift met pijltjes schuift.</span>}
        <span className="@max-3xl:hidden">{media.attribution}</span>
      </figcaption>
    </figure>
  );
}

export function Broken({ onUnusable }: { onUnusable?: () => void }) {
  return (
    <div role="alert" className="grid justify-items-start gap-3 rounded-[10px] border border-[var(--stad-fout)] p-4">
      <p>Het beeld laadt niet. Dit kost je geen punten.</p>
      {onUnusable && <button type="button" className={BTN_QUIET} onClick={onUnusable}>Geef een andere vraag</button>}
    </div>
  );
}
