// Capa de datos de PRUEBA: guarda todo en localStorage y simula la latencia de un servidor.
// Tiene la misma forma que el backend real va a tener, así que las pantallas no cambian al reemplazarla.
// ⚠ Las contraseñas se guardan con un hash trivial: esto es solo para desarrollo.
import { generateOrders, makeLogoSvg, makeBannerSvg, TAKEN_SLUGS } from "./seed";
import { slugify, validateSlug, suggestAlternatives } from "../lib/subdomain";
import { DEFAULT_PCTS, defaultPricing, isValidCustomPct, parsePct, pctOf } from "../lib/pricing";

const KEYS = { users: "mo_users", session: "mo_session", stores: "mo_stores" };
const delay = (min = 220, max = 520) => new Promise((r) => setTimeout(r, min + Math.random() * (max - min)));

const read = (key, fallback) => {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { fail("No hay espacio para guardar los datos. Probá con imágenes más livianas.", "storage_full"); }
};
const hash = (s) => btoa(unescape(encodeURIComponent(s)));
const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

const fail = (message, code = "error") => { const e = new Error(message); e.code = code; throw e; };
const publicUser = (u) => (u ? { id: u.id, name: u.name, email: u.email, createdAt: u.createdAt } : null);

function currentUserRecord() {
  const s = read(KEYS.session, null);
  if (!s) return null;
  return read(KEYS.users, []).find((u) => u.id === s.userId) || null;
}

function requireUser() {
  const u = currentUserRecord();
  if (!u) fail("Tu sesión venció. Ingresá de nuevo.", "unauthorized");
  return u;
}

// ── Cuenta demo (para ver el panel con datos) ──────────────────────────────
const DEMO = { email: "demo@mayorista.online", password: "demo1234", name: "Lucía Demo" };

function ensureDemo() {
  const users = read(KEYS.users, []);
  let demo = users.find((u) => u.email === DEMO.email);
  if (!demo) {
    demo = { id: "usr_demo", name: DEMO.name, email: DEMO.email, pass: hash(DEMO.password), createdAt: new Date(Date.now() - 40 * 86400000).toISOString() };
    users.push(demo);
    write(KEYS.users, users);
  }
  const stores = read(KEYS.stores, {});
  if (!stores[demo.id]) {
    const accent = "#1F6F5C", accent2 = "#7BC8A4";
    stores[demo.id] = {
      id: "sto_demo", ownerId: demo.id, name: "Luna Hogar", slug: "luna-hogar",
      logo: makeLogoSvg("Luna Hogar", accent), banner: makeBannerSvg(accent, accent2, "Luna Hogar"),
      accent, accent2, pricing: { mode: "tier", tier: 2 }, published: true, demoOrders: true,
      createdAt: new Date(Date.now() - 38 * 86400000).toISOString(),
    };
    write(KEYS.stores, stores);
  }
  return demo;
}

// ── Autenticación ───────────────────────────────────────────────────────────
export const auth = {
  async register({ name, email, password }) {
    await delay();
    const users = read(KEYS.users, []);
    const mail = String(email || "").trim().toLowerCase();
    if (users.some((u) => u.email === mail)) fail("Ya existe una cuenta con ese email.", "email_taken");
    const user = { id: uid("usr"), name: String(name).trim(), email: mail, pass: hash(password), createdAt: new Date().toISOString() };
    write(KEYS.users, [...users, user]);
    write(KEYS.session, { userId: user.id });
    return publicUser(user);
  },
  async login({ email, password }) {
    await delay();
    ensureDemo();
    const mail = String(email || "").trim().toLowerCase();
    const user = read(KEYS.users, []).find((u) => u.email === mail);
    if (!user || user.pass !== hash(password)) fail("El email o la contraseña no son correctos.", "bad_credentials");
    write(KEYS.session, { userId: user.id });
    return publicUser(user);
  },
  async demoLogin() {
    await delay(300, 600);
    const demo = ensureDemo();
    write(KEYS.session, { userId: demo.id });
    return publicUser(demo);
  },
  async me() {
    await delay(120, 260);
    return publicUser(currentUserRecord());
  },
  async logout() {
    localStorage.removeItem(KEYS.session);
  },
  async updateProfile({ name }) {
    await delay();
    const user = requireUser();
    const users = read(KEYS.users, []).map((u) => (u.id === user.id ? { ...u, name: String(name).trim() } : u));
    write(KEYS.users, users);
    return publicUser(users.find((u) => u.id === user.id));
  },
  async changePassword({ current, next }) {
    await delay();
    const user = requireUser();
    if (user.pass !== hash(current)) fail("La contraseña actual no es correcta.", "bad_credentials");
    write(KEYS.users, read(KEYS.users, []).map((u) => (u.id === user.id ? { ...u, pass: hash(next) } : u)));
    return true;
  },
};

