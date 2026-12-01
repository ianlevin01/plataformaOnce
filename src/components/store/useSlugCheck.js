import { useEffect, useRef, useState } from "react";
import { store } from "../../api";
import { validateSlug } from "../../lib/subdomain";

const IDLE = { status: "idle", reason: "", suggestions: [] };

// Revisa en vivo si un subdominio es válido y está libre.
// status: idle | checking | ok | taken | invalid | error. `current` es el subdominio que ya es de la tienda (siempre válido).
export function useSlugCheck(slug, { current } = {}) {
  const [state, setState] = useState(IDLE);
  const seq = useRef(0);

  useEffect(() => {
    const my = ++seq.current;
    if (!slug) { setState(IDLE); return undefined; }
    if (current && slug === current) { setState({ status: "ok", reason: "", suggestions: [] }); return undefined; }

    const local = validateSlug(slug);
    if (!local.ok) { setState({ status: "invalid", reason: local.reason, suggestions: [] }); return undefined; }

    setState((s) => ({ ...s, status: "checking" }));
    const t = setTimeout(async () => {
      try {
        const r = await store.checkSlug(slug);
        if (my !== seq.current) return;
        if (r.available) setState({ status: "ok", reason: "", suggestions: [] });
        else setState({ status: r.reason.includes("uso") ? "taken" : "invalid", reason: r.reason, suggestions: r.suggestions });
      } catch {
        if (my === seq.current) setState({ status: "error", reason: "No pudimos verificar el nombre. Probá de nuevo.", suggestions: [] });
      }
    }, 350);
    return () => clearTimeout(t);
  }, [slug, current]);

  return state;
}
