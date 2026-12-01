// Cliente HTTP real del backend (/api/plataforma). Tiene las mismas funciones que mock.js, así que las pantallas no cambian.
// Los errores del servidor vienen como { message, code }: se lanzan como Error con esos dos datos.
import { API_URL } from "./config";

const TOKEN_KEY = "mo_token";

// La sesión se guarda en el navegador. Si el almacenamiento no está disponible (modo privado, etc.), la sesión dura lo que dure la pestaña.
let memoryToken = null;
const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY) || memoryToken; } catch { return memoryToken; }
};
const setToken = (token) => {
  memoryToken = token || null;
  try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* sin almacenamiento */ }
};

function fail(message, code, status) {
  const e = new Error(message);
  e.code = code;
  if (status) e.status = status;
  return e;
}

async function request(method, path, { body, auth = true } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}/api/plataforma${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw fail("No pudimos conectar con el servidor. Revisá tu conexión y probá de nuevo.", "network");
  }

  let data = null;
  try { data = await res.json(); } catch { /* sin cuerpo JSON */ }

  if (!res.ok) {
    const e = fail(data?.message || "Algo salió mal. Probá de nuevo en un rato.", data?.code || "error", res.status);
    if (res.status === 401 && e.code === "unauthorized") setToken(null); // la sesión venció: se limpia
    throw e;
  }
  return data;
}

// ── Cuenta ──────────────────────────────────────────────────────────────────
export const auth = {
  async register({ name, email, password }) {
    const r = await request("POST", "/auth/register", { body: { name, email, password }, auth: false });
    setToken(r.token);
    return r.owner;
  },
  async login({ email, password }) {
    const r = await request("POST", "/auth/login", { body: { email, password }, auth: false });
    setToken(r.token);
    return r.owner;
  },
  // La cuenta de ejemplo existe solo en los datos de prueba
  async demoLogin() {
    throw fail("La cuenta de ejemplo no está disponible.", "unavailable");
  },
  // null si no hay sesión o venció; si no se pudo conectar, el error sube para que la pantalla no crea que cerraron la sesión
  async me() {
    if (!getToken()) return null;
    try {
      return await request("GET", "/me");
    } catch (e) {
      if (e.status === 401) return null;
      throw e;
    }
  },
  async logout() {
    setToken(null);
  },
  updateProfile({ name }) {
    return request("PATCH", "/me", { body: { name } });
  },
  async changePassword({ current, next }) {
    await request("POST", "/me/password", { body: { current, next } });
    return true;
  },
};

// ── Tienda ──────────────────────────────────────────────────────────────────
export const store = {
  // La tienda del usuario, o null si todavía no la creó
  get: () => request("GET", "/tienda"),
  async checkSlug(slug) {
    if (!slug) return { slug: "", available: false, reason: "Escribí el nombre de tu marca.", suggestions: [] };
    return request("GET", `/slug/${encodeURIComponent(slug)}`);
  },
  create: (data) => request("POST", "/tienda", { body: data }),
  // logo / banner: data URL = reemplazar, null = quitar, una URL (la actual) = dejar como está
  update: (patch) => request("PATCH", "/tienda", { body: patch }),
  async setDemoOrders() {
    throw fail("Los datos de ejemplo no están disponibles.", "unavailable");
  },
};

// ── Pedidos y métricas de la tienda ────────────────────────────────────────
export const orders = {
  // Los filtros de la pantalla se aplican en el navegador
  list: () => request("GET", "/pedidos"),
  stats: (days = 30) => request("GET", `/estadisticas?days=${encodeURIComponent(days)}`),
};

// ── Porcentajes de la lista de precios (price_config) ──────────────────────
export const pricing = {
  get: () => request("GET", "/precios", { auth: false }),
};
