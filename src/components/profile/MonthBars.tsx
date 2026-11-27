// Gráfico de barras del año: cuántos juegos terminó cada mes. SVG propio (sin
// librerías de gráficos): 12 barras con la altura proporcional al máximo.
type Props = { counts: number[]; labels: string[]; color?: string };

export function MonthBars({ counts, labels, color = "#ffc94a" }: Props) {
  const max = Math.max(1, ...counts);
  const w = 24;
  const gap = 10;
  const h = 120;
  const width = counts.length * (w + gap) - gap;
  return (
    <svg viewBox={`0 0 ${width} ${h + 24}`} className="w-full max-w-xl" role="img" aria-label={labels.map((l, i) => `${l}: ${counts[i]}`).join(", ")}>
      {counts.map((c, i) => {
        const bh = c === 0 ? 3 : Math.max(6, (c / max) * h);
        const x = i * (w + gap);
        return (
          <g key={i}>
            <rect x={x} y={h - bh} width={w} height={bh} rx={6} fill={c === 0 ? "#2c3654" : color} />
            {c > 0 ? (
              <text x={x + w / 2} y={h - bh - 6} textAnchor="middle" fontSize="12" fill="#eef1f8" fontWeight="700">
                {c}
              </text>
            ) : null}
            <text x={x + w / 2} y={h + 18} textAnchor="middle" fontSize="11" fill="#9aa3bd">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
