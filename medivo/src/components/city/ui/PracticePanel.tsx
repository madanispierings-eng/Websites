"use client";

import { useMemo, useState } from "react";
import { dueTargets, openMistakes } from "@/lib/city/advice";
import { getBuilding } from "@/lib/city/catalog";
import { MIN_ROUND_FOR_REPEATS } from "@/lib/city/economy";
import { knownTargets } from "@/lib/city/knowledge";
import { filterTree, targetsInFilter } from "@/lib/city/selection";
import { splitEvenly, startRound, type Ctx } from "@/lib/city/sessions";
import { factorOf } from "@/lib/city/economy";
import type { Language, ModeId, Result, RoundFilter, Save, Side } from "@/lib/city/types";
import { MODES } from "../task/modes";
import { BodyMap } from "./BodyMap";
import { theBuilding } from "./names";
import { Btn, Fold, H3, nf, Panel, Pick, plural } from "./parts";
import { practicalTargets, startPractical } from "./rounds";
import type { ReadyCity } from "./useCity";

type Kind = "oefenen" | "fouten" | "herhalen";
export interface PracticePreset { scopes?: string[]; targetIds?: string[]; label?: string; onlyNew?: boolean; onlyKnown?: boolean; count?: number; kind?: Kind }

const SECONDS_PER_TASK = 20;
export const estimate = (n: number) => { const m = Math.max(1, Math.round((n * SECONDS_PER_TASK) / 60)); return m >= 60 ? `ongeveer ${Math.floor(m / 60)} uur${m % 60 ? ` en ${m % 60} min` : ""}` : `ongeveer ${m} min`; };
export const LANGUAGES: { id: Language; label: string }[] = [{ id: "nl", label: "Nederlands" }, { id: "la", label: "Latijn" }, { id: "beide", label: "Beide" }];

const MIX_SIZES = [10, 20, 40];
/** Keuzes voor een Oefenmix: aantal en klok. `groups` zijn de gekozen gebouwen met het aantal beschikbare begrippen. */
export function MixForm({ groups, busy, onStart }: { groups: { buildingId: string; available: number }[]; busy: boolean; onStart: (count: number, clock?: number) => void }) {
  const [count, setCount] = useState(20);
  const [pace, setPace] = useState<"geen" | "rustig" | "vlot">("geen");
  const available = groups.reduce((n, g) => n + g.available, 0);
  const size = Math.min(count, available);
  const minutes = { rustig: size, vlot: Math.ceil(size / 2) };
  const shares = splitEvenly(size, groups.map((g) => g.available));
  const few = shares.some((n) => n > 0 && n < MIN_ROUND_FOR_REPEATS);
  return (
    <div>
      <p>Je krijgt geen hints of oordeel tijdens de ronde. Na het inleveren zie je de uitslag per vraag en per onderdeel.</p>
      <p className="mt-3 mb-1.5 font-semibold">Aantal vragen</p>
      <div className="flex flex-wrap gap-2 *:flex-[1_1_25%]" role="group" aria-label="Aantal vragen in de Oefenmix">
        {MIX_SIZES.map((n, i) => <Pick key={n} on={count === n} disabled={count !== n && i > 0 && available <= MIX_SIZES[i - 1]} onClick={() => setCount(n)} className="justify-center bg-(--stad-paper) aria-pressed:bg-(--stad-action-soft)">{n}</Pick>)}
      </div>
      <p className="mt-3 mb-1.5 font-semibold">Klok</p>
      <div className="flex flex-wrap gap-2 *:flex-[1_1_25%]" role="group" aria-label="Klok">
        {([["geen", "Geen"], ["rustig", `${minutes.rustig} min`], ["vlot", `${minutes.vlot} min`]] as const).map(([id, label]) => <Pick key={id} on={pace === id} disabled={!size} onClick={() => setPace(id)} className="justify-center bg-(--stad-paper) aria-pressed:bg-(--stad-action-soft)">{label}</Pick>)}
      </div>
      <p className="mt-3" aria-live="polite">
        {!groups.length ? "Kies minstens één gebouw." : !size ? "Deze selectie heeft nog geen vragen." : <>
          {plural(size, "vraag", "vragen")}{groups.length > 1 ? `: ${groups.map((g, i) => `${getBuilding(g.buildingId).title} ${shares[i]}`).join(", ")}` : ""}.{size < count ? " Meer zijn er niet in deze selectie." : ""}
          {few ? ` Bij minder dan ${MIN_ROUND_FOR_REPEATS} begrippen per gebouw tellen herhalingen niet voor munten.` : ""}
          {pace !== "geen" ? " De klok staat stil als je pauzeert of de pagina sluit. Is de tijd om, dan wordt je ronde ingeleverd." : ""}
        </>}
      </p>
      <Btn look="actie" className="mt-3 w-full" disabled={busy || !size} onClick={() => onStart(size, pace === "geen" ? undefined : minutes[pace])}>Start Oefenmix</Btn>
    </div>
  );
}

