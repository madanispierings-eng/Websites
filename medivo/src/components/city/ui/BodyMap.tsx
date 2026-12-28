"use client";

import { useMemo } from "react";
import type { ContentIndex } from "@/lib/city/content";
import { inScope } from "@/lib/city/selection";

const VIEW = "skelet.voor";

/** Aantikbaar skelet dat dezelfde gebiedsfilters bedient als de lijst ernaast. */
export function BodyMap({ content, scopes, regions, onToggle }: { content: ContentIndex; scopes: string[]; regions: { id: string; title: string }[]; onToggle: (regionId: string) => void }) {
  const media = content.media.get(VIEW);
  const groups = useMemo(() => {
    if (!media) return [];
    return regions.map((r) => ({
      ...r,
      paths: media.regions.flatMap((m) => {
        const t = content.targets.get(m.id);
        if (t?.regionId !== r.id) return [];
        return [{ id: m.id, d: m.polygons.map((p) => `M${p.map(([x, y]) => `${(x * media.width).toFixed(0)} ${(y * media.height).toFixed(0)}`).join("L")}Z`).join("") }];
      }),
    }));
  }, [media, content, regions]);
  if (!media) return null;
  return (
    <svg viewBox={`0 0 ${media.width} ${media.height}`} className="mx-auto block h-[300px] w-auto max-w-full" role="group" aria-label="Skelet, vooraanzicht. Tik een gebied aan om het te kiezen.">
      <image href={media.src} width={media.width} height={media.height} />
      {groups.map((g) => {
        const on = scopes.includes(g.id);
        return (
          <g key={g.id} role="button" tabIndex={0} aria-pressed={on} aria-label={g.title} className="cursor-pointer outline-none focus-visible:[&>path]:stroke-(--stad-ink)"
            onClick={() => onToggle(g.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(g.id); } }}>
            {g.paths.map((p) => {
              const part = !on && scopes.some((s) => inScope(content.targets.get(p.id)!, s));
              return <path key={p.id} d={p.d} fill={on || part ? "var(--stad-action)" : "transparent"} fillOpacity={0.62} stroke="transparent" strokeWidth={14} strokeLinejoin="round" />;
            })}
          </g>
        );
      })}
    </svg>
  );
}
