import type { Metadata } from "next";
import "@/components/city/city.css";
import { AcademyArt, BuildingArt, DecorationArt } from "@/components/city/art";
import { buildings, districts, getBuilding } from "@/lib/city/catalog";
import type { DecorationKind, OwnedBuilding } from "@/lib/city/types";

export const metadata: Metadata = { title: "Gebouwen", robots: { index: false, follow: false } };

type Phase = OwnedBuilding["activePhase"];
type Style = OwnedBuilding["activeStyle"];
type Level = OwnedBuilding["knowledgeLevel"];
const STYLES: Style[] = ["klassiek", "modern", "tuin"];
const DECOR: DecorationKind[] = ["boom", "bank", "lantaarn", "fontein", "plein", "brug", "bloemen"];
const EIGEN = ["spieren", "brein", "fysio", "organen", "gewricht", "cel", "taal", "stat", "hart", "long", "nier", "onco"];
const FULL = "-104 -150 208 254";

function Tile({ id, phase, style = "klassiek", level = 1, mirrored, animate, golden, collection, label }: { id: string; phase: Phase; style?: Style; level?: Level; mirrored?: boolean; animate: boolean; golden?: boolean; collection?: number; label: string }) {
  return (
    <figure className="w-[208px]" data-tile={`${id}-${phase}-${style}`}>
      <svg viewBox={FULL} width="208" height="254" className="block overflow-visible" role="img" aria-label={`${getBuilding(id).title}, ${label}`}><BuildingArt buildingId={id} phase={phase} style={style} level={level} mirrored={mirrored} animate={animate} golden={golden} collection={collection} /></svg>
      <figcaption className="text-center text-[14px]">{label}</figcaption>
    </figure>
  );
}

/** ?deel=skelet|eigen|tekens|<wijk> beperkt de pagina; ?stil=1 zet beweging uit; ?id=<gebouw> toont één gebouw volledig. */
export default async function GebouwenPage({ searchParams }: { searchParams: Promise<{ deel?: string; stil?: string; id?: string }> }) {
  const { deel, stil, id } = await searchParams;
  const animate = stil !== "1", show = (part: string) => !id && (!deel || deel === part);
  const row = "flex flex-wrap items-end gap-x-3 gap-y-6";
  const h2 = "mt-10 mb-2 text-[22px] font-semibold";
  const one = id && buildings.some((b) => b.id === id) ? id : null;
  return (
    <main className="stad min-h-dvh bg-[#a5c484] px-4 py-8">
      <h1 className="font-[family-name:var(--font-fraunces)] text-[30px] font-semibold">Alle gebouwen</h1>
      {one && <div className={row}>
        {([1, 2, 3, 4] as Phase[]).map((p) => <Tile key={p} id={one} phase={p} level={p} animate={animate} label={`Fase ${p}, kennis ${p}`} />)}
        {STYLES.map((s) => <Tile key={s} id={one} phase={5} style={s} level={6} animate={animate} label={`Fase 5, ${s}`} />)}
        <Tile id={one} phase={4} level={5} mirrored animate={animate} label="Gedraaid" />
      </div>}
      {deel === "eigen" && EIGEN.map((b) => <div key={b} className={row}>{([1, 2, 3, 4] as Phase[]).map((p) => <Tile key={p} id={b} phase={p} level={p} animate={animate} label={`${getBuilding(b).title}, fase ${p}`} />)}{STYLES.map((s) => <Tile key={s} id={b} phase={5} style={s} level={5} animate={animate} label={`Fase 5, ${s}`} />)}</div>)}
      {show("skelet") && <section><h2 className={h2}>Skeletmuseum: vijf bouwfases in drie stijlen</h2>{STYLES.map((s) => <div key={s} className={row}>{([1, 2, 3, 4, 5] as Phase[]).map((p) => <Tile key={p} id="skelet" phase={p} style={s} level={p === 5 ? 6 : p} animate={animate} collection={p / 5} golden={p >= 4 && s === "klassiek"} label={`Fase ${p}, ${s}`} />)}</div>)}</section>}
      {show("tekens") && <section><h2 className={h2}>Kennistekens 1 tot en met 6</h2>{["skelet", "histo"].map((b) => <div key={b} className={row}>{([1, 2, 3, 4, 5, 6] as Level[]).map((l) => <Tile key={l} id={b} phase={3} level={l} animate={animate} label={`Kennis ${l}`} />)}</div>)}</section>}
      {show("tekens") && <section><h2 className={h2}>Academie en versieringen</h2><div className={row}>
        {[1, 3, 5].map((l) => <svg key={l} viewBox={FULL} width="208" height="254" className="overflow-visible"><AcademyArt level={l} animate={animate} /></svg>)}
        {DECOR.map((d) => <figure key={d}><svg viewBox="-40 -52 80 88" width="120" height="132" className="overflow-visible"><DecorationArt kind={d} animate={animate} /></svg><figcaption className="text-center text-[14px]">{d}</figcaption></figure>)}
      </div></section>}
      {districts.map((d) => show(d.id) && <section key={d.id}><h2 className={h2}>{d.title}</h2><div className="flex flex-wrap gap-x-8 gap-y-6">
        {buildings.filter((b) => b.districtId === d.id).map((b) => <div key={b.id} data-gebouw={b.id}><h3 className="text-[16px] font-semibold">{b.title}</h3><div className="flex">{([1, 3, 5] as Phase[]).map((p) => <Tile key={p} id={b.id} phase={p} level={p} style={STYLES[(buildings.indexOf(b) + p) % 3]} animate={animate} label={`Fase ${p}`} />)}</div></div>)}
      </div></section>)}
    </main>
  );
}
