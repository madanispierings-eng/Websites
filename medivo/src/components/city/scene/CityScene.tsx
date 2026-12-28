"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import type { CitySceneHandle, CitySceneProps } from "@/components/city/contracts";
import { ACADEMY_ID, districts, districtTitle, getBuilding } from "@/lib/city/catalog";
import { knownTargets } from "@/lib/city/knowledge";
import { allLayouts, buildingAt, decorationProblem, DISTRICT_SIZE, freeSpots, layoutOf, placementProblem, PLOT_SIZE, project, spotContaining, unproject, type Tile } from "@/lib/city/map";
import type { OwnedBuilding, PlacedDecoration } from "@/lib/city/types";
import { Ambience, drawWater, restAfter, tempo } from "./ambient";
import { CameraRig, FAR_ZOOM, type Bounds } from "./camera";
import { DistrictObjects, PATIENT, type Ghost } from "./DistrictObjects";
import { offeredPlots, tileReport, firstLawn } from "./geometry";
import { Marks, RouteLine, TileCursor } from "./Marks";
import * as P from "./props";
import { DistantIsland, DistrictLinks, DistrictTerrain, SceneDefs, Shallows } from "./Terrain";
import "./scene.css";

const layouts = allLayouts();
const HOLD_MS = 500;
const BUILD_MS = 1500;
/** Zoveel stappen meten voordat de stad op de kosten wordt aangepast. */
const WARM = 25;
const EMPTY = { buildings: [], decorations: [] };

const worldOf = (districtId: string, col: number, row: number) => { const { origin } = layoutOf(districtId); return project(origin.col + col, origin.row + row); };
const boxes = new Map(layouts.map((l) => {
  const { col, row } = l.origin, n = DISTRICT_SIZE;
  return [l.id, { x0: project(col, row + n).x, x1: project(col + n, row).x, y0: project(col, row).y - 130, y1: project(col + n, row + n).y + 20 }];
}));

/** Wijk en tegel onder een kaartpunt; null op open water. */
function locate(x: number, y: number): { districtId: string; tile: Tile } | null {
  const w = unproject(x, y);
  for (const l of layouts) {
    const col = Math.floor(w.col - l.origin.col), row = Math.floor(w.row - l.origin.row);
    if (col >= 0 && row >= 0 && col < DISTRICT_SIZE && row < DISTRICT_SIZE) return { districtId: l.id, tile: { col, row } };
  }
  return null;
}

/** Eén tikje kan op een gebouw, de patiënt of de grond terechtkomen. */
const hitOf = (target: EventTarget | null) => {
  const el = target instanceof Element ? target.closest("[data-gebouw],[data-patient]") : null;
  if (!el) return null;
  return el.hasAttribute("data-patient") ? { patient: true as const } : { building: el.getAttribute("data-gebouw")! };
};

