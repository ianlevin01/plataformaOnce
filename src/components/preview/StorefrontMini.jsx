import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Headphones, Lamp, Gift, Package, Speaker, Watch, Search, SlidersHorizontal, ShoppingBag, LogIn, MapPin, MessageCircle, Plus } from "lucide-react";
import { storeTheme } from "../../lib/color";
import { CATALOG } from "../../api/seed";
import { priceFromCost } from "../../lib/pricing";
import { money } from "../../lib/format";

// Miniatura de la tienda pública. Usa las mismas reglas de color que la web real (storeTheme),
// así lo que se ve acá es lo que van a ver los clientes.
const SIZES = { desktop: { w: 1120, h: 960, cols: 4, rows: 1 }, mobile: { w: 390, h: 840, cols: 2, rows: 2 } };
const ICONS = [Speaker, Lamp, Headphones, Gift, Watch, Package, Lamp, Gift];

function useFitScale(logicalWidth) {
  const ref = useRef(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setScale(Math.round((el.clientWidth / logicalWidth) * 1000) / 1000 || 0.4);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [logicalWidth]);
  return [ref, scale];
}

function StorefrontMini({ name = "Tu marca", logo, banner, accent = "#111111", accent2 = "#f9c803", pct = 60, device = "desktop" }) {
  const size = SIZES[device];
  const [ref, scale] = useFitScale(size.w);
  const items = useMemo(
    () => CATALOG.slice(0, size.cols * size.rows).map((p, i) => ({ ...p, price: priceFromCost(p.base, pct), Icon: ICONS[i % ICONS.length] })),
    [pct, size.cols, size.rows]
  );
  const theme = useMemo(() => storeTheme(accent, accent2), [accent, accent2]);

  return (
    <div ref={ref} className="sf-fit" style={{ height: size.h * scale }}>
      <div className={`sf sf--${device}`} style={{ ...theme, width: size.w, height: size.h, transform: `scale(${scale})` }}>
        {/* Barra superior */}
        <div className="sf__topbar">
          <span><MapPin size={13} /> Retiro y envíos a todo el país</span>
          {device === "desktop" ? <span><MessageCircle size={13} /> WhatsApp</span> : null}
        </div>

        {/* Encabezado */}
        <header className="sf__header">
          <div className="sf__logo">
            {logo ? <img src={logo} alt="" /> : <span className="sf__logo-mark">{(name || "T")[0]?.toUpperCase()}</span>}
            {!logo ? <span className="sf__logo-text">{name || "Tu marca"}</span> : null}
          </div>
          <div className="sf__actions">
            <span className="sf__ghost"><LogIn size={15} />{device === "desktop" ? " Ingresar" : ""}</span>
            <span className="sf__cart"><ShoppingBag size={15} />{device === "desktop" ? " Mi pedido" : ""}</span>
          </div>
        </header>

        {/* Banner */}
        <div className="sf__hero">
          {banner ? (
            <img key={banner} src={banner} alt="" />
          ) : (
            <div className="sf__hero-empty"><span>Tu banner va acá</span><small>Recomendado 2048 × 768</small></div>
          )}
        </div>

        {/* Buscador */}
        <div className="sf__filters">
          <span className="sf__search"><Search size={15} /> Buscar productos…</span>
          {device === "desktop" ? <span className="sf__chip">Todas las categorías</span> : null}
          <span className="sf__chip sf__chip--icon"><SlidersHorizontal size={14} /></span>
        </div>

        {/* Productos */}
        <div className="sf__grid" style={{ gridTemplateColumns: `repeat(${size.cols}, 1fr)` }}>
          {items.map((p) => (
            <article key={p.name} className="sf__card">
              <div className="sf__img"><p.Icon size={34} strokeWidth={1.5} /></div>
              <div className="sf__name">{p.name}</div>
              <div className="sf__price">{money(p.price)}</div>
              <span className="sf__add"><Plus size={14} /> Agregar</span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

// Se vuelve a dibujar solo cuando cambia algo que se ve (nombre, imágenes, colores, porcentaje, dispositivo)
export default memo(StorefrontMini);
