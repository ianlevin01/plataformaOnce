import { memo, useId, useRef, useState } from "react";
import { AlertCircle, ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { ACCEPTED, MAX_FILE_MB, formatBytes, prepareImage } from "../../lib/image";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";

const KINDS = {
  logo: { title: "Logo", hint: "PNG con fondo transparente, cuadrado o apaisado.", max: { maxWidth: 800, maxHeight: 800 }, aspect: undefined },
  banner: { title: "Banner", hint: "Recomendado 2048 × 768 px. Se recorta para llenar el ancho.", max: { maxWidth: 2048, maxHeight: 1024 }, aspect: "2048 / 768" },
};

// Zona para arrastrar o elegir una imagen. Devuelve la imagen ya optimizada como data URL.
function ImageDrop({ kind = "logo", value, onChange, label }) {
  const cfg = KINDS[kind];
  const id = useId();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState(null);

  const handle = async (file) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const img = await prepareImage(file, cfg.max);
      setMeta({ w: img.width, h: img.height, bytes: img.bytes, name: file.name });
      onChange(img.dataUrl, { width: img.width, height: img.height });
    } catch (e) {
      setError(e.message || "No pudimos usar esa imagen.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const onDrop = (e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files?.[0]); };
  const remove = () => { setMeta(null); setError(""); onChange(null, null); };
  const smallBanner = kind === "banner" && meta && meta.w < 1200;

  return (
    <div className="field">
      <div className="field__label"><span>{label || cfg.title}</span><span className="small muted" style={{ fontWeight: 500 }}>Opcional</span></div>
      <input ref={input} id={id} type="file" accept={ACCEPTED.join(",")} className="sr-only" onChange={(e) => handle(e.target.files?.[0])} />

      {value ? (
        <div className="drop drop--filled">
          <div className={`drop__preview drop__preview--${kind}`} style={{ aspectRatio: cfg.aspect }}>
            <img src={value} alt={`Vista de ${cfg.title.toLowerCase()}`} />
          </div>
          <div className="drop__meta">
            <span className="small muted truncate">{meta ? `${meta.name} · ${meta.w}×${meta.h} · ${formatBytes(meta.bytes)}` : "Imagen cargada"}</span>
            <span className="row" style={{ "--gap": "6px" }}>
              <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => input.current?.click()} loading={busy}>Cambiar</Button>
              <Button size="sm" variant="ghost" icon={Trash2} onClick={remove} aria-label={`Quitar ${cfg.title.toLowerCase()}`}>Quitar</Button>
            </span>
          </div>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={`drop drop--empty ${over ? "is-over" : ""} ${busy ? "is-busy" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <span className="drop__icon">{busy ? <Spinner size={20} /> : <ImagePlus size={22} />}</span>
          <span className="drop__title">{busy ? "Procesando…" : <>Arrastrá tu {cfg.title.toLowerCase()} o <u>elegí un archivo</u></>}</span>
          <span className="drop__hint">{cfg.hint} Hasta {MAX_FILE_MB} MB.</span>
        </label>
      )}

      {smallBanner ? <div className="field__hint" style={{ color: "var(--warn)" }}>La imagen es chica y puede verse borrosa en pantallas grandes.</div> : null}
      {error ? <div className="field__error" role="alert"><AlertCircle size={14} />{error}</div> : null}
    </div>
  );
}

export default memo(ImageDrop);
