import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { formatDate } from "../../lib/format";

const M = { top: 26, right: 22, bottom: 30, left: 48 };

// Paso "lindo" para el eje: 1, 2, 2.5, 5 × 10^n
function niceStep(max, ticks, integer) {
  const raw = Math.max(max, 1e-9) / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = nice * mag;
  return integer ? Math.max(1, Math.ceil(step)) : step;
}

// Curva suave que nunca se pasa de los datos (interpolación monótona, Fritsch–Carlson)
function monotonePath(pts) {
  const n = pts.length;
  if (!n) return "";
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  const dx = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
  const t = new Array(n);
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const x0 = pts[i][0], y0 = pts[i][1], x1 = pts[i + 1][0], y1 = pts[i + 1][1], h = dx[i] / 3;
    d += `C${x0 + h},${y0 + t[i] * h} ${x1 - h},${y1 - t[i + 1] * h} ${x1},${y1}`;
  }
  return d;
}

// Gráfico de área de una sola serie: línea de 2px, relleno tenue, cursor con valor y teclado.
// El cursor y la etiqueta se mueven escribiendo directo en el DOM (una vez por cuadro): mover el mouse NO vuelve a renderizar React.
function AreaChart({ data, name, format, tickFormat, integer = false, height = 270, busy = false }) {
  const wrap = useRef(null);
  const cursor = useRef(null);
  const dot = useRef(null);
  const tip = useRef(null);
  const tipDate = useRef(null);
  const tipValue = useRef(null);
  const tipName = useRef(null);
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const update = () => setWidth(Math.max(260, Math.round(el.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => {
    const n = data.length;
    const innerW = width - M.left - M.right;
    const innerH = height - M.top - M.bottom;
    const max = Math.max(0, ...data.map((d) => d.value));
    const step = niceStep(max, 4, integer);
    const top = step * 4;
    const x = (i) => M.left + (n > 1 ? (i * innerW) / (n - 1) : innerW / 2);
    const y = (v) => M.top + innerH - (v / top) * innerH;
    const pts = data.map((d, i) => [x(i), y(d.value)]);
    const line = monotonePath(pts);
    const base = M.top + innerH;
    const area = n ? `${line}L${pts[n - 1][0]},${base}L${pts[0][0]},${base}Z` : "";
    const ticks = [0, 1, 2, 3, 4].map((k) => ({ v: k * step, y: y(k * step) }));
    const count = Math.max(2, Math.min(7, Math.floor(innerW / 96)));
    const xt = n > 1 ? [...new Set(Array.from({ length: count }, (_, k) => Math.round((k * (n - 1)) / (count - 1))))] : [0];
    const peak = max > 0 ? data.findIndex((d) => d.value === max) : -1;
    return { n, innerW, innerH, x, y, line, area, ticks, xt, peak, base };
  }, [data, width, height, integer]);

  // Lo último que se dibujó, para que el pintado de cuadro lea valores actuales sin depender del render
  const latest = useRef({ geo, data, width, format, name });
  useLayoutEffect(() => { latest.current = { geo, data, width, format, name }; });

  const activeRef = useRef(null);
  const raf = useRef(0);

  const paint = useCallback(() => {
    raf.current = 0;
    const { geo: g, data: d, width: w, format: fmt, name: nm } = latest.current;
    const i = activeRef.current;
    const c = cursor.current, dt = dot.current, tp = tip.current;
    if (!c || !dt || !tp) return;
    if (i == null || !d[i]) { c.style.display = "none"; dt.style.display = "none"; tp.style.display = "none"; return; }
    const ax = g.x(i), ay = g.y(d[i].value);
    c.setAttribute("x1", ax); c.setAttribute("x2", ax); c.style.display = "";
    dt.setAttribute("cx", ax); dt.setAttribute("cy", ay); dt.style.display = "";
    tipDate.current.textContent = formatDate(d[i].date, { weekday: "short", day: "2-digit", month: "short" });
    tipValue.current.textContent = fmt(d[i].value);
    tipName.current.textContent = nm.toLowerCase();
    tp.style.left = `${Math.max(76, Math.min(w - 76, ax))}px`;
    tp.style.display = "";
  }, []);

  const show = useCallback((i) => {
    activeRef.current = i;
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  }, [paint]);

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left - M.left) / geo.innerW) * (geo.n - 1));
    const next = Math.max(0, Math.min(geo.n - 1, i));
    if (next !== activeRef.current) show(next);
  };

  const onKey = (e) => {
    const last = geo.n - 1;
    const cur = activeRef.current ?? last;
    const next = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    show(Math.max(0, Math.min(last, next)));
  };

  const total = data.reduce((s, d) => s + d.value, 0);
  const peakLabel = geo.peak >= 0 ? format(data[geo.peak].value) : "";
  const peakX = geo.peak >= 0 ? Math.max(M.left + 30, Math.min(width - M.right - 30, geo.x(geo.peak))) : 0;
  const lastI = geo.n - 1;

  return (
    <div
      ref={wrap}
      className={`chart ${busy ? "is-busy" : ""}`}
      style={{ height }}
      tabIndex={0}
      role="group"
      aria-label={`${name} por día. Total del período: ${format(total)}. Usá las flechas para recorrer los días.`}
      onKeyDown={onKey}
      onFocus={() => { if (activeRef.current == null) show(lastI); }}
      onBlur={() => show(null)}
    >
      <svg width={width} height={height} className="chart__svg" onPointerMove={onMove} onPointerLeave={() => show(null)} aria-hidden="true">
        <defs>
          <linearGradient id="chart-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--chart-1)" stopOpacity="0.16" />
            <stop offset="1" stopColor="var(--chart-1)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {geo.ticks.map((t) => (
          <g key={t.v}>
            <line x1={M.left} x2={width - M.right} y1={t.y} y2={t.y} className={t.v === 0 ? "chart__axis" : "chart__grid"} />
            <text x={M.left - 10} y={t.y + 4} textAnchor="end" className="chart__tick">{tickFormat(t.v)}</text>
          </g>
        ))}

        {geo.xt.map((i, k) => (
          <text key={i} x={geo.x(i)} y={height - 8} textAnchor={k === 0 && geo.xt.length > 1 ? "start" : k === geo.xt.length - 1 && geo.xt.length > 1 ? "end" : "middle"} className="chart__tick">
            {formatDate(data[i].date)}
          </text>
        ))}

        {geo.n > 0 ? (
          <g key={`${geo.n}-${total}`} className="chart__series">
            <path d={geo.area} fill="url(#chart-wash)" className="chart__area" />
            <path d={geo.line} className="chart__line" pathLength="1" />
          </g>
        ) : null}

        {geo.peak >= 0 ? (
          <g>
            <circle cx={geo.x(geo.peak)} cy={geo.y(data[geo.peak].value)} r="4" className="chart__dot" />
            <text x={peakX} y={geo.y(data[geo.peak].value) - 12} textAnchor="middle" className="chart__peak">{peakLabel}</text>
          </g>
        ) : null}
        {geo.n > 0 && lastI !== geo.peak ? <circle cx={geo.x(lastI)} cy={geo.y(data[lastI].value)} r="4" className="chart__dot" /> : null}

        {/* Cursor: se mueve por DOM, ver paint() */}
        <line ref={cursor} y1={M.top} y2={geo.base} className="chart__cursor" style={{ display: "none" }} />
        <circle ref={dot} r="5" className="chart__dot chart__dot--active" style={{ display: "none" }} />
      </svg>

      <div ref={tip} className="chart__tip" role="status" style={{ display: "none" }}>
        <span ref={tipDate} className="chart__tip-date" />
        <span className="chart__tip-row"><i /> <strong ref={tipValue} /> <span ref={tipName} /></span>
      </div>
    </div>
  );
}

export default memo(AreaChart);
