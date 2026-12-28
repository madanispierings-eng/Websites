"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildContentIndex, type ContentIndex } from "@/lib/city/content";
import { loadPack, packIds } from "@/lib/city/packs";
import type { Ctx } from "@/lib/city/sessions";
import { commit, freshSave, loadSave } from "@/lib/city/storage";
import type { ContentMode, Result, Save } from "@/lib/city/types";

export interface CitySource {
  mode: ContentMode;
  key: string;
  /** Beginstand als er nog niets is opgeslagen; de teststand geeft hier een scenario mee. */
  create?: (ctx: Ctx) => Save;
}
export type Change = (save: Save, ctx: Ctx) => Result;

const makeCtx = (content: ContentIndex): Ctx => ({
  content, now: new Date().toISOString(), id: () => crypto.randomUUID(), seed: () => crypto.getRandomValues(new Uint32Array(1))[0],
});

/** Spelstand, inhoud en de enige weg om iets te veranderen. */
export function useCity({ mode, key, create }: CitySource) {
  const [save, setSave] = useState<Save | null>(null);
  const [content, setContent] = useState<ContentIndex | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const contentRef = useRef<ContentIndex>(buildContentIndex([], mode));
  const channel = useRef<BroadcastChannel | null>(null);

  const accept = useCallback((next: Save) => setSave((old) => (old && old.playerId === next.playerId && old.revision > next.revision ? old : next)), []);

  useEffect(() => {
    let alive = true;
    // Eén pakket dat niet laadt, mag de rest van de stad niet blokkeren.
    const packs = Promise.allSettled(packIds.map(loadPack)).then((all) => {
      const index = buildContentIndex(all.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])), mode);
      contentRef.current = index;
      const absent = packIds.filter((_, i) => all[i].status === "rejected");
      if (alive) { setMissing(absent); setContent(index); }
      return absent;
    });
    (async () => {
      // Een scenario rekent met de echte inhoud; een gewone stad staat er meteen.
      const absent = create ? await packs : [];
      const now = new Date().toISOString();
      const existing = await loadSave(key);
      if (existing) { if (alive) accept(existing); return; }
      if (absent.length) { if (alive) setFailed("De oefenstof voor deze teststand kon niet worden geladen. Controleer je verbinding."); return; }
      const start = create ? create(makeCtx(contentRef.current)) : freshSave(mode, now);
      const r = await commit(key, () => start, (s) => ({ ok: true, value: s }), now);
      if (alive && r.ok) accept(r.value);
    })().catch(() => alive && setFailed("Je stad kan niet worden opgeslagen in deze browser. Controleer of opslag is toegestaan, bijvoorbeeld in een privévenster."));

    const ch = new BroadcastChannel(`stad:${key}`);
    ch.onmessage = () => void loadSave(key).then((s) => s && alive && setSave(s));
    channel.current = ch;
    return () => { alive = false; ch.close(); };
  }, [mode, key, create, accept]);

  /** Voert een spelregel uit op de nieuwste stand; geeft de nieuwe stand terug, of null met een melding. */
  const act = useCallback(async (change: Change, quiet = false): Promise<Save | null> => {
    const ctx = makeCtx(contentRef.current);
    try {
      const r = await commit(key, () => freshSave(mode, ctx.now), (s) => change(s, ctx), ctx.now);
      if (!r.ok) { if (!quiet) setNotice(r.error); return null; }
      accept(r.value);
      channel.current?.postMessage(r.value.revision);
      return r.value;
    } catch {
      setNotice("Opslaan lukte niet. Je laatste stand is bewaard; probeer het nog eens.");
      return null;
    }
  }, [mode, key, accept]);

  /** Vervangt de hele stand (import of opnieuw beginnen). */
  const replace = useCallback(async (next: Save) => {
    const s = await act((old) => ({ ok: true, value: { ...next, revision: old.revision } }));
    if (s) setSave(s);
    return s;
  }, [act]);

  return useMemo(() => ({ save, content, missing, notice, setNotice, failed, act, replace }), [save, content, missing, notice, failed, act, replace]);
}
export type City = ReturnType<typeof useCity>;
export type ReadyCity = City & { save: Save; content: ContentIndex };
