// Precio de una tienda = costo + un porcentaje (igual que el motor de precios del sistema: costo × (1 + pct / 100)).
// Ese porcentaje puede ser uno de los 5 niveles de la lista de Oncepuntos (price_config.pct_1…pct_5) o uno personalizado. En la lista de Oncepuntos se llaman Precio 1 … Precio 5.

export const TIER_COUNT = 5;
export const CUSTOM_MIN = 1;
export const CUSTOM_MAX = 500;

// ⚠ Valores de EJEMPLO mientras no haya backend: los reales son price_config.pct_1…pct_5 y se editan en Configuración.
// Cuando se conecte la API, `pricing.get()` los reemplaza (ver PricingContext).
export const DEFAULT_PCTS = [20, 60, 80, 100, 130];

export const defaultPricing = () => ({ mode: "tier", tier: 2 });

// "35" · "35,5" · "35.5" → 35.5 ; vacío o inválido → NaN
export const parsePct = (v) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return String(v ?? "").trim() === "" ? NaN : n;
};

export const isValidCustomPct = (v) => {
  const n = parsePct(v);
  return Number.isFinite(n) && n >= CUSTOM_MIN && n <= CUSTOM_MAX;
};

// Se admite un solo separador decimal y hasta 2 decimales mientras se escribe
export const cleanPctInput = (v) => {
  const s = String(v ?? "").replace(",", ".").replace(/[^0-9.]/g, "");
  const [int, ...rest] = s.split(".");
  return (rest.length ? `${int}.${rest.join("").slice(0, 2)}` : int).slice(0, 6);
};

// Porcentaje efectivo de una configuración { mode, tier, pct }
export function pctOf(pricing, pcts = DEFAULT_PCTS) {
  if (!pricing) return pcts[1] ?? 0;
  if (pricing.mode === "custom") {
    const n = parsePct(pricing.pct);
    return Number.isFinite(n) ? n : 0;
  }
  return Number(pcts[(Number(pricing.tier) || 1) - 1] ?? 0);
}

// Mismo cálculo que hace el servidor con un porcentaje (tiendaPricing.js): costo + porcentaje, a centavos y hacia arriba a $10
export const priceFromCost = (cost, pct) => Math.ceil(Math.round(cost * (1 + pct / 100) * 100) / 100 / 10) * 10;

export const formatPct = (n) => `${Number(n).toLocaleString("es-AR", { maximumFractionDigits: 2 })}%`;

// "60% más sobre el costo · Precio 2"  /  "35% más sobre el costo · Personalizado"
export function describePricing(pricing, pcts = DEFAULT_PCTS) {
  const pct = formatPct(pctOf(pricing, pcts));
  return pricing?.mode === "custom" ? `${pct} más sobre el costo · Personalizado` : `${pct} más sobre el costo · Precio ${pricing?.tier || 1}`;
}

// Entre el formulario (campos sueltos, cómodos para comparar) y el objeto que se guarda
export const pricingToDraft = (pricing) => {
  const p = pricing || defaultPricing();
  return { priceMode: p.mode === "custom" ? "custom" : "tier", tier: p.tier || 2, customPct: p.mode === "custom" ? String(p.pct ?? "") : "" };
};

export const draftToPricing = (d) => (d.priceMode === "custom" ? { mode: "custom", pct: parsePct(d.customPct) } : { mode: "tier", tier: d.tier });
