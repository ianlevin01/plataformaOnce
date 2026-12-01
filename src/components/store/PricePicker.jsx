import { memo, useRef } from "react";
import { AlertCircle } from "lucide-react";
import { BRAND } from "../../config/brand";
import { CUSTOM_MAX, CUSTOM_MIN, cleanPctInput, formatPct, isValidCustomPct } from "../../lib/pricing";

// Ganancia de la tienda sobre el costo: uno de los 5 precios de la lista (con su porcentaje real) o un porcentaje propio.
// `onChange` recibe un parche del formulario: { priceMode, tier, customPct }.
function PricePicker({ mode, tier, customPct, pcts, onChange }) {
  const input = useRef(null);
  const customOn = mode === "custom";
  const customBad = customOn && !isValidCustomPct(customPct);

  const pickCustom = () => {
    onChange({ priceMode: "custom", customPct: customPct || "40" });
    requestAnimationFrame(() => { input.current?.focus(); input.current?.select(); });
  };

  return (
    <div className="stack" style={{ "--gap": "12px" }}>
      <div className="pricepick" role="radiogroup" aria-label="Porcentaje de ganancia sobre el costo">
        {pcts.map((pct, i) => {
          const n = i + 1;
          const on = mode === "tier" && tier === n;
          return (
            <button key={n} type="button" role="radio" aria-checked={on} className={`pricepick__opt ${on ? "is-on" : ""}`} onClick={() => onChange({ priceMode: "tier", tier: n })}>
              <span className="pricepick__n">Precio {n}</span>
              <span className="pricepick__pct"><b>{formatPct(pct)}</b> más</span>
              <span className="pricepick__sub">sobre el costo</span>
            </button>
          );
        })}

        <div className={`pricepick__opt pricepick__opt--custom ${customOn ? "is-on" : ""}`}>
          <button type="button" role="radio" aria-checked={customOn} className="pricepick__n pricepick__pick" onClick={pickCustom}>Personalizado</button>
          <label className={`pricepick__field ${customBad ? "is-bad" : ""}`}>
            <input
              ref={input}
              value={customPct}
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ej: 45"
              maxLength={6}
              aria-label="Porcentaje personalizado sobre el costo"
              aria-invalid={customBad || undefined}
              onFocus={() => { if (!customOn) onChange({ priceMode: "custom" }); }}
              onChange={(e) => onChange({ priceMode: "custom", customPct: cleanPctInput(e.target.value) })}
            />
            <span>% más</span>
          </label>
          <span className="pricepick__sub">sobre el costo</span>
        </div>
      </div>

      {customBad ? <div className="field__error" role="alert"><AlertCircle size={14} />Escribí un porcentaje entre {CUSTOM_MIN} y {CUSTOM_MAX}.</div> : null}
      <p className="field__hint">
        El precio de tu tienda es el costo del producto más este porcentaje. Es el precio que ven tus clientes y el que queda registrado en cada pedido del sistema. Los precios 1 a 5 son los de la lista de {BRAND.catalogOwner}.
      </p>
    </div>
  );
}

export default memo(PricePicker);
