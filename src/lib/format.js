const ars = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("es-AR");

export const money = (n) => ars.format(Number(n) || 0);
export const number = (n) => num.format(Number(n) || 0);

// 1.250.000 -> $1,25 M ; 48.300 -> $48,3 mil
export function moneyShort(n) {
  const v = Number(n) || 0;
  if (v >= 1_000_000) return `$${(v / 1_000_000).toLocaleString("es-AR", { maximumFractionDigits: 2 })} M`;
  if (v >= 10_000) return `$${(v / 1000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} mil`;
  return money(v);
}

export const formatDate = (d, opts = { day: "numeric", month: "short" }) =>
  new Date(d).toLocaleDateString("es-AR", opts).replace(".", "");

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("es-AR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", "");

export function relativeTime(d) {
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return "hace instantes";
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  if (diff < 86400 * 7) return `hace ${Math.floor(diff / 86400)} d`;
  return formatDate(d);
}

export const plural = (n, one, many) => `${number(n)} ${n === 1 ? one : many}`;

export function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "Buenas noches";
  if (h < 13) return "Buen día";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}

export const initials = (name) =>
  String(name || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "?";
