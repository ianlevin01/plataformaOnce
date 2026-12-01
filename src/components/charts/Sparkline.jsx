import { memo } from "react";

// Tendencia mínima para las tarjetas: línea gris y el punto actual con el color de la serie
function bucket(values, n) {
  if (values.length <= n) return values;
  const size = values.length / n;
  return Array.from({ length: n }, (_, i) => {
    const from = Math.floor(i * size);
    const to = Math.max(from + 1, Math.floor((i + 1) * size));
    return values.slice(from, to).reduce((s, v) => s + v, 0);
  });
}

function Sparkline({ values, width = 104, height = 34, points = 12 }) {
  const v = bucket(values, points);
  if (v.length < 2) return <svg width={width} height={height} aria-hidden="true" />;
  const pad = 5;
  const max = Math.max(...v);
  const min = Math.min(...v);
  const span = max - min || 1;
  const xy = v.map((val, i) => [pad + (i * (width - pad * 2)) / (v.length - 1), height - pad - ((val - min) / span) * (height - pad * 2)]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const [lx, ly] = xy[xy.length - 1];
  return (
    <svg className="spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={d} className="spark__line" />
      <circle cx={lx} cy={ly} r="4" className="spark__dot" />
    </svg>
  );
}

export default memo(Sparkline);
