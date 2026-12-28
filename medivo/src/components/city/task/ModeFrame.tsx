"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ModeId } from "@/lib/city/types";
import { MODES } from "./modes";
import { SOFT } from "./ui";

interface Props {
  modeId?: ModeId;
  stem: string;
  /** Casus, uitgangswaarden en tabel. */
  source: ReactNode;
  /** Beelden en grafieken. */
  stage: ReactNode;
  work: ReactNode;
  /** Twee of meer beelden om te vergelijken; die staan in een breed paneel naast elkaar. */
  pair?: boolean;
  /** Bronvermelding; in een smal paneel onder de opdracht, zodat vraag en beeld bij elkaar blijven. */
  credit?: ReactNode;
}

/**
 * In een smal paneel vallen de omhulsels weg (`contents`) en liggen beeld en werk in één kolom.
 * Zo blijft de knoppenbalk ook onder het beeld in zicht, en kan een grafiek boven de bediening blijven staan.
 */
const column = "@max-3xl:flex @max-3xl:flex-col @max-3xl:[&>section]:mb-5 @3xl:grid @3xl:items-start @3xl:gap-6";
const open = "@max-3xl:contents @max-3xl:[&>*]:mb-5";
const sheet = "min-w-0 rounded-[10px] bg-[var(--stad-paper-2)] p-4";

/** Het werkblad per spelvorm: zelfde stappen, eigen indeling. Kijkt naar de ruimte in het paneel, niet naar het venster. */
export function ModeFrame({ modeId, stem, source, stage, work, pair, credit }: Props) {
  const mode = modeId && MODES[modeId];
  const layout = mode?.layout ?? "bord";
  const head = (text: string | undefined, className?: string) => mode && text && <h3 className={cn("mb-3 text-base font-semibold", SOFT, className)}>{text}</h3>;
  const sourceBox = source && <section className={sheet}>{head(mode?.source)}{source}</section>;
  const stageBox = stage && <section className="grid min-w-0 content-start gap-5">{stage}</section>;
  const workBox = <section className="min-w-0">{head(mode?.work)}{work}</section>;
  return (
    <article className="@container min-w-0 text-base text-[var(--stad-ink)]">
      <header className="mb-5 grid gap-1">
        {mode && <p className={cn("text-sm", SOFT)}><span className="font-semibold text-[var(--stad-ink)]">{mode.title}<span className={cn(layout === "beeld" && "@max-3xl:hidden")}>.</span></span> <span className={cn(layout === "beeld" && "@max-3xl:hidden")}>{mode.intro}</span></p>}
        <h2 className="max-w-[60ch] text-xl font-semibold leading-snug">{stem}</h2>
      </header>
      {layout === "beeld" && (
        <div className="grid gap-5">
          {source && <div className={sheet}>{source}</div>}
          <div className={cn(column, stage && (pair ? "@3xl:grid-cols-[2fr_1fr]" : "@3xl:grid-cols-[3fr_2fr]"))}>
            {stage && <section className={cn(open, "min-w-0 content-start gap-5 @3xl:grid", pair && "@3xl:grid-cols-2")}>{stage}</section>}
            <section className="min-w-0 @max-3xl:contents">{stage && head(mode?.work, "@max-3xl:hidden")}{work}</section>
          </div>
        </div>
      )}
      {layout === "bord" && <div className="grid gap-5">{sourceBox}{stageBox}{workBox}</div>}
      {layout === "kamer" && (
        <div className={cn(column, stage && "@3xl:grid-cols-[2fr_3fr] @3xl:grid-rows-[auto_1fr]")}>
          {sourceBox}
          {stage && <section className="min-w-0 @max-3xl:contents @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @3xl:self-stretch"><div className="top-4 @max-3xl:contents @3xl:sticky">{head("Uitkomst")}<div className={cn(open, "gap-5 @3xl:grid")}>{stage}</div></div></section>}
          <section className="min-w-0 @max-3xl:contents">{head(mode?.work)}{work}</section>
        </div>
      )}
      {(layout === "dossier" || layout === "plan") && (
        <div className={cn("grid items-start gap-6", (source || stage) && "@4xl:grid-cols-2")}>
          {(source || stage) && <div className="top-4 grid min-w-0 gap-5 @4xl:sticky">{sourceBox}{stageBox}</div>}
          {workBox}
        </div>
      )}
      {(layout === "tijdlijn" || layout === "gesprek") && <div className="mx-auto grid max-w-3xl gap-5">{sourceBox}{stageBox}{workBox}</div>}
      {credit && <p className={cn("mt-4 text-sm @3xl:hidden", SOFT)}>{credit}</p>}
    </article>
  );
}
