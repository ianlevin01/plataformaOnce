import { memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, MapPin, MessageCircle, Package, Phone, Search, X } from "lucide-react";
import PageHeader from "../components/panel/PageHeader";
import { Button } from "../components/ui/Button";
import { Drawer } from "../components/ui/Overlay";
import { Badge, EmptyState, Skeleton } from "../components/ui/Misc";
import { useToast } from "../components/ui/Toast";
import { useStore } from "../context/StoreContext";
import { orders as ordersApi, USING_MOCK } from "../api";
import { BRAND } from "../config/brand";
import { formatDateTime, money, number, plural } from "../lib/format";
import { useMediaQuery } from "../lib/hooks";

const PAGE = 25;
const FILTERS = [
  { value: "todos", label: "Todos" },
  { value: "nuevo", label: "Nuevos" },
  { value: "reservado", label: "Reservados" },
];

const statusBadge = (s) => (s === "nuevo" ? <Badge tone="accent">Nuevo</Badge> : <Badge tone="ok">Reservado</Badge>);
const itemCount = (o) => o.items.reduce((s, i) => s + i.qty, 0);
const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function OrderDetail({ order, store }) {
  const phoneDigits = order.customerPhone.replace(/\D/g, "");
  const text = encodeURIComponent(`Hola ${order.customerName.split(" ")[0]}, te escribimos de ${store.name} por tu pedido #${order.numero}.`);
  return (
    <div className="stack" style={{ "--gap": "22px" }}>
      <div className="row row--between row--wrap" style={{ "--gap": "8px" }}>
        {statusBadge(order.status)}
        <span className="small muted">{formatDateTime(order.createdAt)}</span>
      </div>

      <section className="detail">
        <h3 className="detail__title">Cliente</h3>
        <strong>{order.customerName}</strong>
        <span className="detail__line"><Phone size={14} /> {order.customerPhone}</span>
        <span className="detail__line"><MapPin size={14} /> {order.city}</span>
      </section>

      <section className="detail">
        <h3 className="detail__title">{plural(itemCount(order), "producto", "productos")}</h3>
        <ul className="lines">
          {order.items.map((it) => (
            <li key={it.name}>
              <span className="lines__name">{it.name}</span>
              <span className="lines__qty tnum">{it.qty} × {money(it.price)}</span>
              <strong className="tnum">{money(it.qty * it.price)}</strong>
            </li>
          ))}
        </ul>
        <div className="lines__total"><span>Total</span><strong className="tnum">{money(order.total)}</strong></div>
      </section>

      <p className="small muted">El pedido llegó al sistema identificado como <strong>{store.name}</strong>, con estos precios de venta.</p>
      <Button
        href={`https://wa.me/${phoneDigits}?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        variant="secondary"
        icon={MessageCircle}
        block
      >
        Escribir por WhatsApp
      </Button>
    </div>
  );
}

// Filas memorizadas: al escribir en el buscador solo se dibujan las que cambian
const OrderRow = memo(function OrderRow({ o, onOpen }) {
  return (
    <tr onClick={() => onOpen(o.numero)}>
      <td><button type="button" className="linkbtn tnum" onClick={(e) => { e.stopPropagation(); onOpen(o.numero); }}>#{o.numero}</button></td>
      <td className="muted tnum">{formatDateTime(o.createdAt)}</td>
      <td>{o.customerName}</td>
      <td className="muted">{o.city}</td>
      <td className="num tnum">{itemCount(o)}</td>
      <td className="num tnum"><strong>{money(o.total)}</strong></td>
      <td>{statusBadge(o.status)}</td>
      <td className="num"><Eye size={16} className="otable__eye" aria-hidden="true" /></td>
    </tr>
  );
});

const OrderCard = memo(function OrderCard({ o, onOpen }) {
  return (
    <li>
      <button type="button" className="ocard" onClick={() => onOpen(o.numero)}>
        <span className="ocard__top"><strong className="tnum">#{o.numero}</strong>{statusBadge(o.status)}</span>
        <span className="ocard__name">{o.customerName}</span>
        <span className="ocard__bottom small muted"><span>{formatDateTime(o.createdAt)} · {o.city}</span><strong className="tnum" style={{ color: "var(--ink)" }}>{money(o.total)}</strong></span>
      </button>
    </li>
  );
});

export default function Orders() {
  const { store } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [all, setAll] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("todos");
  const [limit, setLimit] = useState(PAGE);
  const narrow = useMediaQuery("(max-width: 820px)");

  useEffect(() => { document.title = `Pedidos — ${BRAND.name}`; }, []);

  useEffect(() => {
    let alive = true;
    setAll(null);
    ordersApi.list().then((l) => { if (alive) setAll(l); }).catch((e) => { if (alive) { setAll([]); toast.error(e.message || "No pudimos cargar los pedidos."); } });
    return () => { alive = false; };
  }, [store.demoOrders, toast]);

  const counts = useMemo(() => ({
    todos: all?.length || 0,
    nuevo: all?.filter((o) => o.status === "nuevo").length || 0,
    reservado: all?.filter((o) => o.status === "reservado").length || 0,
  }), [all]);

  // El texto de búsqueda de cada pedido se arma una sola vez, cuando llegan los datos (no en cada tecla)
  const indexed = useMemo(() => (all || []).map((o) => ({ o, hay: norm(`${o.numero} ${o.customerName} ${o.city}`) })), [all]);

  // El campo responde al instante; la lista se actualiza con prioridad menor
  const deferredQ = useDeferredValue(q);
  const filtered = useMemo(() => {
    const term = norm(deferredQ.trim());
    return indexed.filter(({ o, hay }) => (status === "todos" || o.status === status) && (!term || hay.includes(term))).map(({ o }) => o);
  }, [indexed, deferredQ, status]);

  useEffect(() => { setLimit(PAGE); }, [deferredQ, status]);

  const openNum = Number(params.get("pedido")) || null;
  const selected = openNum && all ? all.find((o) => o.numero === openNum) : null;
  const open = useCallback((n) => setParams(n ? { pedido: String(n) } : {}, { replace: true }), [setParams]);
  const visible = useMemo(() => filtered.slice(0, limit), [filtered, limit]);

  return (
    <div className="page">
      <PageHeader eyebrow={store.name} title="Pedidos" subtitle="Todos los pedidos que llegaron desde tu tienda." />

      <div className="toolbar">
        <label className="search">
          <Search size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por número, cliente o ciudad" aria-label="Buscar pedidos" />
          {q ? <button type="button" onClick={() => setQ("")} aria-label="Borrar búsqueda"><X size={15} /></button> : null}
        </label>
        <div className="chips" role="tablist" aria-label="Estado">
          {FILTERS.map((f) => (
            <button key={f.value} type="button" role="tab" aria-selected={status === f.value} className={`chip-btn ${status === f.value ? "is-active" : ""}`} onClick={() => setStatus(f.value)}>
              {f.label} <span className="tnum">{number(counts[f.value])}</span>
            </button>
          ))}
        </div>
      </div>

      {!all ? (
        <div className="card card--pad stack" style={{ "--gap": "14px" }}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} h={44} />)}</div>
      ) : !all.length ? (
        <section className="card">
          <EmptyState icon={Package} title="Todavía no hay pedidos">
            Cuando un cliente compre en tu tienda, el pedido aparece acá.{USING_MOCK ? " Mientras tanto, podés ver cómo se vería con datos de ejemplo desde el Resumen." : ""}
          </EmptyState>
        </section>
      ) : !filtered.length ? (
        <section className="card">
          <EmptyState icon={Search} title="No encontramos pedidos" action={<Button variant="secondary" onClick={() => { setQ(""); setStatus("todos"); }}>Quitar filtros</Button>}>
            Probá con otro número, nombre o ciudad.
          </EmptyState>
        </section>
      ) : (
        <>
          <section className="card tablecard">
            {narrow ? (
              <ul className="ocards">
                {visible.map((o) => <OrderCard key={o.id} o={o} onOpen={open} />)}
              </ul>
            ) : (
              <table className="otable">
                <thead>
                  <tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Ciudad</th><th className="num">Productos</th><th className="num">Total</th><th>Estado</th><th><span className="sr-only">Ver</span></th></tr>
                </thead>
                <tbody>
                  {visible.map((o) => <OrderRow key={o.id} o={o} onOpen={open} />)}
                </tbody>
              </table>
            )}
          </section>

          <div className="row row--between row--wrap" style={{ marginTop: 14 }}>
            <span className="small muted">Mostrando {visible.length} de {number(filtered.length)}</span>
            {filtered.length > limit ? <Button variant="secondary" onClick={() => setLimit((l) => l + PAGE)}>Ver más pedidos</Button> : null}
          </div>
        </>
      )}

      <Drawer open={!!selected} onClose={() => open(null)} title={selected ? `Pedido #${selected.numero}` : ""} subtitle={selected ? selected.customerName : ""}>
        {selected ? <OrderDetail order={selected} store={store} /> : null}
      </Drawer>
    </div>
  );
}
