import { dark, light, type Kit } from "./kit";

/** Staand skelet, voetpunt (0,0), 44 hoog. Eén kleur per pad, dus klein in knopen. */
export function Skeleton({ k, hex = "#a9763f", s = 1 }: { k: Kit; hex?: string; s?: number }) {
  const bones = "M0-34V-17M-7-32H7M-7-32L-10-22L-8-13M7-32L11-24L9-15M-3.5-16L-4.5-8L-4 0H-7M3.5-16L4.5-8L4 0H7";
  const ribs = "M0-31C-5-32-6.5-29-5-27.5M0-28C-5-29-6.5-26-5-24.5M0-25C-4-26-5.5-23-4-22M0-31C5-32 6.5-29 5-27.5M0-28C5-29 6.5-26 5-24.5M0-25C4-26 5.5-23 4-22";
  return (
    <g transform={`scale(${k.m ? -s : s} ${s})`}>
      <path d={bones} stroke={dark(hex, 0.4)} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(1.1 .5)" />
      <path d={bones} stroke={hex} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={ribs} stroke={light(hex, 0.2)} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M-4.5-16C-5-20 5-20 4.5-16C3-14 1-15 0-14C-1-15-3-14-4.5-16Z" fill={hex} /><path d="M-4.8-39C-4.8-46 4.8-46 4.8-39C4.8-37 3.4-36.6 3-35V-33.6H-3V-35C-3.4-36.6-4.8-37-4.8-39Z" fill={light(hex, 0.15)} /><path d="M-2-38.5h0M2-38.5h0" stroke={dark(hex, 0.65)} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}
