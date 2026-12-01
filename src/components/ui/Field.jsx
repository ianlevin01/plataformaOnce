import { useId, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";

// Etiqueta + control + ayuda/error. Pasa el id al control hijo con render-prop o con htmlFor.
export function Field({ label, hint, error, ok, action, id, children }) {
  const auto = useId();
  const fid = id || auto;
  return (
    <div className="field">
      {(label || action) && (
        <label className="field__label" htmlFor={fid}>
          <span>{label}</span>
          {action}
        </label>
      )}
      {typeof children === "function" ? children(fid) : children}
      {error ? (
        <div className="field__error" role="alert"><AlertCircle size={14} />{error}</div>
      ) : ok ? (
        <div className="field__ok"><CheckCircle2 size={14} />{ok}</div>
      ) : hint ? (
        <div className="field__hint">{hint}</div>
      ) : null}
    </div>
  );
}

export function Input({ error, className = "", ...props }) {
  return <input className={`input ${error ? "input--error" : ""} ${className}`} aria-invalid={error ? true : undefined} {...props} />;
}

export function PasswordInput({ error, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className={`input-group ${error ? "input-group--error" : ""}`}>
      <input className="input" type={show ? "text" : "password"} aria-invalid={error ? true : undefined} {...props} />
      <button
        type="button"
        className="btn btn--ghost btn--icon btn--sm"
        style={{ marginRight: 4 }}
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
