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
}

const sheet = "min-w-0 rounded-[10px] bg-[var(--stad-paper-2)] p-4";

/** Het werkblad per spelvorm: zelfde stappen, eigen indeling. Kijkt naar de ruimte in het paneel, niet naar het venster. */
export function ModeFrame({ modeId, stem, source, stage, work }: Props) {
  const mode = modeId && MODES[modeId];
  const layout = mode?.layout ?? "bord";
  const head = (text: string | undefined) => mode && text && <h3 className={cn("mb-3 text-base font-semibold", SOFT)}>{text}</h3>;
  const sourceBox = source && <section className={sheet}>{head(mode?.source)}{source}</section>;
  const stageBox = stage && <section className="grid min-w-0 content-start gap-5">{stage}</section>;
  const workBox = <section className="min-w-0">{(layout !== "beeld" || stage) && head(mode?.work)}{work}</section>;
  return (
    <article className="@container min-w-0 text-base text-[var(--stad-ink)]">
      <header className="mb-5 grid gap-1">
        {mode && <p className={cn("text-sm", SOFT)}><span className="font-semibold text-[var(--stad-ink)]">{mode.title}.</span> {mode.intro}</p>}
        <h2 className="max-w-[60ch] text-xl font-semibold leading-snug">{stem}</h2>
      </header>
      {layout === "beeld" && (
        <div className="grid gap-5">
          {source && <div className={sheet}>{source}</div>}
          <div className={cn("grid items-start gap-6", stage && "@3xl:grid-cols-[3fr_2fr]")}>{stageBox}{workBox}</div>
        </div>
      )}
      {layout === "bord" && <div className="grid gap-5">{sourceBox}{stageBox}{workBox}</div>}
      {layout === "kamer" && (
        <div className="grid items-start gap-6 @3xl:grid-cols-[2fr_3fr] @3xl:grid-rows-[auto_1fr]">
          {sourceBox}
          <section className="min-w-0 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1"><div className="top-4 @3xl:sticky">{head("Uitkomst")}<div className="grid gap-5">{stage}</div></div></section>
          {workBox}
        </div>
      )}
      {(layout === "dossier" || layout === "plan") && (
        <div className={cn("grid items-start gap-6", (source || stage) && "@4xl:grid-cols-2")}>
          {(source || stage) && <div className="top-4 grid min-w-0 gap-5 @4xl:sticky">{sourceBox}{stageBox}</div>}
          {workBox}
        </div>
      )}
      {(layout === "tijdlijn" || layout === "gesprek") && <div className="mx-auto grid max-w-3xl gap-5">{sourceBox}{stageBox}{workBox}</div>}
    </article>
  );
}
