"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export const BTN = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-4 text-base font-medium disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[var(--stad-paper-2)] disabled:text-[var(--stad-ink-soft)]";
export const BTN_QUIET = cn(BTN, "border border-[var(--stad-kade)] bg-[var(--stad-paper)] hover:bg-[var(--stad-paper-2)] disabled:hover:bg-[var(--stad-paper-2)]");
export const BTN_MAIN = cn(BTN, "bg-[var(--stad-action)] px-5 text-[var(--stad-action-ink)]");
export const SOFT = "text-[var(--stad-ink-soft)]";
/** Kaart die je kunt vastpakken of aantikken. */
export const TILE = "rounded-[10px] border border-[var(--stad-kade)] bg-[var(--stad-paper)] text-left text-base leading-snug";
export const GOED = "border-[var(--stad-goed)] bg-[var(--stad-goed-soft)]";
export const FOUT = "border-dashed border-[var(--stad-fout)] bg-[var(--stad-fout-soft)]";

/** Oordeel in woorden, zodat kleur nooit de enige aanwijzing is. */
export function Mark({ good, children }: { good: boolean | null; children: React.ReactNode }) {
  // Iets donkerder groen, zodat het ook op een groen vlak goed leesbaar is.
  return <span className={cn("text-sm font-semibold", good === null ? SOFT : good ? "text-[color-mix(in_srgb,var(--stad-goed)_90%,black)]" : "text-[var(--stad-fout)]")}>{children}</span>;
}

/** Zichtbaar grijpvlak; alleen hier houdt slepen op een aanraakscherm het scrollen tegen. */
export function Grip({ className }: { className?: string }) {
  return (
    <span data-grip aria-hidden className={cn("flex size-11 shrink-0 cursor-grab touch-none items-center justify-center", className)}>
      <svg width="12" height="18" viewBox="0 0 12 18" fill="var(--stad-ink-soft)">{[3, 9, 15].flatMap((y) => [3, 9].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.5" />))}</svg>
    </span>
  );
}

/** Meet een element, ook als dat pas later in de pagina komt. */
export function useSize<T extends HTMLElement>(): [RefObject<T | null>, { w: number; h: number }] {
  const ref = useRef<T>(null);
  const watched = useRef<{ el: T; stop: () => void } | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (watched.current?.el === el) return;
    watched.current?.stop();
    watched.current = null;
    if (!el) return;
    const watch = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    watch.observe(el);
    watched.current = { el, stop: () => watch.disconnect() };
  });
  useEffect(() => () => { watched.current?.stop(); watched.current = null; }, []);
  return [ref, size];
}

export interface Drag { item: number; x: number; y: number; over: number | null; after: boolean }

function scroller(el: HTMLElement | null): Element {
  for (let cur = el?.parentElement; cur; cur = cur.parentElement) if (/auto|scroll/.test(getComputedStyle(cur).overflowY) && cur.scrollHeight > cur.clientHeight) return cur;
  return document.scrollingElement!;
}

/**
 * Slepen met muis, pen of vinger. Vakken dragen `data-drop` met een volgnummer (nooit een id).
 * Met een vinger start slepen alleen op het grijpvlak, zodat de pagina gewoon scrolt.
 */
export function useDrag(root: RefObject<HTMLElement | null>, onDrop: (item: number, zone: number, after: boolean) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const grab = (item: number) => (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.pointerType === "touch" && !(e.target as Element).closest("[data-grip]"))) return;
    const { clientX, clientY, pointerId } = e;
    let live: Drag | null = null;
    const track = (x: number, y: number) => {
      const zone = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]");
      const box = zone && root.current?.contains(zone) ? zone.getBoundingClientRect() : null;
      live = { item, x, y, over: box ? Number(zone!.dataset.drop) : null, after: box ? y > box.top + box.height / 2 : false };
      setDrag(live);
    };
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId && (live || Math.hypot(ev.clientX - clientX, ev.clientY - clientY) >= 6)) track(ev.clientX, ev.clientY);
    };
    // Bij de rand schuift de pagina mee, zodat ook vakken buiten beeld bereikbaar zijn.
    const pane = scroller(root.current);
    const edge = window.setInterval(() => {
      if (!live) return;
      const { top, bottom } = pane === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : pane.getBoundingClientRect();
      const by = live.y < top + 70 ? -12 : live.y > bottom - 110 ? 12 : 0;
      if (!by) return;
      pane.scrollBy(0, by);
      track(live.x, live.y);
    }, 16);
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      stop.current?.();
      if (!live) return;
      // De klik die op het loslaten volgt, hoort bij het slepen.
      const swallow = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, true), 0);
      if (ev.type === "pointerup" && live.over !== null) onDrop(live.item, live.over, live.after);
    };
    stop.current = () => {
      clearInterval(edge);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
  return { drag, grab };
}

/** Buiten de pagina-opbouw getekend, zodat een bewegend paneel de plek niet verschuift. */
export function DragGhost({ drag, label }: { drag: Drag | null; label: (item: number) => string }) {
  if (!drag) return null;
  return createPortal(
    <div aria-hidden className="stad pointer-events-none fixed left-0 top-0 z-50" style={{ transform: `translate(${drag.x + 10}px, ${drag.y - 20}px)` }}>
      <div className={cn(TILE, "max-w-64 border-2 border-[var(--stad-action)] px-3 py-2")}>{label(drag.item)}</div>
    </div>,
    document.body,
  );
}