export const CityScene = forwardRef<CitySceneHandle, CitySceneProps>(function CityScene(props, handle) {
  const { save, content, mode, selected, highlights, routeLine, patient, celebrate, preview, reducedMotion, inset } = props;
  const live = !reducedMotion && !save.settings.quiet;
  // Weegt de stad te zwaar voor dit apparaat, dan vallen eerst de kleine bewegingen in de gebouwen weg.
  const [details, setDetails] = useState(true);
  const lush = live && details;
  const root = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), names = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;

  const placing = mode.kind === "plaats" ? mode : null;
  const movingId = placing?.moving ? placing.buildingId : null;
  const spotDistrict = placing?.spot?.districtId;
  // Tijdens het plaatsen op een uitbreiding is die wijk alvast zichtbaar.
  const openKey = (spotDistrict && !save.districts.includes(spotDistrict) ? [...save.districts, spotDistrict] : save.districts).join(" ");
  const open = useMemo(() => openKey.split(" "), [openKey]);

  const [inView, setInView] = useState<string[]>([]);
  const [close, setClose] = useState(true);
  const [finished, setFinished] = useState<string | null>(null);
  const [cursor, setCursor] = useState<{ districtId: string; tile: Tile; keys?: boolean } | null>(null);

  const engine = useRef<{ rig: CameraRig; ambience: Ambience | null; wake: () => void } | null>(null);
  const wakeRef = useRef(() => {});
  if (!engine.current) engine.current = { rig: new CameraRig(() => wakeRef.current()), ambience: null, wake: () => wakeRef.current() };
  const { rig } = engine.current;

  /* ---- Grenzen en startpositie ---- */
  const bounds = useMemo<Bounds>(() => {
    const own = open.map((d) => boxes.get(d)!);
    const pad = placing ? 1700 : 700;
    return { x0: Math.min(...own.map((b) => b.x0)) - pad + 500, x1: Math.max(...own.map((b) => b.x1)) + pad - 500, y0: Math.min(...own.map((b) => b.y0)) - pad / 2 + 260, y1: Math.max(...own.map((b) => b.y1)) + pad / 2 - 260 };
  }, [open, placing]);
  const setLimits = useCallback(() => {
    rig.bounds = bounds;
    const w = Math.max(200, rig.width - rig.inset.right), h = Math.max(200, rig.height - rig.inset.bottom);
    rig.minZoom = Math.min(0.42, Math.max(0.12, Math.min(w / (bounds.x1 - bounds.x0 + 700), h / (bounds.y1 - bounds.y0 + 400))));
  }, [bounds, rig]);

  const districtView = useCallback((districtId: string) => {
    const w = rig.width || 1200, h = rig.height || 800;
    const start = !!layoutOf(districtId).museum;
    const at = start ? worldOf(districtId, 13.6, 14.2) : worldOf(districtId, 11.5, 11);
    return { x: at.x, y: at.y - 24, zoom: Math.min(1.2, Math.max(0.74, Math.min(w / 1260, h / 740))) };
  }, [rig]);

  const buildingSpot = useCallback((id: string) => {
    if (id === ACADEMY_ID) { const l = layouts.find((x) => x.academy)!; return { districtId: l.id, tile: l.academy! }; }
    const b = latest.current.save.buildings[id];
    return b ? { districtId: b.districtId, tile: b.tile as Tile } : null;
  }, []);
  const focusSpot = useCallback((districtId: string, t: Tile, zoom?: number) => {
    const at = worldOf(districtId, t.col + 1.5, t.row + 1.5);
    rig.fly({ x: at.x, y: at.y - 42, zoom: zoom ?? Math.max(rig.target().zoom, 1) });
  }, [rig]);

  useImperativeHandle(handle, () => ({
    focusBuilding: (id, zoom) => { const s = buildingSpot(id); if (s) focusSpot(s.districtId, s.tile, zoom); },
    focusSpot: (districtId, t) => focusSpot(districtId, t),
    focusDistrict: (districtId) => rig.fly(districtView(districtId)),
    zoomBy: (factor) => { const m = rig.center; rig.wheelBy(factor, m.x, m.y); },
    panBy: (dx, dy) => { const c = rig.target(); rig.fly({ x: c.x + dx / c.zoom, y: c.y + dy / c.zoom }, 180); },
    home: () => rig.fly(districtView(latest.current.save.settings.lastDistrict)),
  }), [rig, buildingSpot, focusSpot, districtView]);

  /* ---- Eén lus voor camera, water en beweging ---- */
  useEffect(() => {
    const host = root.current!, ctx = canvas.current!.getContext("2d")!;
    const ambience = new Ambience(host);
    engine.current!.ambience = ambience;
    let frame = 0, last = 0, lastWater = 0, quietSince = 0, idle = 0, stirred = performance.now(), crisp = false, seen = "", wasFar: boolean | null = null, dpr = 1;
    const apply = () => {
      const { cam } = rig, m = rig.center;
      world.current!.style.transform = `translate3d(${(m.x - cam.x * cam.zoom).toFixed(2)}px, ${(m.y - cam.y * cam.zoom).toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)})`;
      for (const el of names.current!.children as HTMLCollectionOf<HTMLElement>) {
        const p = rig.toScreen(Number(el.dataset.x), Number(el.dataset.y));
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, ${el.dataset.boven ? "-100%" : "0"})`;
      }
      const far = cam.zoom < FAR_ZOOM;
      if (far !== wasFar) { wasFar = far; host.dataset.ver = far ? "ja" : "nee"; setClose(!far); }
      const pad = 260 / cam.zoom, a = rig.toWorld(0, 0), b = rig.toWorld(rig.width, rig.height);
      const visible = layouts.filter((l) => { const q = boxes.get(l.id)!; return q.x1 > a.x - pad && q.x0 < b.x + pad && q.y1 > a.y - pad && q.y0 < b.y + pad; }).map((l) => l.id);
      if (visible.join() !== seen) { seen = visible.join(); setInView(visible); }
    };
    /** Overlappende namen maken plaats voor de belangrijkste. */
    const untangle = () => {
      const labels = [...names.current!.querySelectorAll<HTMLElement>(".sb-naam")].map((el) => ({ el, box: el.getBoundingClientRect(), rank: el.matches(".is-gekozen, .sb-patient") ? 0 : el.classList.contains("is-licht") ? 1 : 2 })).sort((a, b) => a.rank - b.rank);
      const kept: DOMRect[] = [];
      for (const { el, box } of labels) {
        const clash = kept.some((k) => k.left < box.right + 4 && k.right > box.left - 4 && k.top < box.bottom + 2 && k.bottom > box.top - 2);
        el.classList.toggle("is-botsing", clash);
        if (!clash) kept.push(box);
      }
    };
    // Een bericht vanuit een beeldje komt pas aan als stijl, tekenen en lagen klaar zijn: dat is de echte prijs van een stap.
    const meter = new MessageChannel();
    meter.port1.onmessage = (e: MessageEvent<number>) => {
      const c = cost.current;
      // De eerste stappen vallen samen met het laden; die zeggen niets.
      if (++c.steps > 5) c.ms += (performance.now() - e.data - c.ms) * 0.1;
      if (c.steps > WARM) setDetails((was) => was && tempo(c.ms).details);
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(64, Math.max(1, now - last));
      last = now;
      const before = rig.cam, beforeInset = rig.inset;
      const active = rig.step(now, dt), moved = dirty || rig.cam !== before || rig.inset !== beforeInset;
      dirty = false;
      if (moved || active) {
        if (crisp) { world.current!.style.willChange = "transform"; crisp = false; }
        quietSince = now;
        apply();
      } else if (!crisp && now - quietSince > 130) {
        // Camera staat stil: opnieuw scherp tekenen op de nieuwe schaal.
        world.current!.style.willChange = "auto";
        host.style.setProperty("--sb-dik", (1 / rig.cam.zoom).toFixed(3));
        crisp = true;
        untangle();
      }
      const { pace, traffic, details: rich } = tempo(cost.current.ms);
      // Achter een opdracht, in een ander tabblad of na een tijd zonder bediening staat alles stil.
      const moving = running.current && !document.hidden && now - stirred < restAfter(rich) && !host.closest("[inert]");
      host.toggleAttribute("data-rust", !moving);
      // Tijdens slepen en zoomen krijgt de camera alle rekentijd; het verkeer wacht even.
      idle = moved || active ? 0 : idle + dt;
      if (moving && (traffic || cost.current.steps <= WARM) && idle > pace) { ambience.step(Math.min(idle, 200) / 1000); idle = 0; meter.port2.postMessage(performance.now()); }
      if (moved || (moving && now - lastWater > pace + 12)) {
        lastWater = now;
        drawWater(ctx, rig.width, rig.height, dpr, rig.cam, rig.center, moving ? now / 1000 : 7);
      }
      if (active || moving || !crisp) frame = requestAnimationFrame(tick);
    };
    let dirty = true;
    const stir = () => { stirred = performance.now(); if (!frame) { last = stirred; frame = requestAnimationFrame(tick); } };
    const wake = () => { dirty = true; stir(); };
    wakeRef.current = wake;
    host.addEventListener("pointermove", stir);
    const resize = () => {
      const first = !rig.width, { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.current!.width = w * dpr; canvas.current!.height = h * dpr;
      rig.width = w; rig.height = h;
      setLimitsRef.current();
      if (first) { const i = latest.current.inset; rig.setInset(i.right, i.bottom, true); rig.cam = districtView(latest.current.save.settings.lastDistrict); }
      rig.setSize(w, h);
    };
    const watch = new ResizeObserver(resize);
    watch.observe(host);
    const show = () => wake();
    document.addEventListener("visibilitychange", show);
    // Scrollen zoomt rond de aanwijzer; de pagina zelf mag niet meebewegen.
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const q = host.getBoundingClientRect(), d = e.deltaY * (e.deltaMode === 1 ? 24 : 1);
      rig.wheelBy(Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? 0.009 : 0.0022)), e.clientX - q.left, e.clientY - q.top);
    };
    host.addEventListener("wheel", wheel, { passive: false });
    return () => {
      meter.port1.close(); host.removeEventListener("pointermove", stir);
      cancelAnimationFrame(frame); watch.disconnect(); ambience.clear(); wakeRef.current = () => {};
      document.removeEventListener("visibilitychange", show); host.removeEventListener("wheel", wheel);
    };
  }, [rig, districtView]);

  const running = useRef(live), cost = useRef({ ms: 8, steps: 0 });
  const setLimitsRef = useRef(setLimits);
  setLimitsRef.current = setLimits;
  useEffect(() => { setLimits(); rig.setSize(rig.width, rig.height); }, [setLimits, rig]);
  useEffect(() => { rig.instant = reducedMotion; }, [rig, reducedMotion]);
  useEffect(() => { rig.setInset(inset.right, inset.bottom, false); }, [rig, inset.right, inset.bottom]);
  useLayoutEffect(() => { wakeRef.current(); });

  /* ---- Gebouwen per wijk ---- */
  const perDistrict = useMemo(() => {
    const map = new Map<string, { buildings: OwnedBuilding[]; decorations: PlacedDecoration[] }>();
    const get = (d: string) => map.get(d) ?? map.set(d, { buildings: [], decorations: [] }).get(d)!;
    for (const b of Object.values(save.buildings)) get(b.districtId).buildings.push(b);
    for (const d of save.decorations) get(d.districtId).decorations.push(d);
    return map;
  }, [save.buildings, save.decorations]);
  const total = Object.keys(save.buildings).length;
  const offer = useMemo(() => offeredPlots(save), [save]);
  const lively = [selected, "skelet", ...Object.keys(save.buildings).slice(-4)].join(" ");
  const collection = useMemo(() => {
    const known = content ? knownTargets(save, content, "skelet").size : Object.values(save.progress).filter((x) => x.buildingId === "skelet" && x.firstIndependentSuccessAt).length;
    return Math.min(1, known / 206);
  }, [save, content]);
  const shown = useMemo(() => open.filter((d) => inView.includes(d)), [open, inView]);
  const shownKey = shown.join(" ");

  useEffect(() => {
    running.current = live;
    const { ambience } = engine.current!;
    if (!ambience) return;
    ambience.populate(shownKey.split(" ").filter(Boolean).filter((d) => latest.current.save.districts.includes(d)), total >= 3);
    ambience.step(0);
    wakeRef.current();
  }, [live, shownKey, total, openKey]);

  // Een ander stuk van de stad kost iets anders: het verkeer krijgt een nieuwe kans. De details pas na een verbouwing van de stad, want die vragen een nieuwe tekening.
  useEffect(() => { cost.current = { ms: Math.min(20, cost.current.ms), steps: 0 }; }, [shownKey]);
  useEffect(() => { cost.current = { ms: 8, steps: 0 }; setDetails(true); }, [total]);

  /* ---- Bouwanimatie ---- */
  const rising = useMemo(() => (celebrate && celebrate.key !== finished ? { buildingId: celebrate.buildingId, kind: celebrate.kind } : null), [celebrate, finished]);
  const finish = useCallback(() => {
    const c = latest.current.celebrate;
    if (!c) return;
    setFinished(c.key);
    const b = latest.current.save.buildings[c.buildingId];
    if (b && c.kind === "bouw" && running.current) engine.current!.ambience?.visit(b.districtId, b.tile);
  }, []);
  useEffect(() => {
    if (!rising) return;
    const timer = setTimeout(finish, BUILD_MS);
    return () => clearTimeout(timer);
  }, [rising, finish]);

  /* ---- Eerste aankoop: uitzoomen en drie kavels laten oplichten ---- */
  const toured = useRef(false);
  useEffect(() => {
    if (!offer.length) { toured.current = false; return; }
    // Wacht tot de speler terug is van zijn proeve; pas dan is de stad te zien.
    if (toured.current || mode.kind !== "bekijk" || !rig.width || root.current!.closest("[inert]")) return;
    toured.current = true;
    const home = Object.values(save.buildings)[0];
    const spots = [home.tile, ...offer].map((t) => worldOf(home.districtId, t.col + 1.5, t.row + 1.5));
    const [xs, ys] = [spots.map((p) => p.x), spots.map((p) => p.y)], [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const w = Math.max(200, rig.width - inset.right), h = Math.max(200, rig.height - inset.bottom);
    rig.fly({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 20, zoom: Math.min(0.8, Math.max(FAR_ZOOM, Math.min(w / (x1 - x0 + 260), h / (y1 - y0 + 320)))) });
  });

  /* ---- Model bij plaatsen ---- */
  const ghost = useMemo<Ghost | null>(() => {
    if (!placing?.spot) return null;
    const own = save.buildings[placing.buildingId];
    return {
      buildingId: placing.buildingId, tile: placing.spot.tile, rotation: placing.rotation, phase: own?.activePhase ?? 1, style: own?.activeStyle ?? "klassiek", level: own?.knowledgeLevel ?? 1,
      valid: !placementProblem(save, placing.spot.districtId, placing.spot.tile, placing.moving ? placing.buildingId : undefined),
    };
  }, [placing, save]);

  /* ---- Aanwijzen, slepen, knijpen ---- */
  const touch = useRef({ points: new Map<string, { x: number; y: number }>(), start: { x: 0, y: 0 }, moved: false, held: false, hold: 0, hit: null as ReturnType<typeof hitOf>, model: false, trail: [] as { x: number; y: number; t: number }[] });
  const local = (e: { clientX: number; clientY: number }) => { const q = root.current!.getBoundingClientRect(); return { x: e.clientX - q.left, y: e.clientY - q.top }; };
  const spotAt = (x: number, y: number) => {
    const w = rig.toWorld(x, y), at = locate(w.x, w.y);
    if (!at) return null;
    const near = spotContaining(at.districtId, at.tile);
    if (near) return { districtId: at.districtId, tile: near };
    // Op een nog gesloten eilandje telt elke tik als keuze voor de eerste vrije kavel.
    const [free] = save.districts.includes(at.districtId) ? [] : freeSpots(save, at.districtId);
    return free ? { districtId: at.districtId, tile: free } : null;
  };

  const down = (e: RPointerEvent) => {
    if (e.button > 0) return;
    const s = touch.current, p = local(e);
    if (rising) finish();
    rig.stop();
    s.points.set(String(e.pointerId), p);
    if (s.points.size > 1) { s.moved = true; clearTimeout(s.hold); return; }
    Object.assign(s, { start: p, moved: false, held: false, hit: hitOf(e.target), trail: [{ ...p, t: e.timeStamp }], model: false });
    if (placing?.spot) { const at = spotAt(p.x, p.y); s.model = !!at && at.districtId === placing.spot.districtId && at.tile.col === placing.spot.tile.col && at.tile.row === placing.spot.tile.row; }
    const { hit } = s;
    if (mode.kind === "bekijk" && hit && "building" in hit && hit.building !== ACADEMY_ID) {
      s.hold = window.setTimeout(() => { s.held = true; root.current?.classList.remove("is-slepend"); latest.current.onHold(hit.building!); }, HOLD_MS);
    }
  };
  const move = (e: RPointerEvent) => {
    const s = touch.current, p = local(e), prev = s.points.get(String(e.pointerId));
    if (!prev) {
      if (mode.kind === "versier" && e.pointerType === "mouse") { const w = rig.toWorld(p.x, p.y); point(locate(w.x, w.y)); }
      return;
    }
    if (s.held) return;
    if (s.points.size === 2) {
      const [other] = [...s.points].filter(([id]) => id !== String(e.pointerId)).map(([, q]) => q);
      const was = Math.hypot(prev.x - other.x, prev.y - other.y), is = Math.hypot(p.x - other.x, p.y - other.y);
      rig.drag((p.x - prev.x) / 2, (p.y - prev.y) / 2);
      if (was > 8) rig.zoomAt((rig.cam.zoom * is) / was, (p.x + other.x) / 2, (p.y + other.y) / 2);
      s.points.set(String(e.pointerId), p);
      return;
    }
    if (!s.moved) {
      if (Math.hypot(p.x - s.start.x, p.y - s.start.y) < (e.pointerType === "mouse" ? 6 : 10)) return;
      s.moved = true;
      clearTimeout(s.hold);
      root.current!.setPointerCapture(e.pointerId);
      root.current!.classList.add("is-slepend");
    }
    s.points.set(String(e.pointerId), p);
    if (s.model) {
      const at = spotAt(p.x, p.y), cur = placing?.spot;
      if (at && (!cur || at.districtId !== cur.districtId || at.tile.col !== cur.tile.col || at.tile.row !== cur.tile.row)) props.onSpot(at.districtId, at.tile);
      return;
    }
    rig.drag(p.x - prev.x, p.y - prev.y);
    s.trail = [...s.trail.filter((q) => e.timeStamp - q.t < 90), { ...p, t: e.timeStamp }];
  };
  const up = (e: RPointerEvent) => {
    const s = touch.current;
    if (!s.points.delete(String(e.pointerId))) return;
    clearTimeout(s.hold);
    root.current!.classList.remove("is-slepend");
    if (s.points.size) return;
    if (s.held || e.type === "pointercancel") return;
    if (s.moved) {
      const [a] = s.trail, b = s.trail[s.trail.length - 1];
      if (!s.model && a && b.t - a.t > 12 && e.timeStamp - b.t < 60) rig.fling((b.x - a.x) / (b.t - a.t), (b.y - a.y) / (b.t - a.t));
      return;
    }
    tap(local(e), s.hit, e.target);
  };
  /** De muis verlaat het beeld (bijvoorbeeld naar een paneel): dat is nooit een tik. */
  const leave = (e: RPointerEvent) => {
    const s = touch.current;
    if (e.pointerType !== "mouse") return;
    if (!s.points.size) setCursor(null);
    else if (!s.moved) { s.points.clear(); clearTimeout(s.hold); }
  };
  const tap = (p: { x: number; y: number }, hit: ReturnType<typeof hitOf>, target: EventTarget | null) => {
    // Naamknoppen handelen hun eigen klik af.
    if (target instanceof Element && target.closest("button")) return;
    const w = rig.toWorld(p.x, p.y), at = locate(w.x, w.y);
    if (mode.kind === "plaats") { const spot = spotAt(p.x, p.y); if (spot) props.onSpot(spot.districtId, spot.tile); return; }
    if (mode.kind === "versier") { if (at && save.districts.includes(at.districtId)) { point(at); props.onTile(at.districtId, at.tile); } return; }
    if (hit && "patient" in hit) return props.onPatient();
    if (hit && "building" in hit) return props.onSelect(hit.building!);
    const own = !!at && save.districts.includes(at.districtId);
    if (rig.cam.zoom < FAR_ZOOM * 0.85) { if (own) rig.fly(districtView(at.districtId)); return props.onSelect(null); }
    const plot = own ? spotContaining(at.districtId, at.tile) : null;
    if (plot && !buildingAt(save, at!.districtId, plot)) return props.onSpot(at!.districtId, plot);
    props.onSelect(null);
  };

  /* ---- Toetsenbord ---- */
  const point = (at: { districtId: string; tile: Tile } | null) => setCursor((c) => (at && save.districts.includes(at.districtId) ? (c && c.districtId === at.districtId && c.tile.col === at.tile.col && c.tile.row === at.tile.row ? c : at) : null));
  const keys = (e: KeyboardEvent) => {
    const arrow = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    const m = rig.center;
    if (arrow && mode.kind === "versier") {
      // Pijlen schuiven de aanwijzer langs het raster: rechts en links langs de kolommen, omhoog en omlaag langs de rijen.
      const seen = locate(rig.cam.x, rig.cam.y), home = seen && save.districts.includes(seen.districtId) ? seen : { districtId: save.settings.lastDistrict, tile: undefined };
      const from = cursor ?? { districtId: home.districtId, tile: firstLawn(save, home.districtId, home.tile) }, clamp = (v: number) => Math.min(DISTRICT_SIZE - 1, Math.max(0, v));
      const next = { districtId: from.districtId, tile: cursor ? { col: clamp(from.tile.col + arrow[0]), row: clamp(from.tile.row + arrow[1]) } : from.tile };
      setCursor({ ...next, keys: true });
      const at = worldOf(next.districtId, next.tile.col, next.tile.row), q = rig.toScreen(at.x, at.y);
      if (Math.abs(q.x - m.x) > m.x * 0.7 || Math.abs(q.y - m.y) > m.y * 0.7) rig.fly({ x: at.x, y: at.y });
    } else if (arrow) { const c = rig.target(); rig.fly({ x: c.x + (arrow[0] * 130) / c.zoom, y: c.y + (arrow[1] * 100) / c.zoom }, 180); }
    else if (e.key === "+" || e.key === "=") rig.wheelBy(1.25, m.x, m.y);
    else if (e.key === "-" || e.key === "_") rig.wheelBy(0.8, m.x, m.y);
    else if (e.key === "Enter" && mode.kind === "versier" && cursor && e.target === root.current) props.onTile(cursor.districtId, cursor.tile);
    else return;
    e.preventDefault();
  };
  /** Toetsenbordfocus op een knop haalt het gebouw in beeld. */
  const reveal = (el: HTMLElement) => {
    if (!el.matches(":focus-visible")) return;
    const x = Number(el.dataset.x), y = Number(el.dataset.y), q = rig.toScreen(x, y), m = rig.center;
    if (rig.cam.zoom < FAR_ZOOM || q.x < 90 || q.y < 90 || q.x > m.x * 2 - 90 || q.y > m.y * 2 - 60) rig.fly({ x, y: y - 60, zoom: Math.max(0.8, rig.target().zoom) });
  };

  /* ---- Namen ---- */
  const labels = useMemo(() => {
    const list = Object.values(save.buildings).map((b) => ({ id: b.buildingId, title: getBuilding(b.buildingId).title, at: worldOf(b.districtId, b.tile.col + PLOT_SIZE, b.tile.row + PLOT_SIZE) }));
    const l = layouts.find((x) => x.academy)!, a = l.academy!;
    return [{ id: ACADEMY_ID, title: "Anatomieacademie", at: worldOf(l.id, a.col + 1, a.row + PLOT_SIZE) }, ...list].sort((p, q) => p.at.y - q.at.y);
  }, [save.buildings]);
  const stops = routeLine.map((id) => buildingSpot(id)).filter((x) => !!x).map((x) => worldOf(x.districtId, x.tile.col + 1.5, x.tile.row + 1.5)).map((p) => ({ x: p.x, y: p.y - 26 }));
  const halt = worldOf("anatomie", PATIENT.col, PATIENT.row);
  const pick = selected ? buildingSpot(selected) : null;
  const focus = ghost && placing?.spot ? placing.spot : pick;
  const drawn = [...layouts].sort((a, b) => a.origin.col + a.origin.row - b.origin.col - b.origin.row).filter((l) => inView.includes(l.id));
  const pos = (id: string) => { const { origin } = layoutOf(id), p = project(origin.col, origin.row); return { left: p.x, top: p.y }; };
  const paths = useMemo(() => new Map(open.map((d) => [d, save.paths.filter((p) => p.startsWith(`${d}:`)).join(" ")])), [open, save.paths]);

  return (
    <div
      ref={root} className={lush && close ? "sb sb-leeft" : "sb"} data-modus={mode.kind} role="group" tabIndex={0}
      aria-label={mode.kind === "versier" ? "Stadskaart. Pijltjestoetsen verplaatsen de tegel, Enter plaatst, plus en min zoomen." : "Stadskaart. Pijltjestoetsen verschuiven, plus en min zoomen, Tab gaat langs de gebouwen."}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={leave} onKeyDown={keys} onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <SceneDefs />
        <defs>
          <clipPath id="sb-rijs"><path d="M-300-700H300V48H96L0 98L-96 48H-300Z" /></clipPath>
          {[0, 1, 2, 3, 4].map((v) => <g key={v}><g data-sjabloon={`fiets-${v}`}><P.Cyclist v={v} /></g><g data-sjabloon={`loper-${v}`}><P.Walker v={v} /></g></g>)}
          <g data-sjabloon="boot-c"><P.Boat along="c" /></g><g data-sjabloon="boot-r"><P.Boat along="r" /></g>
          {([-1, 0, 1] as const).map((e) => <g key={e} data-sjabloon={`tram-${e}`}><P.TramCar end={e} /></g>)}
        </defs>
      </svg>
      <div ref={world} className="sb-wereld">
        {drawn.filter((l) => open.includes(l.id)).map((l) => <div key={l.id} className="sb-wijk" style={pos(l.id)}><Shallows districtId={l.id} /></div>)}
        {drawn.map((l) => <div key={l.id} className="sb-wijk" style={pos(l.id)}>{open.includes(l.id) ? <DistrictTerrain districtId={l.id} /> : <DistantIsland districtId={l.id} active={!!placing} />}</div>)}
        <DistrictLinks open={open} />
        {drawn.filter((l) => open.includes(l.id)).map((l) => {
          const here = perDistrict.get(l.id) ?? EMPTY;
          return (
            <div key={l.id} className="sb-wijk" style={pos(l.id)}>
              <Marks districtId={l.id} buildings={here.buildings} decorations={here.decorations} paths={paths.get(l.id) ?? ""} mode={mode.kind} movingId={movingId} selected={selected} highlights={highlights.join(" ")} offered={here.buildings.length ? offer.map((t) => `${t.col}:${t.row}`).join(" ") : ""} />
            </div>
          );
        })}
        {drawn.filter((l) => open.includes(l.id)).map((l) => {
          const here = perDistrict.get(l.id) ?? EMPTY;
          return (
            <div key={l.id} className="sb-wijk" style={pos(l.id)}>
              <DistrictObjects
                districtId={l.id} buildings={here.buildings} decorations={here.decorations} total={total} openDistricts={save.districts} routes={save.routes} patient={!!patient && l.id === "anatomie"}
                focus={focus?.districtId === l.id ? focus.tile : null} ghost={spotDistrict === l.id ? ghost : null} movingId={movingId} rising={rising && !reducedMotion && here.buildings.some((b) => b.buildingId === rising.buildingId) ? rising : null}
                preview={preview} golden={!!save.rewards.skelet?.perfectExamAt} collection={collection} animate={lush && close} lively={lively}
              />
            </div>
          );
        })}
        {mode.kind === "versier" && cursor && <TileCursor districtId={cursor.districtId} tile={cursor.tile} valid={!decorationProblem(save, cursor.districtId, cursor.tile)} />}
        <RouteLine points={stops} />
      </div>
      <p role="status" className="sr-only">{mode.kind === "versier" && cursor?.keys ? tileReport(save, cursor.districtId, cursor.tile, mode.item) : ""}</p>
      <div ref={names} className="sb-namen">
        {districts.map((d) => {
          const at = worldOf(d.id, 12, 12), own = open.includes(d.id);
          return <button key={d.id} type="button" tabIndex={-1} disabled={!own} className={own ? "sb-wijknaam" : "sb-wijknaam is-dicht"} data-x={at.x} data-y={at.y - 20} onClick={() => rig.fly(districtView(d.id))}>{d.title}</button>;
        })}
        {mode.kind === "bekijk" && labels.map(({ id, title, at }) => {
          const stop = routeLine.indexOf(id), state = id === selected ? " is-gekozen" : highlights.includes(id) || stop >= 0 ? " is-licht" : "";
          return (
            <button key={id} type="button" className={`sb-naam${state}`} data-x={at.x} data-y={at.y + 4} aria-pressed={id === selected} aria-label={stop >= 0 ? `${title}, halte ${stop + 1}` : title} onClick={() => props.onSelect(id)} onFocus={(e) => reveal(e.currentTarget)}>
              <span aria-hidden="true" />{stop >= 0 && <b>{stop + 1}</b>}{title}
            </button>
          );
        })}
        {mode.kind === "bekijk" && patient && <button type="button" className="sb-naam sb-patient" data-x={halt.x} data-y={halt.y - 40} data-boven="ja" onClick={props.onPatient} onFocus={(e) => reveal(e.currentTarget)}><span aria-hidden="true" />{patient.name} wacht op je</button>}
        {placing && save.districts.flatMap((d) => freeSpots(save, d).map((s, i) => {
          const at = worldOf(d, s.col + 1.5, s.row + 1.5);
          return <button key={`${d}${s.col}.${s.row}`} type="button" className="sb-kavel" data-x={at.x} data-y={at.y - 22} aria-label={`Vrije kavel ${i + 1}, ${districtTitle(d)}`} onClick={() => props.onSpot(d, s)} onFocus={(e) => reveal(e.currentTarget)} />;
        }))}
      </div>
    </div>
  );
});
