// Datos de la plataforma. El nombre es provisorio: se cambia acá y se actualiza en toda la app.
export const BRAND = {
  name: "Mayorista Online",
  // Nombre partido para el logotipo: "mayorista" + "online"
  wordmark: ["mayorista", "online"],
  tagline: "Tu tienda, con tu marca.",
  // Los usuarios publican en <subdominio>.<domain>
  domain: "oncepuntosmayorista.com",
  catalogOwner: "Oncepuntos",
};

export const storeUrl = (slug) => `https://${slug || "tumarca"}.${BRAND.domain}`;
export const storeHost = (slug) => `${slug || "tumarca"}.${BRAND.domain}`;
