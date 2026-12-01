import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { pricing } from "../api";
import { DEFAULT_PCTS } from "../lib/pricing";

// Porcentajes de los 5 niveles de la lista de precios. Arrancan con valores por defecto y se actualizan
// cuando la API responde (en producción salen de price_config.pct_1…pct_5, así que si Oncepuntos los cambia, se ven acá).
const PricingCtx = createContext({ pcts: DEFAULT_PCTS });

export function PricingProvider({ children }) {
  const [pcts, setPcts] = useState(DEFAULT_PCTS);

  useEffect(() => {
    let alive = true;
    pricing.get()
      .then((r) => { if (alive && Array.isArray(r?.pcts) && r.pcts.length === DEFAULT_PCTS.length) setPcts(r.pcts.map(Number)); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const value = useMemo(() => ({ pcts }), [pcts]);
  return <PricingCtx.Provider value={value}>{children}</PricingCtx.Provider>;
}

export const usePricing = () => useContext(PricingCtx);
