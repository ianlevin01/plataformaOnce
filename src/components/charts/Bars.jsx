import { memo } from "react";

// Barras horizontales de una sola serie: el valor va en la punta y la etiqueta queda fuera de la barra
export const HBars = memo(function HBars({ items }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="hbars">
      {items.map((it) => (
        <li key={it.label} className="hbars__row" tabIndex={0} data-tip={`${it.label} · ${it.display}${it.sub ? ` · ${it.sub}` : ""}`} aria-label={`${it.label}: ${it.display}${it.sub ? `, ${it.sub}` : ""}`}>
          <span className="hbars__label truncate">{it.label}</span>
          <span className="hbars__track">
            <i style={{ width: `calc((100% - 92px) * ${it.value / max})` }} />
            <b className="tnum">{it.display}</b>
          </span>
        </li>
      ))}
    </ul>
  );
});

// Una sola barra dividida en partes (con 2px de aire entre ellas) y una leyenda debajo
export const StackBar = memo(function StackBar({ segments }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const shown = segments.filter((s) => s.value > 0);
  return (
    <div className="stackbar">
      <div className="stackbar__bar" role="img" aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}>
        {total === 0 ? <i className="stackbar__empty" /> : shown.map((s) => (
          <i key={s.label} tabIndex={0} style={{ flexGrow: s.value, background: s.color }} data-tip={`${s.label} · ${s.value} (${Math.round((s.value / total) * 100)}%)`} />
        ))}
      </div>
      <ul className="stackbar__legend">
        {segments.map((s) => (
          <li key={s.label}>
            <span className="stackbar__key" style={{ background: s.color }} aria-hidden="true" />
            <span className="stackbar__name">{s.label}</span>
            <strong className="tnum">{s.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
});
