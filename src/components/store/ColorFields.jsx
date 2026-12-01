import { memo, useEffect, useId, useState } from "react";
import { Check, Wand2 } from "lucide-react";
import { fixForWhiteText, isHex, normalizeHex, readability } from "../../lib/color";
import { Button } from "../ui/Button";

const NO_COLORS = [];
export const PRESET_ACCENT = ["#0f4c3a", "#1f6f5c", "#2c6be0", "#6d3fd1", "#b83280", "#c93b3b", "#c2410c", "#111111"];
export const PRESET_ACCENT_2 = ["#f9c803", "#7bc8a4", "#ff7a4d", "#f687b3", "#63b3ed", "#a78bfa", "#fbbf24", "#3d3d3d"];

function Swatches({ colors, value, onPick, label }) {
  if (!colors.length) return null;
  return (
    <div className="swatches" role="group" aria-label={label}>
      {colors.map((c) => {
        const on = normalizeHex(c) === normalizeHex(value);
        return (
          <button key={c} type="button" className={`swatches__btn ${on ? "is-on" : ""}`} style={{ "--c": c }} onClick={() => onPick(c)} aria-label={`Usar ${c}`} aria-pressed={on}>
            {on ? <Check size={14} strokeWidth={3} /> : null}
          </button>
        );
      })}
    </div>
  );
}

// Un color: selector nativo + campo hexadecimal. Si el texto no es válido todavía, no pisa el valor anterior.
function ColorInput({ value, onChange, label, id }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);

  const commit = (v) => {
    setText(v);
    const withHash = v.startsWith("#") ? v : `#${v}`;
    if (isHex(withHash) && (withHash.length === 7 || withHash.length === 4)) onChange(normalizeHex(withHash));
  };

  return (
    <div className="colorinput">
      <label className="colorinput__well" style={{ background: value }} title="Elegir color">
        <input type="color" value={normalizeHex(value)} onChange={(e) => onChange(e.target.value.toLowerCase())} aria-label={`${label}: selector de color`} />
      </label>
      <input
        id={id}
        className="input mono"
        value={text}
        onChange={(e) => commit(e.target.value.trim())}
        onBlur={() => setText(value)}
        maxLength={7}
        spellCheck={false}
        autoCapitalize="none"
        aria-label={`${label}: código hexadecimal`}
      />
    </div>
  );
}

// Color principal (con control de contraste) y color secundario, más los colores sugeridos del logo
function ColorFields({ accent, accent2, onChange, logoColors = NO_COLORS }) {
  const idA = useId();
  const idB = useId();
  const r = readability(accent);

  return (
    <div className="colorfields">
      <div className="field">
        <label className="field__label" htmlFor={idA}><span>Color principal</span></label>
        <ColorInput id={idA} value={accent} onChange={(v) => onChange({ accent: v, accent2 })} label="Color principal" />
        <div className={`contrast ${r.ok ? "is-ok" : "is-bad"}`} role="status">
          <span className="contrast__demo" style={{ background: accent }}>Aa</span>
          <span className="contrast__text">
            <strong>{r.ok ? r.label : "Texto blanco difícil de leer"}</strong>
            <small>Contraste {r.ratio.toFixed(1)}:1 con texto blanco{r.ok ? ` · ${r.level}` : ""}</small>
          </span>
          {!r.ok ? <Button size="sm" variant="secondary" icon={Wand2} onClick={() => onChange({ accent: fixForWhiteText(accent), accent2 })}>Oscurecer</Button> : null}
        </div>
        {logoColors.length ? <><span className="swatches__label">Colores de tu logo</span><Swatches colors={logoColors} value={accent} onPick={(c) => onChange({ accent: c, accent2 })} label="Colores del logo para el color principal" /></> : null}
        <span className="swatches__label">Sugeridos</span>
        <Swatches colors={PRESET_ACCENT} value={accent} onPick={(c) => onChange({ accent: c, accent2 })} label="Colores sugeridos para el color principal" />
      </div>

      <div className="field">
        <label className="field__label" htmlFor={idB}><span>Color secundario</span></label>
        <ColorInput id={idB} value={accent2} onChange={(v) => onChange({ accent, accent2: v })} label="Color secundario" />
        <div className="field__hint">Se mezcla con el principal en botones y detalles.</div>
        {logoColors.length ? <><span className="swatches__label">Colores de tu logo</span><Swatches colors={logoColors} value={accent2} onPick={(c) => onChange({ accent, accent2: c })} label="Colores del logo para el color secundario" /></> : null}
        <span className="swatches__label">Sugeridos</span>
        <Swatches colors={PRESET_ACCENT_2} value={accent2} onPick={(c) => onChange({ accent, accent2: c })} label="Colores sugeridos para el color secundario" />
      </div>
    </div>
  );
}

export default memo(ColorFields);
