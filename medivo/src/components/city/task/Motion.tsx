"use client";

import { useId, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { kneeAngle, kneeText, motionText, seated, type Motion } from "./motions";
import { BTN_QUIET } from "./ui";

/** Alleen draaien; de standen komen als variabelen op het onderdeel zelf. Aan beide uiteinden even stil. */
const KEYFRAMES = "@keyframes stad-draai{0%,8%{transform:rotate(var(--van))}46%,58%{transform:rotate(var(--naar))}96%,100%{transform:rotate(var(--van))}}";
const HIP = { x: 64, y: 44 };
const THIGH = 54;

/** Been van opzij, kijkend naar rechts. Met `still` staat het stil in de begin- of eindstand. */
function Leg({ motion, still, playing, slow, marked }: { motion: Motion; still?: 0 | 1; playing: boolean; slow?: boolean; marked: boolean }) {
  const clip = `been${useId().replace(/[^a-z0-9]/gi, "")}`;
  const turn = ([from, to]: [number, number]): CSSProperties => still !== undefined
    ? { transform: `rotate(${still ? to : from}deg)`, transformOrigin: "0 0" }
    : { "--van": `${from}deg`, "--naar": `${to}deg`, transformOrigin: "0 0", animation: `stad-draai ${slow ? 6 : 2.5}s ease-in-out infinite`, animationPlayState: playing ? "running" : "paused" } as CSSProperties;
  const hip = turn([-motion.hip[0], -motion.hip[1]]);
  const knee = turn(motion.knee);
  return (
    <svg viewBox="-12 0 200 172" aria-hidden className="block h-auto w-full">
      {seated(motion) && <g fill="var(--stad-kade)"><rect x="30" y="57" width="70" height="8" rx="3" /><rect x="40" y="65" width="8" height="101" /><rect x="82" y="65" width="8" height="101" /></g>}
      <path d="M47 0H81V44a17 17 0 0 1-34 0Z" fill="var(--stad-water)" />
      <g transform={`translate(${HIP.x} ${HIP.y})`}>
        <g style={hip}>
          <g transform={`translate(0 ${THIGH})`}>
            <g style={knee}>
              <path d="M-6 47h12c1 5 5 6 13 8 5 1 7 4 7 8H-7Z" fill="var(--stad-ink)" />
              <path d="M-9 0H9C9 16 7 34 6 51H-6C-7 38-13 22-9 0Z" fill="#d6a07a" />
            </g>
          </g>
          <path d="M-14 0H14C14 20 11 38 9 54A9 9 0 0 1-9 54C-10 38-14 20-14 0Z" fill="#c98f69" />
          <path d="M-15 0A15 15 0 0 1 15 0L13 25H-14Z" fill="var(--stad-water-deep)" />
          <g transform={`translate(0 ${THIGH})`}>
            {marked && (
              // De kniehoek is het deel achter het bovenbeen dat ook achter het onderbeen ligt: twee halve schijven over elkaar.
              <>
                <clipPath id={clip}><path d="M0-25A25 25 0 0 0 0 25Z" /></clipPath>
                <g clipPath={`url(#${clip})`}><path d="M0-25A25 25 0 0 0 0 25Z" fill="var(--stad-coin)" fillOpacity="0.9" style={knee} /></g>
              </>
            )}
            <circle r="3.5" fill={marked ? "var(--stad-ink)" : "#a8704d"} />
          </g>
        </g>
      </g>
    </svg>
  );
}

interface FigureProps { motion: Motion; playing: boolean; reducedMotion: boolean; slow?: boolean; /** Pas na het oordeel: de hoek in de knie met getallen. */ marked?: boolean }

/** Eén beweging: een rustige lus, of zonder beweging de begin- en eindstand naast elkaar. */
export function MotionFigure({ motion, playing, reducedMotion, slow, marked = false }: FigureProps) {
  const text = motionText(motion);
  return (
    <span className="block">
      <span role="img" aria-label={text} className="block rounded-[8px] bg-[var(--stad-paper-2)] p-2">
        {reducedMotion ? (
          <span className="grid grid-cols-2 gap-2">
            {([0, 1] as const).map((still) => <span key={still} className="block"><Leg motion={motion} still={still} playing={false} marked={marked} /><span className="block text-center text-sm">{still ? "Eind" : "Begin"}{marked && <span className="block">{kneeAngle(motion.knee[still])} graden</span>}</span></span>)}
          </span>
        ) : <><style href="stad-beweging" precedence="default">{KEYFRAMES}</style><span className="mx-auto block max-w-64"><Leg motion={motion} playing={playing} slow={slow} marked={marked} /></span></>}
      </span>
      {marked && <span className="mt-1.5 block text-sm">{kneeText(motion)}</span>}
    </span>
  );
}

export function PauseButton({ playing, onToggle, className }: { playing: boolean; onToggle: () => void; className?: string }) {
  return <button type="button" className={cn(BTN_QUIET, className)} onClick={onToggle}>{playing ? "Zet beweging stil" : "Speel beweging af"}</button>;
}

/** Bij het herstel: de eigen keuze en de juiste beweging vertraagd naast elkaar, met de kniehoek gemarkeerd. */
export function MotionCompare({ pair, reducedMotion }: { pair: { title: string; motion: Motion }[]; reducedMotion: boolean }) {
  const [playing, setPlaying] = useState(true);
  return (
    <div>
      <div className={cn("grid max-w-3xl gap-4", reducedMotion ? "sm:grid-cols-2" : "grid-cols-2")}>
        {pair.map(({ title, motion }) => <figure key={motion.optionId} className="min-w-0"><figcaption className="mb-1.5 text-base font-semibold">{title}</figcaption><MotionFigure motion={motion} playing={playing} reducedMotion={reducedMotion} slow marked /></figure>)}
      </div>
      {!reducedMotion && <PauseButton playing={playing} onToggle={() => setPlaying(!playing)} className="mt-3" />}
    </div>
  );
}
