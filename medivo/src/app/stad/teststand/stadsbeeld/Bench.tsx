"use client";

import { useMemo, useRef, useState } from "react";
import "@/components/city/city.css";
import type { CitySceneHandle, CitySceneProps, SceneMode } from "@/components/city/contracts";
import { CityScene } from "@/components/city/scene/CityScene";
import { buildings, districts } from "@/lib/city/catalog";
import { autoSpot, decorationProblem, layoutOf } from "@/lib/city/map";
import { newBuilding, newSave } from "@/lib/city/save";
import type { DecorationKind, OwnedBuilding, Save } from "@/lib/city/types";

const NOW = "2027-01-04T10:00:00.000Z";
const KINDS: DecorationKind[] = ["boom", "bank", "lantaarn", "fontein", "plein", "brug", "bloemen"];

/** Voorbeeldstad met `count` gebouwen, verspreid over de eerste wijken. */
function makeSave(count: number, open: number): Save {
  let save = newSave("preview", "teststand", NOW);
  save.districts = districts.slice(0, open).map((d) => d.id);
  buildings.slice(1, count).forEach((b, i) => {
    const spot = autoSpot(save, save.districts[i < 7 ? 0 : i % open]);
    const phase = (1 + ((i * 2) % 5)) as OwnedBuilding["activePhase"];
    const own = { ...newBuilding(b.id, spot.districtId, spot.tile, NOW), activePhase: phase, purchasedPhase: phase, knowledgeLevel: (1 + (i % 6)) as OwnedBuilding["knowledgeLevel"], activeStyle: (["klassiek", "modern", "tuin"] as const)[i % 3], rotation: (i % 4) as OwnedBuilding["rotation"] };
    save = { ...save, buildings: { ...save.buildings, [b.id]: own } };
  });
  if (count > 1) {
    const { grid } = layoutOf("anatomie");
    const grass = grid.flatMap((line, row) => [...line].flatMap((k, col) => (k === "." ? [{ col, row }] : [])));
    save.decorations = KINDS.map((kind, i) => ({ id: `d${i}`, kind, districtId: "anatomie", tile: grass[20 + i * 7] }));
    save.paths = grid.slice(12, 15).map((_, i) => `anatomie:4:${12 + i}`).concat("anatomie:5:13");
    const route = (routeId: string, medal: "brons" | "zilver" | "goud") => ({ routeId, medal, bestScore: 5, total: 5, boardStyle: medal === "brons" ? "standaard" as const : medal, completedAt: NOW });
    save.routes = { a: route("a", "brons"), b: route("b", "zilver"), ...(count > 20 ? { c: route("c", "goud") } : {}) };
  }
  return save;
}
const SAVES = { nieuw: () => makeSave(1, 1), acht: () => makeSave(8, 1), veertig: () => makeSave(40, 5), alles: () => makeSave(109, 12) };

