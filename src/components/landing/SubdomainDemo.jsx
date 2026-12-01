import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
import { BRAND } from "../../config/brand";
import { slugify } from "../../lib/subdomain";
import { store } from "../../api";

// Generador de subdominio interactivo: escribís tu marca y ves tu dirección y si está libre
export default function SubdomainDemo() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [state, setState] = useState({ status: "idle" }); // idle | checking | ok | taken | invalid
  const seq = useRef(0);
  const slug = slugify(text);

  useEffect(() => {
    if (!text.trim()) { setState({ status: "idle" }); return undefined; }
    const my = ++seq.current;
    setState({ status: "checking" });
    const t = setTimeout(async () => {
      let r;
      try { r = await store.checkSlug(slug); } catch { if (my === seq.current) setState({ status: "invalid", reason: "No pudimos verificar el nombre. Probá de nuevo." }); return; }
      if (my !== seq.current) return;
      if (r.available) setState({ status: "ok" });
      else if (r.suggestions.length || r.reason.includes("uso")) setState({ status: "taken", reason: r.reason, suggestions: r.suggestions });
      else setState({ status: "invalid", reason: r.reason });
    }, 380);
    return () => clearTimeout(t);
  }, [text, slug]);

  const go = () => navigate(`/registro${slug ? `?marca=${encodeURIComponent(text.trim())}` : ""}`);
  const examples = ["Luna Hogar", "Tech Zona", "Mi Casa Lista"];

  return (
    <div className="subdemo card card--glass">
      <div className="subdemo__head">
        <span className="eyebrow">Probalo ahora</span>
        <h3 className="h2">¿Cómo se va a llamar tu tienda?</h3>
        <p className="muted">Escribí el nombre de tu marca y mirá cómo queda tu dirección.</p>
      </div>

      <label className="subdemo__input" htmlFor="demo-marca">
        <input
          id="demo-marca"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nombre de tu marca"
          autoComplete="off"
          maxLength={40}
          onKeyDown={(e) => { if (e.key === "Enter" && state.status === "ok") go(); }}
        />
      </label>

      <div className="subdemo__url" aria-live="polite">
        <span className="subdemo__scheme">https://</span>
        <span className={`subdemo__slug ${slug ? "" : "is-empty"}`}>{slug || "tumarca"}</span>
        <span className="subdemo__domain">.{BRAND.domain}</span>
        <span className="subdemo__status">
          {state.status === "checking" ? <Spinner size={16} /> : null}
          {state.status === "ok" ? <span className="subdemo__ok"><CheckCircle2 size={17} /> Disponible</span> : null}
          {state.status === "taken" || state.status === "invalid" ? <span className="subdemo__bad"><XCircle size={17} /> No disponible</span> : null}
        </span>
      </div>

      <div className="subdemo__foot">
        {state.status === "taken" || state.status === "invalid" ? (
          <div className="subdemo__msg">
            <span className="muted small">{state.reason}</span>
            {state.suggestions?.length ? (
              <span className="row row--wrap" style={{ "--gap": "8px" }}>
                <span className="small muted">Probá con:</span>
                {state.suggestions.map((s) => (
                  <button key={s} type="button" className="suggest" onClick={() => setText(s)}>{s}</button>
                ))}
              </span>
            ) : null}
          </div>
        ) : state.status === "idle" ? (
          <div className="row row--wrap" style={{ "--gap": "8px" }}>
            <span className="small muted">Ejemplos:</span>
            {examples.map((e) => <button key={e} type="button" className="suggest" onClick={() => setText(e)}>{e}</button>)}
          </div>
        ) : <span />}
        <Button onClick={go} disabled={state.status !== "ok"} iconRight={ArrowRight}>Reservar mi subdominio</Button>
      </div>
    </div>
  );
}
