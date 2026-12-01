import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

function useLock(open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
}

export function Drawer({ open, onClose, title, subtitle, children, footer }) {
  useLock(open, onClose);
  if (!open) return null;
  return createPortal(
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer__head">
          <div style={{ minWidth: 0 }}>
            <div className="h3 truncate">{title}</div>
            {subtitle ? <div className="small muted">{subtitle}</div> : null}
          </div>
          <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="drawer__body">{children}</div>
        {footer ? <div style={{ padding: "16px 24px", borderTop: "1px solid var(--line)" }}>{footer}</div> : null}
      </aside>
    </div>,
    document.body
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  useLock(open, onClose);
  if (!open) return null;
  return createPortal(
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="h2" style={{ marginBottom: 10 }}>{title}</div>
        <div className="stack" style={{ "--gap": "14px" }}>{children}</div>
        {footer ? <div className="row" style={{ justifyContent: "flex-end", marginTop: 24, "--gap": "10px" }}>{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}
