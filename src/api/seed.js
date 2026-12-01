// Datos de ejemplo para la capa de prueba. Todo esto se reemplaza por el backend real.

import { priceFromCost } from "../lib/pricing";

// `base` es el COSTO del producto; el precio de venta de cada tienda es costo + su porcentaje (ver lib/pricing.js)
export const CATALOG = [
  { name: "Set x2 bolas 6.5cm decoradas", base: 780 },
  { name: "Parlante bluetooth portátil", base: 8500 },
  { name: "Cesto de basura automático 12L", base: 38000 },
  { name: "Luces led cálidas x100", base: 2400 },
  { name: "Cortina árbol 3m multicolor", base: 6900 },
  { name: "Auricular inalámbrico con estuche", base: 9800 },
  { name: "Organizador apilable 3 niveles", base: 5200 },
  { name: "Termo acero inoxidable 1L", base: 11900 },
  { name: "Lámpara de escritorio recargable", base: 7400 },
  { name: "Mochila urbana impermeable", base: 15200 },
  { name: "Set de cuchillos de cocina x6", base: 6300 },
  { name: "Reflector solar 100W", base: 18500 },
  { name: "Ventilador de techo retráctil", base: 42000 },
  { name: "Papa con escalera luces 120cm", base: 69000 },
];

const FIRST = ["Camila", "Lucas", "Valentina", "Mateo", "Sofía", "Joaquín", "Martina", "Bruno", "Julieta", "Tomás", "Agustina", "Facundo", "Rocío", "Nicolás", "Florencia", "Santiago", "Lucía", "Ignacio", "Paula", "Gonzalo"];
const LAST = ["Fernández", "Gómez", "Rodríguez", "López", "Martínez", "Pérez", "Sánchez", "Romero", "Díaz", "Álvarez", "Torres", "Ruiz", "Acosta", "Benítez", "Medina", "Herrera"];
const CITIES = ["Palermo", "Quilmes", "La Plata", "Rosario", "Córdoba", "Mendoza", "Morón", "Lanús", "San Isidro", "Tigre", "Bahía Blanca", "Mar del Plata"];

// Generador pseudoaleatorio con semilla: los mismos datos para la misma tienda
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rnd() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];

export function generateOrders(seedKey, pct = 60, days = 90) {
  const rnd = mulberry32(hashString(seedKey));
  const orders = [];
  const now = Date.now();
  let numero = 1000;

  for (let d = days - 1; d >= 0; d--) {
    const day = new Date(now - d * 86400000);
    const dow = day.getDay();
    const growth = 0.7 + ((days - d) / days) * 1.9; // crece con el tiempo
    const weekend = dow === 0 ? 0.55 : dow === 6 ? 0.75 : 1;
    const lambda = growth * weekend;
    // Poisson simple
    let n = 0; let p = 1; const L = Math.exp(-lambda);
    do { n++; p *= rnd(); } while (p > L);
    n -= 1;

    for (let i = 0; i < n; i++) {
      const hour = 9 + Math.floor(rnd() * 13);
      const minute = Math.floor(rnd() * 60);
      const created = new Date(day); created.setHours(hour, minute, Math.floor(rnd() * 60), 0);
      if (created.getTime() > now) continue;

      const itemCount = 1 + Math.floor(rnd() * 5);
      const used = new Set();
      const items = [];
      for (let k = 0; k < itemCount; k++) {
        const prod = pick(rnd, CATALOG);
        if (used.has(prod.name)) continue;
        used.add(prod.name);
        const qty = prod.base > 20000 ? 1 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 8);
        items.push({ name: prod.name, qty, price: priceFromCost(prod.base, pct) });
      }
      const total = items.reduce((s, it) => s + it.qty * it.price, 0);
      const first = pick(rnd, FIRST);
      const age = (now - created.getTime()) / 86400000;
      const status = age > 2.5 ? (rnd() < 0.85 ? "reservado" : "nuevo") : rnd() < 0.3 ? "reservado" : "nuevo";
      orders.push({
        id: `ord_${numero}`,
        numero: ++numero,
        createdAt: created.toISOString(),
        customerName: `${first} ${pick(rnd, LAST)}`,
        customerPhone: `+54 9 11 ${3000 + Math.floor(rnd() * 6999)}-${1000 + Math.floor(rnd() * 8999)}`,
        city: pick(rnd, CITIES),
        items,
        total,
        status,
      });
    }
  }
  return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// ── Logo y banner de ejemplo (SVG) para la tienda de la cuenta demo ─────────
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const toDataUrl = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export function makeLogoSvg(name, color = "#1F6F5C") {
  const letter = esc((name || "T").trim()[0]?.toUpperCase() || "T");
  return toDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="${color}"/><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><text x="60" y="78" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="58" font-weight="600" fill="#fff">${letter}</text></svg>`
  );
}

export function makeBannerSvg(accent = "#1F6F5C", accent2 = "#7BC8A4", name = "Tu tienda") {
  return toDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 768" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${accent2}"/></linearGradient></defs><rect width="2048" height="768" fill="url(#g)"/><circle cx="1650" cy="380" r="420" fill="rgba(255,255,255,.12)"/><circle cx="1790" cy="250" r="220" fill="rgba(255,255,255,.12)"/><text x="140" y="360" font-family="Georgia, serif" font-size="120" font-weight="600" fill="#fff">${esc(name)}</text><text x="144" y="450" font-family="Arial, sans-serif" font-size="46" fill="rgba(255,255,255,.85)">Todo lo que buscás, al mejor precio.</text></svg>`
  );
}

// Subdominios que ya existen en el sistema (además de las tiendas creadas en este navegador)
export const TAKEN_SLUGS = ["masxmenos", "techzona", "lunahogar", "dulcerincon", "casabella", "todohogar", "mundoregalo"];