export function PracticePanel({ city, buildingId, preset, onBack, onClose, onStarted, onExplore, onCards }: {
  city: ReadyCity; buildingId: string; preset?: PracticePreset; onBack: () => void; onClose: () => void;
  onStarted: (s: Save) => void; onExplore: (f: RoundFilter) => void; onCards: (f: RoundFilter) => void;
}) {
  const { save, content, act } = city;
  const def = getBuilding(buildingId);
  const [kind, setKind] = useState<Kind>(preset?.kind ?? "oefenen");
  const [scopes, setScopes] = useState<string[]>(preset?.scopes ?? (preset?.targetIds || preset?.onlyKnown ? [] : save.settings.lastFilter[buildingId] ?? []));
  const [targetIds, setTargetIds] = useState(preset?.targetIds ?? (preset?.onlyKnown ? [...knownTargets(save, content, buildingId)] : undefined));
  const [side, setSide] = useState<Side>(null);
  const [count, setCount] = useState(preset?.count ?? 10);
  const [onlyNew, setOnlyNew] = useState(preset?.onlyNew ?? false);
  const [modeId, setModeId] = useState<ModeId | undefined>();
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const tree = useMemo(() => filterTree(content, buildingId, def.regions), [content, buildingId, def.regions]);
  const known = knownTargets(save, content, buildingId);
  const filter: RoundFilter = { buildingIds: [buildingId], scopes, side, onlyNew: kind === "oefenen" && onlyNew, modeId, ...(targetIds ? { targetIds } : {}) };
  const inFilter = targetsInFilter(content, filter, save);
  const now = new Date().toISOString();
  const due = new Set(dueTargets(save, content, now, buildingId).map((t) => t.id));
  const wrong = new Set(openMistakes(save, content, buildingId).map((t) => t.id));
  const pool = kind === "herhalen" ? inFilter.filter((t) => due.has(t.id)) : kind === "fouten" ? inFilter.filter((t) => wrong.has(t.id)) : inFilter;
  const size = Math.min(count, pool.length);
  const fresh = pool.filter((t) => !known.has(t.id)).length;
  const hasSides = inFilter.some((t) => t.side) || side !== null;
  const things = def.id === "skelet" ? "botten" : "begrippen";

  const toggle = (scope: string, regionId: string) => {
    setTargetIds(undefined);
    setScopes((old) => {
      if (old.includes(scope)) return old.filter((s) => s !== scope);
      const region = tree.find((r) => r.id === regionId)!;
      // Een heel gebied vervangt zijn onderdelen, en andersom.
      const rest = scope === regionId ? old.filter((s) => !region.parts.some((p) => p.scope === s)) : old.filter((s) => s !== regionId);
      return [...rest, scope];
    });
  };
  const begin = async (round: (s: Save, ctx: Ctx) => Result) => {
    if (busy) return;
    setBusy(true);
    const next = await act((s, ctx) => {
      const r = round(s, ctx);
      return r.ok ? { ok: true, value: { ...r.value, settings: { ...r.value.settings, lastFilter: { ...r.value.settings.lastFilter, [buildingId]: scopes } } } } : r;
    });
    setBusy(false);
    if (next) onStarted(next);
  };
  const start = () => begin((s, ctx) => startRound(s, ctx, { type: kind, filter, count: size }));
  const practical = practicalTargets(content, save, filter).length;

  return (
    <Panel title={`Oefenen in ${theBuilding(def.title)}`} sub={preset?.label ?? (scopes.length ? undefined : def.id === "skelet" && count === 20 ? "Mix van 20 uit het hele skelet" : "Kies wat je wilt oefenen")} onClose={onClose} footer={
      <div>
        <p className="mb-2 text-[0.9375rem]" aria-live="polite">
          {size === 0
            ? kind === "herhalen" ? "In deze selectie staat nu niets klaar om te herhalen." : kind === "fouten" ? "Je foutenlijst is leeg voor deze selectie." : "Deze selectie heeft nog geen vragen. Kies een ander gebied."
            : <>{nf.format(size)} van {plural(pool.length, "opdracht", "opdrachten")}, {estimate(size)}. {fresh > 0 ? `${nf.format(fresh)} nog niet gekend.` : "Je kent ze allemaal al eens."}{size < count && count < 1000 ? ` Er zijn er niet meer in deze selectie.` : ""}{size < MIN_ROUND_FOR_REPEATS ? ` Bij minder dan ${MIN_ROUND_FOR_REPEATS} ${things} tellen herhalingen niet voor munten.` : ""}</>}
        </p>
        <div className="flex gap-2"><Btn onClick={onBack}>Terug</Btn><Btn look="actie" className="flex-1" disabled={busy || !size} onClick={start}>Start ronde</Btn></div>
      </div>
    }>
      <div className="flex flex-wrap gap-2 *:flex-auto *:whitespace-nowrap" role="group" aria-label="Soort ronde">
        <Pick on={kind === "oefenen"} onClick={() => setKind("oefenen")} className="justify-center text-center">Gericht</Pick>
        <Pick on={kind === "fouten"} onClick={() => setKind("fouten")} className="justify-center text-center">Mijn fouten {wrong.size}</Pick>
        <Pick on={kind === "herhalen"} onClick={() => setKind("herhalen")} className="justify-center text-center">Herhalen {due.size}</Pick>
      </div>

      <H3>Gebied</H3>
      {targetIds && (
        <div className="mb-3 flex items-center gap-2 rounded-[10px] bg-(--stad-action-soft) px-3 py-2 text-[0.9375rem]">
          <span className="flex-1">{preset?.label ?? plural(targetIds.length, "gekozen begrip", "gekozen begrippen")}</span>
          <Btn look="stil" onClick={() => setTargetIds(undefined)}>Alles tonen</Btn>
        </div>
      )}
      {def.id === "skelet" && <BodyMap content={content} scopes={scopes} regions={def.regions} onToggle={(id) => toggle(id, id)} />}
      <div className="mt-2 space-y-2">
        <Pick on={!scopes.length && !targetIds} onClick={() => { setScopes([]); setTargetIds(undefined); }} className="w-full justify-between"><span>Alles</span><Tally known={known.size} total={tree.reduce((n, r) => n + r.count, 0)} /></Pick>
        {tree.map((r) => {
          const own = content.packs.get(buildingId)!.targets.filter((t) => t.regionId === r.id && known.has(t.id)).length;
          const some = r.parts.some((p) => scopes.includes(p.scope));
          return (
            <div key={r.id}>
              <div className="flex gap-1.5">
                <Pick on={scopes.includes(r.id)} disabled={!r.count} onClick={() => toggle(r.id, r.id)} className="min-w-0 flex-1 justify-between hyphens-auto wrap-anywhere"><span>{r.title}{some && !scopes.includes(r.id) ? " (deel)" : ""}</span>{r.count ? <Tally known={own} total={r.count} /> : <span className="text-[0.875rem] font-normal">volgt nog</span>}</Pick>
                {r.parts.length > 1 && (
                  <button type="button" aria-expanded={open === r.id} aria-label={`Onderdelen van ${r.title}`} onClick={() => setOpen(open === r.id ? null : r.id)} className="grid w-11 shrink-0 place-items-center rounded-[10px] bg-(--stad-paper-2) hover:bg-(--stad-paper-3) focus-visible:outline-3 focus-visible:outline-(--stad-action)">
                    <svg viewBox="0 0 20 20" className={`size-4 transition-transform motion-reduce:transition-none ${open === r.id ? "rotate-180" : ""}`} aria-hidden="true"><path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                )}
              </div>
              {open === r.id && <div className="mt-1.5 flex flex-wrap gap-1.5 pl-3">{r.parts.map((p) => <Pick key={p.scope} on={scopes.includes(p.scope)} onClick={() => toggle(p.scope, r.id)}>{p.title} <span className="font-normal text-(--stad-ink-soft)">{p.count}</span></Pick>)}</div>}
            </div>
          );
        })}
      </div>
      {hasSides && <div className="mt-3 flex flex-wrap gap-2 *:flex-[1_1_30%]" role="group" aria-label="Zijde van de persoon">{([[null, "Beide zijden"], ["L", "Links"], ["R", "Rechts"]] as [Side, string][]).map(([id, label]) => <Pick key={label} on={side === id} onClick={() => setSide(id)} className="justify-center text-center">{label}</Pick>)}</div>}

      <H3>Aantal</H3>
      <div className="flex flex-wrap gap-2 *:flex-[1_1_20%]" role="group" aria-label="Aantal opdrachten">
        {[5, 10, 20, 9999].map((n) => <Pick key={n} on={count === n} onClick={() => setCount(n)} className="justify-center">{n > 1000 ? "Alles" : n}</Pick>)}
      </div>
      {kind === "oefenen" && <Pick on={onlyNew} onClick={() => setOnlyNew(!onlyNew)} className="mt-2 w-full">Alleen nieuwe stof</Pick>}

      <H3>Spelvorm</H3>
      <div className="space-y-2">
        <Pick on={!modeId} onClick={() => setModeId(undefined)} className="w-full">Automatisch afwisselen</Pick>
        {def.modes.map((m) => <Pick key={m} on={modeId === m} onClick={() => setModeId(m)} className="w-full">{MODES[m].title}</Pick>)}
      </div>

      <H3>Taal van de namen</H3>
      <div className="flex flex-wrap gap-2 *:flex-[1_1_30%]" role="group" aria-label="Taal">
        {LANGUAGES.map((l) => <Pick key={l.id} on={save.settings.language === l.id} onClick={() => act((s) => ({ ok: true, value: { ...s, settings: { ...s.settings, language: l.id } } }))} className="justify-center">{l.label}</Pick>)}
      </div>

      <H3>Praktijkuitdaging</H3>
      <p className="mb-2 text-[0.9375rem]">Eén groter probleem met meerdere handelingen uit deze selectie. Na afloop zie je waar de eerste denkfout zat.</p>
      <Btn disabled={busy || !practical} onClick={() => begin((s, ctx) => startPractical(s, ctx, filter))}>Start uitdaging</Btn>
      {!practical && <p className="mt-2 text-[0.9375rem] text-(--stad-ink-soft)">In deze selectie staat nog geen opdracht met meerdere stappen.</p>}

      <H3>Oefenmix</H3>
      <Fold summary="Uitslag pas aan het eind, met of zonder klok">
        <MixForm groups={[{ buildingId, available: inFilter.length }]} busy={busy} onStart={(n, clock) => begin((s, ctx) => startRound(s, ctx, { type: "mix", feedback: "achteraf", filter, count: n, clock }))} />
      </Fold>

      <H3>Zonder punten</H3>
      <p className="mb-2 text-[0.9375rem]">Hier verdien je geen munten of vinkjes. Een nieuw begrip levert in een ronde {4 * factorOf(buildingId) === 4 ? "4 munten" : "kennismunten"} op, een herhaling {factorOf(buildingId) === 1 ? "1 munt" : `${factorOf(buildingId)} munten`}.</p>
      <div className="flex flex-wrap gap-2"><Btn disabled={!inFilter.length} onClick={() => onExplore(filter)}>Vrij verkennen</Btn><Btn disabled={!inFilter.length} onClick={() => onCards(filter)}>Flashcards</Btn></div>
    </Panel>
  );
}
const Tally = ({ known, total }: { known: number; total: number }) => <span className="shrink-0 text-[0.875rem] font-normal tabular-nums text-(--stad-ink-soft)">{known}/{total}</span>;
