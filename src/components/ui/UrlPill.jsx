import { useState } from "react";
import { Check, Copy, ExternalLink, Lock } from "lucide-react";
import { BRAND, storeUrl } from "../../config/brand";

// Muestra la dirección de la tienda: https://<marca>.oncepuntosmayorista.com
export function UrlPill({ slug, copy = false, open = false, placeholder = "tumarca" }) {
  const [done, setDone] = useState(false);
  const value = slug || placeholder;

  const onCopy = async () => {
    try { await navigator.clipboard.writeText(storeUrl(value)); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* sin permiso */ }
  };

  return (
    <span className="url-pill">
      <Lock size={13} className="url-pill__lock" aria-hidden="true" />
      <span className="truncate">
        <span style={{ color: "var(--ink-4)" }}>https://</span>
        <strong style={{ opacity: slug ? 1 : 0.45 }}>{value}</strong>
        <span style={{ color: "var(--ink-3)" }}>.{BRAND.domain}</span>
      </span>
      {copy ? (
        <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={onCopy} aria-label="Copiar dirección">
          {done ? <Check size={15} /> : <Copy size={15} />}
        </button>
      ) : null}
      {open ? (
        <a className="btn btn--ghost btn--icon btn--sm" href={storeUrl(value)} target="_blank" rel="noopener noreferrer" aria-label="Abrir la tienda">
          <ExternalLink size={15} />
        </a>
      ) : null}
    </span>
  );
}