// ── Tienda ──────────────────────────────────────────────────────────────────
// Las tiendas guardadas antes de existir `pricing` tenían un nivel suelto (priceTier): se convierten al leerlas
const withPricing = (st) => (st && !st.pricing ? { ...st, pricing: { mode: "tier", tier: st.priceTier || 2 } } : st);

// Valida y normaliza lo que llega del formulario: { mode: "tier", tier } | { mode: "custom", pct }
function cleanPricing(p) {
  if (!p || p.mode === "tier") {
    const tier = Number(p?.tier) || defaultPricing().tier;
    if (tier < 1 || tier > 5) fail("Elegí uno de los precios 1 a 5.", "bad_pricing");
    return { mode: "tier", tier };
  }
  if (!isValidCustomPct(p.pct)) fail("El porcentaje personalizado tiene que estar entre 1 y 500.", "bad_pricing");
  return { mode: "custom", pct: Math.round(parsePct(p.pct) * 100) / 100 };
}

function takenSlugs(exceptOwnerId) {
  const mine = Object.values(read(KEYS.stores, {})).filter((s) => s.ownerId !== exceptOwnerId).map((s) => s.slug);
  return new Set([...TAKEN_SLUGS, ...mine]);
}

export const store = {
  async get() {
    await delay(150, 320);
    const user = requireUser();
    return withPricing(read(KEYS.stores, {})[user.id]) || null;
  },
  // Disponibilidad de un subdominio
  async checkSlug(slug) {
    await delay(260, 520);
    const user = currentUserRecord();
    const s = slugify(slug);
    const valid = validateSlug(s);
    if (!valid.ok) return { slug: s, available: false, reason: valid.reason, suggestions: [] };
    const taken = takenSlugs(user?.id);
    if (taken.has(s)) return { slug: s, available: false, reason: "Ese subdominio ya está en uso.", suggestions: suggestAlternatives(s, taken) };
    return { slug: s, available: true, reason: "", suggestions: [] };
  },
  async create(data) {
    await delay(500, 800);
    const user = requireUser();
    const stores = read(KEYS.stores, {});
    if (stores[user.id]) fail("Ya tenés una tienda creada.", "store_exists");
    const check = await store.checkSlug(data.slug);
    if (!check.available) fail(check.reason || "Ese subdominio no está disponible.", "slug_taken");
    const created = {
      id: uid("sto"), ownerId: user.id, name: data.name.trim(), slug: check.slug,
      logo: data.logo || null, banner: data.banner || null,
      accent: data.accent, accent2: data.accent2, pricing: cleanPricing(data.pricing),
      published: !!data.published, demoOrders: false, createdAt: new Date().toISOString(),
    };
    stores[user.id] = created;
    write(KEYS.stores, stores);
    return created;
  },
  async update(patch) {
    await delay(350, 650);
    const user = requireUser();
    const stores = read(KEYS.stores, {});
    const current = stores[user.id];
    if (!current) fail("Todavía no creaste tu tienda.", "no_store");
    if (patch.slug && patch.slug !== current.slug) {
      const check = await store.checkSlug(patch.slug);
      if (!check.available) fail(check.reason || "Ese subdominio no está disponible.", "slug_taken");
      patch = { ...patch, slug: check.slug };
    }
    if (patch.pricing) patch = { ...patch, pricing: cleanPricing(patch.pricing) };
    stores[user.id] = { ...withPricing(current), ...patch };
    write(KEYS.stores, stores);
    return stores[user.id];
  },
  async setDemoOrders(on) {
    return store.update({ demoOrders: !!on });
  },
};

