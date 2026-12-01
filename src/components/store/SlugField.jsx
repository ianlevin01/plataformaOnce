import { memo, useId } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { BRAND } from "../../config/brand";
import { SLUG_MAX } from "../../lib/subdomain";
import { Spinner } from "../ui/Spinner";

// Lo que se escribe se normaliza al vuelo: minúsculas, espacios a guion, sin símbolos
export const cleanSlugInput = (v) =>
  String(v || "").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-{2,}/g, "-").slice(0, SLUG_MAX);

function SlugField({ value, onChange, check, label = "Dirección de tu tienda" }) {
  const id = useId();
  const { status, reason, suggestions } = check;
  const bad = status === "taken" || status === "invalid" || status === "error";

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}><span>{label}</span></label>
      <div className={`input-group ${bad ? "input-group--error" : ""}`}>
        <input
          id={id}
          className="input"
          value={value}
          onChange={(e) => onChange(cleanSlugInput(e.target.value))}
          placeholder="tumarca"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={SLUG_MAX}
          aria-invalid={bad || undefined}
        />
        <span className="input-group__addon input-group__addon--end">.{BRAND.domain}</span>
      </div>
      <div className="slugstatus" aria-live="polite">
        {status === "checking" ? <span className="field__hint slugstatus__row"><Spinner size={13} /> Verificando disponibilidad…</span> : null}
        {status === "ok" ? <span className="field__ok"><CheckCircle2 size={14} /> Disponible</span> : null}
        {bad ? <span className="field__error"><AlertCircle size={14} />{reason}</span> : null}
        {status === "idle" ? <span className="field__hint">Letras sin tilde, números y guiones. Entre 3 y {SLUG_MAX} caracteres.</span> : null}
      </div>
      {status === "taken" && suggestions.length ? (
        <div className="row row--wrap" style={{ "--gap": "8px" }}>
          <span className="small muted">Probá con:</span>
          {suggestions.map((s) => <button key={s} type="button" className="suggest" onClick={() => onChange(s)}>{s}</button>)}
        </div>
      ) : null}
    </div>
  );
}

export default memo(SlugField);
