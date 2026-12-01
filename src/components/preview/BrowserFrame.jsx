import { Lock } from "lucide-react";
import { BRAND } from "../../config/brand";

// Marco de navegador (escritorio) o de teléfono (móvil) alrededor de la miniatura
export default function BrowserFrame({ slug, device = "desktop", children, className = "" }) {
  const host = `${slug || "tumarca"}.${BRAND.domain}`;
  if (device === "mobile") {
    return (
      <div className={`phone ${className}`}>
        <div className="phone__notch" aria-hidden="true" />
        <div className="phone__screen">{children}</div>
      </div>
    );
  }
  return (
    <div className={`browser ${className}`}>
      <div className="browser__bar">
        <span className="browser__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="browser__url"><Lock size={11} /> <span className="truncate">{host}</span></span>
        <span className="browser__spacer" />
      </div>
      <div className="browser__body">{children}</div>
    </div>
  );
}