export default function Bench() {
  const scene = useRef<CitySceneHandle>(null);
  const [save, setSave] = useState(SAVES.nieuw);
  const [mode, setMode] = useState<SceneMode>({ kind: "bekijk" });
  const [selected, setSelected] = useState<string | null>(null);
  const [flags, setFlags] = useState({ route: false, licht: false, patient: true, rustig: false, paneel: false });
  const [celebrate, setCelebrate] = useState<CitySceneProps["celebrate"]>(null);
  const [log, setLog] = useState("");
  const [barOpen, setBarOpen] = useState(true);
  const owned = useMemo(() => Object.keys(save.buildings), [save]);
  const nextId = buildings.find((b) => !save.buildings[b.id])?.id ?? "skelet";

  const build = () => {
    const spot = mode.kind === "plaats" && mode.spot ? mode.spot : autoSpot(save, "anatomie");
    const id = mode.kind === "plaats" ? mode.buildingId : nextId, moving = mode.kind === "plaats" && mode.moving;
    const own = moving ? { ...save.buildings[id], districtId: spot.districtId, tile: spot.tile } : newBuilding(id, spot.districtId, spot.tile, NOW);
    setSave({ ...save, districts: save.districts.includes(spot.districtId) ? save.districts : [...save.districts, spot.districtId], buildings: { ...save.buildings, [id]: { ...own, rotation: mode.kind === "plaats" ? mode.rotation : 0 } } });
    setMode({ kind: "bekijk" });
    if (!moving) setCelebrate({ buildingId: id, kind: "bouw", key: `${id}-${Date.now()}` });
    scene.current?.focusSpot(spot.districtId, spot.tile);
  };
  const button = "h-11 rounded-[10px] bg-[var(--stad-paper)] px-3 text-[14px] font-medium text-[var(--stad-ink)]";
  return (
    <div className="stad fixed inset-0">
      <CityScene
        ref={scene} save={save} content={null} mode={mode} selected={selected} highlights={flags.licht ? owned.slice(1, 4) : []} routeLine={flags.route ? ["skelet", ...owned.slice(1, 4)] : []}
        patient={flags.patient && owned.length > 1 ? { name: "Sam" } : null} celebrate={celebrate} preview={null} reducedMotion={flags.rustig} inset={flags.paneel ? { right: 420, bottom: 0 } : { right: 0, bottom: 0 }}
        onSelect={(id) => { setSelected(id); setLog(`gekozen: ${id}`); }} onPatient={() => setLog("patiënt")}
        onSpot={(districtId, tile) => { if (mode.kind === "plaats") setMode({ ...mode, spot: { districtId, tile } }); setLog(`kavel: ${districtId} ${tile.col},${tile.row}`); }}
        onTile={(districtId, tile) => {
          const problem = decorationProblem(save, districtId, tile);
          setLog(problem ?? `tegel: ${districtId} ${tile.col},${tile.row}`);
          if (problem || mode.kind !== "versier") return;
          if (mode.item === "pad") setSave({ ...save, paths: [...save.paths, `${districtId}:${tile.col}:${tile.row}`] });
          else setSave({ ...save, decorations: [...save.decorations, { id: `n${save.decorations.length}`, kind: mode.item, districtId, tile }] });
        }}
        onHold={(id) => { const b = save.buildings[id]; setLog(`vastgehouden: ${id}`); setSelected(null); setMode({ kind: "plaats", buildingId: id, spot: { districtId: b.districtId, tile: b.tile }, rotation: b.rotation, moving: true }); }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap gap-1.5 p-2 *:pointer-events-auto" data-balk="">
        <button className={button} onClick={() => setBarOpen(!barOpen)}>Test</button>
        {barOpen && <>
          {(Object.keys(SAVES) as (keyof typeof SAVES)[]).map((k) => <button key={k} className={button} onClick={() => { setSave(SAVES[k]()); setSelected(null); setMode({ kind: "bekijk" }); }}>{k}</button>)}
          <button className={button} onClick={() => setMode({ kind: "bekijk" })}>bekijk</button>
          <button className={button} onClick={() => { setSelected(null); setMode({ kind: "plaats", buildingId: nextId, spot: autoSpot(save, "anatomie"), rotation: 0, moving: false }); }}>plaats</button>
          <button className={button} onClick={() => setMode({ kind: "versier", item: "pad" })}>pad</button>
          <button className={button} onClick={() => setMode({ kind: "versier", item: "bloemen" })}>bloemen</button>
          <button className={button} onClick={build}>bouw</button>
          <button className={button} onClick={() => setCelebrate({ buildingId: selected && save.buildings[selected] ? selected : "skelet", kind: "verbouw", key: `v${Date.now()}` })}>verbouw</button>
          {(Object.keys(flags) as (keyof typeof flags)[]).map((k) => <button key={k} className={button} aria-pressed={flags[k]} onClick={() => setFlags({ ...flags, [k]: !flags[k] })}>{k}</button>)}
          <button className={button} onClick={() => scene.current?.zoomBy(1.4)}>+</button><button className={button} onClick={() => scene.current?.zoomBy(1 / 1.4)}>−</button><button className={button} onClick={() => scene.current?.home()}>thuis</button>
        </>}
        <output className="self-center text-[14px] font-medium" data-log="">{log}</output>
      </div>
    </div>
  );
}
