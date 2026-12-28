"use client";

import Link from "next/link";
import { useState } from "react";
import { CityApp } from "@/components/city/ui/CityApp";
import { buildContentIndex } from "@/lib/city/content";
import { loadPacks } from "@/lib/city/packs";
import { commit, saveKey } from "@/lib/city/storage";
import { scenarios } from "./scenarios";

/** Elk scenario heeft een eigen stad in de browser, los van de gewone testinhoud. */
export function Bench({ id }: { id: string }) {
  const s = scenarios.find((x) => x.id === id)!;
  const key = saveKey("preview", s.id);
  const [busy, setBusy] = useState(false);
  const rebuild = async () => {
    setBusy(true);
    const content = buildContentIndex(await loadPacks(), "preview");
    const now = new Date().toISOString();
    const fresh = s.create({ content, now, id: () => crypto.randomUUID(), seed: () => crypto.getRandomValues(new Uint32Array(1))[0] });
    await commit(key, () => fresh, () => ({ ok: true, value: fresh }), now);
    location.reload();
  };
  return (
    <CityApp mode="preview" saveKey={key} create={s.create} showTestRoutes={s.routes} bar={
      <div className="absolute top-20 left-2 z-20 max-w-[60vw] rounded-[12px] bg-(--stad-ink) px-3 py-2 text-[0.875rem] text-white md:top-24 md:left-4 md:max-w-60">
        <p className="font-semibold">Teststand: {s.title}</p>
        <div className="mt-1 flex flex-wrap gap-x-3"><Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/stad/teststand">Overzicht</Link><button type="button" className="min-h-11 underline underline-offset-4" disabled={busy} onClick={rebuild}>{busy ? "Bezig" : "Opnieuw opbouwen"}</button></div>
      </div>
    } />
  );
}