// ── Pedidos y métricas ──────────────────────────────────────────────────────
// Generar 90 días de pedidos es trabajo pesado: se hace una vez por tienda y nivel de precio, no en cada consulta
const ordersCache = new Map();
function ordersFor(st) {
  if (!st || !st.demoOrders) return [];
  const pct = pctOf(withPricing(st).pricing);
  const key = `${st.id}|${st.slug}|${pct}`;
  let list = ordersCache.get(key);
  if (!list) {
    // Cada pedido lleva el precio al que se vendió (costo + el porcentaje de la tienda): es el que debe quedar registrado en el sistema
    list = generateOrders(st.slug + st.id, pct, 90);
    ordersCache.set(key, list);
    if (ordersCache.size > 6) ordersCache.delete(ordersCache.keys().next().value);
  }
  return list;
}

function withinDays(orders, from, to) {
  return orders.filter((o) => { const t = new Date(o.createdAt).getTime(); return t >= from && t < to; });
}
function summarize(list) {
  const sales = list.reduce((s, o) => s + o.total, 0);
  return { orders: list.length, sales, avgTicket: list.length ? sales / list.length : 0, pending: list.filter((o) => o.status === "nuevo").length };
}

export const orders = {
  async list({ q = "", status = "todos" } = {}) {
    await delay(220, 480);
    const user = requireUser();
    const st = read(KEYS.stores, {})[user.id];
    let list = ordersFor(st);
    if (status !== "todos") list = list.filter((o) => o.status === status);
    const term = q.trim().toLowerCase();
    if (term) list = list.filter((o) => String(o.numero).includes(term) || o.customerName.toLowerCase().includes(term) || o.city.toLowerCase().includes(term));
    return list;
  },
  async stats(days = 30) {
    await delay(260, 560);
    const user = requireUser();
    const st = read(KEYS.stores, {})[user.id];
    const all = ordersFor(st);
    // Un punto por día (día local), de hace `days - 1` días hasta hoy
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const series = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      series.push({ date: d.toISOString(), key: dayKeyLocal(d), orders: 0, sales: 0 });
    }
    const from = new Date(series[0].date).getTime();
    const to = Date.now() + 1;
    const prevFrom = from - days * 86400000;
    const current = withinDays(all, from, to);
    const previous = withinDays(all, prevFrom, from);

    const bucket = new Map(series.map((p) => [p.key, p]));
    for (const o of current) {
      const p = bucket.get(dayKeyLocal(o.createdAt));
      if (p) { p.orders += 1; p.sales += o.total; }
    }

    const products = new Map();
    for (const o of current) for (const it of o.items) {
      const p = products.get(it.name) || { name: it.name, qty: 0, sales: 0 };
      p.qty += it.qty; p.sales += it.qty * it.price; products.set(it.name, p);
    }
    const top = [...products.values()].sort((a, b) => b.sales - a.sales).slice(0, 5);

    return {
      days,
      kpis: summarize(current),
      previous: summarize(previous),
      series: series.map(({ date, orders: n, sales }) => ({ date, orders: n, sales })),
      topProducts: top,
      status: { nuevo: current.filter((o) => o.status === "nuevo").length, reservado: current.filter((o) => o.status === "reservado").length },
      recent: all.slice(0, 6),
      hasOrders: all.length > 0,
    };
  },
};

function dayKeyLocal(d) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}

// Porcentajes de la lista de precios (price_config.pct_1…pct_5). Con el backend real: GET público de solo lectura.
export const pricing = {
  async get() {
    await delay(60, 160);
    return { pcts: DEFAULT_PCTS };
  },
};

export const DEMO_CREDENTIALS = { email: DEMO.email, password: DEMO.password };
