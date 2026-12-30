const W = 560, H = 260, L = 44, R = 100, T = 16, B = 32;
const colors = ["#1760b5", "#b45309"];

export function LineChart({ title, unit, x, series }: { title: string; unit: string; x: string[]; series: { name: string; values: number[] }[] }) {
  const all = series.flatMap((s) => s.values), step = 10 * Math.max(1, Math.round((Math.max(...all) - Math.min(...all)) / 40));
  const lo = Math.floor(Math.min(...all) / step) * step, hi = Math.ceil(Math.max(...all) / step) * step;
  const px = (i: number) => L + (i / (x.length - 1)) * (W - L - R), py = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  return (
    <figure className="mt-6 max-w-2xl">
      <figcaption className="text-sm font-medium text-navy">{title} ({unit})</figcaption>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full min-w-[30rem]" role="img" aria-label={`${title}. ${series.map((s) => `${s.name}: ${s.values.map((v, i) => `${x[i]} ${v}`).join(", ")}`).join(". ")}`}>
          {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={py(t)} y2={py(t)} stroke="#e2e8f0" /><text x={L - 8} y={py(t) + 4} textAnchor="end" fontSize="12" fill="#526581">{t}</text></g>)}
          {x.map((l, i) => <text key={l} x={px(i)} y={H - 10} textAnchor="middle" fontSize="12" fill="#526581">{l}</text>)}
          {series.map((s, k) => (
            <g key={s.name}>
              <polyline points={s.values.map((v, i) => `${px(i)},${py(v)}`).join(" ")} fill="none" stroke={colors[k]} strokeWidth="2.5" strokeLinejoin="round" />
              {s.values.map((v, i) => <circle key={i} cx={px(i)} cy={py(v)} r="4" fill={colors[k]} stroke="#fff" strokeWidth="1.5" />)}
              <text x={W - R + 10} y={py(s.values.at(-1)!) + 4} fontSize="12.5" fontWeight="600" fill={colors[k]}>{s.name}</text>
            </g>
          ))}
        </svg>
      </div>
    </figure>
  );
}
