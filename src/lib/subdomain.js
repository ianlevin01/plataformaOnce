// Reglas del subdominio: <marca>.oncepuntosmayorista.com
export const SLUG_MIN = 3;
export const SLUG_MAX = 30;

// Nombres que no se pueden usar porque son del sistema o generan confusión
export const RESERVED = new Set([
  "www", "app", "api", "admin", "panel", "mail", "correo", "smtp", "ftp", "blog", "ayuda", "soporte",
  "tienda", "tiendas", "shop", "store", "login", "registro", "cuenta", "dashboard", "static", "assets",
  "oncepuntos", "oncepuntosmayorista", "once", "mayorista", "mayoristaonline", "gestionmayorista", "sistema", "test", "demo", "plataforma", "ingresar",
]);

// "Luna Hogar & Más" -> "luna-hogar-mas"
export function slugify(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " y ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
}

// Devuelve { ok, reason } con el motivo en castellano
export function validateSlug(slug) {
  const s = String(slug || "");
  if (!s) return { ok: false, reason: "Escribí el nombre de tu marca." };
  if (s.length < SLUG_MIN) return { ok: false, reason: `Mínimo ${SLUG_MIN} caracteres.` };
  if (s.length > SLUG_MAX) return { ok: false, reason: `Máximo ${SLUG_MAX} caracteres.` };
  if (!/^[a-z0-9-]+$/.test(s)) return { ok: false, reason: "Solo letras sin tilde, números y guiones." };
  if (s.startsWith("-") || s.endsWith("-")) return { ok: false, reason: "No puede empezar ni terminar con guion." };
  if (RESERVED.has(s)) return { ok: false, reason: "Ese nombre está reservado por el sistema." };
  return { ok: true, reason: "" };
}

// Alternativas cuando el nombre elegido no está disponible
export function suggestAlternatives(slug, taken = new Set()) {
  const base = slugify(slug).slice(0, SLUG_MAX - 7).replace(/-+$/g, "") || "mitienda";
  const candidates = [`${base}-online`, `tienda-${base}`, `${base}-shop`, `${base}1`, `${base}-ok`, `${base}-ar`];
  return candidates.filter((c) => validateSlug(c).ok && !taken.has(c)).slice(0, 3);
}
