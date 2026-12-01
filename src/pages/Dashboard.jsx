import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Check, CircleDashed, Eye, EyeOff, Package, Palette, Sparkles } from "lucide-react";
import PageHeader from "../components/panel/PageHeader";
import AreaChart from "../components/charts/AreaChart";
import Sparkline from "../components/charts/Sparkline";
import Delta from "../components/charts/Delta";
import { HBars, StackBar } from "../components/charts/Bars";
import { Button } from "../components/ui/Button";
import { Badge, EmptyState, Segmented, Skeleton } from "../components/ui/Misc";
import { UrlPill } from "../components/ui/UrlPill";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { orders, USING_MOCK } from "../api";
import { BRAND } from "../config/brand";
import { formatDateTime, greeting, money, number, plural } from "../lib/format";

const RANGES = [
  { value: 7, label: "7 días" },
  { value: 30, label: "30 días" },
  { value: 90, label: "90 días" },
];
const METRICS = [
  { value: "sales", label: "Ventas" },
  { value: "orders", label: "Pedidos" },
];
const VIEWS = [
  { value: "chart", label: "Gráfico" },
  { value: "table", label: "Tabla" },
];

const oneDecimal = (n) => n.toLocaleString("es-AR", { maximumFractionDigits: 1 });
const compact = (v) => (v >= 1_000_000 ? `${oneDecimal(v / 1_000_000)} M` : v >= 1000 ? `${oneDecimal(v / 1000)} mil` : String(Math.round(v)));
const salesTick = (v) => (v === 0 ? "$0" : `$${compact(v)}`);
const countTick = (v) => String(Math.round(v));

function Tile({ label, value, now, prev, goodWhenUp, spark, hero, days }) {
  return (
    <article className={`tile card ${hero ? "tile--hero" : ""}`}>
      <div className="tile__top">
        <span className="tile__label">{label}</span>
        {goodWhenUp === undefined ? null : <Delta now={now} prev={prev} goodWhenUp={goodWhenUp} />}
      </div>
      <div className="tile__value">{value}</div>
      <div className="tile__foot">
        <span className="tiny muted">{goodWhenUp === undefined ? "En el período" : `vs. ${days} días anteriores`}</span>
        {spark ? <Sparkline values={spark} width={hero ? 150 : 96} height={hero ? 42 : 32} /> : null}
      </div>
    </article>
  );
}

function SetupChecklist({ store }) {
  const items = [
    { done: !!store.logo, label: "Subí tu logo", to: "/panel/tienda", icon: Sparkles },
    { done: !!store.banner, label: "Agregá un banner", to: "/panel/tienda", icon: Palette },
    { done: !!store.published, label: "Publicá tu tienda", to: "/panel/tienda", icon: Eye },
  ];
  const left = items.filter((i) => !i.done);
  if (!left.length) return null;
  const pct = Math.round(((items.length - left.length) / items.length) * 100);
  return (
    <section className="card card--pad checklist">
      <div className="card__head" style={{ marginBottom: 12 }}>
        <div>
          <h2 className="card__title">Terminá de armar tu tienda</h2>
          <p className="card__sub">{pct}% completo</p>
        </div>
      </div>
      <div className="progress" style={{ marginBottom: 14 }}><span style={{ width: `${pct}%` }} /></div>
      <ul className="checklist__list">
        {items.map((i) => (
          <li key={i.label}>
            <Link to={i.to} className={i.done ? "is-done" : ""}>
              <span className="checklist__mark">{i.done ? <Check size={13} strokeWidth={3} /> : <CircleDashed size={15} />}</span>
              <span>{i.label}</span>
              {!i.done ? <ArrowRight size={15} /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { store, setDemoOrders } = useStore();
  const toast = useToast();
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState("sales");
  const [view, setView] = useState("chart");
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => { document.title = `Resumen — ${BRAND.name}`; }, []);

  useEffect(() => {
    let alive = true;
    setBusy(true);
    orders.stats(days)
      .then((s) => { if (alive) setStats(s); })
      .catch((e) => alive && toast.error(e.message || "No pudimos cargar las métricas."))
      .finally(() => alive && setBusy(false));
    return () => { alive = false; };
  }, [days, store.demoOrders, toast]);

  const toggleDemo = async (on) => {
    setToggling(true);
    try { await setDemoOrders(on); } catch (e) { toast.error(e.message || "No pudimos cambiar los datos de ejemplo."); } finally { setToggling(false); }
  };

  const first = user.name.split(" ")[0];
  const k = stats?.kpis;
  const p = stats?.previous;
  const series = stats?.series;

  // Todo lo que se le pasa a un gráfico va memorizado: así no se vuelve a dibujar cuando cambia algo que no le afecta
  const chartData = useMemo(() => (series || []).map((s) => ({ date: s.date, value: metric === "sales" ? s.sales : s.orders })), [series, metric]);
  const salesSpark = useMemo(() => (series || []).map((s) => s.sales), [series]);
  const ordersSpark = useMemo(() => (series || []).map((s) => s.orders), [series]);
  const ticketSpark = useMemo(() => (series || []).map((s) => (s.orders ? s.sales / s.orders : 0)), [series]);
  const topItems = useMemo(() => (stats?.topProducts || []).map((t) => ({ label: t.name, value: t.sales, display: money(t.sales), sub: plural(t.qty, "unidad", "unidades") })), [stats]);
  const statusSegments = useMemo(() => [
    { label: "Reservados", value: stats?.status.reservado || 0, color: "var(--chart-1)" },
    { label: "Nuevos, sin atender", value: stats?.status.nuevo || 0, color: "var(--chart-2)" },
  ], [stats]);

  return (
    <div className="page">
      <PageHeader
        eyebrow={store.name}
        title={`${greeting()}, ${first}`}
        subtitle="Así viene tu tienda."
        actions={<UrlPill slug={store.slug} copy open />}
      />

      {store.demoOrders ? (
        <div className="banner">
          <Sparkles size={16} />
          <span><strong>Estás viendo datos de ejemplo.</strong> Cuando lleguen pedidos reales, van a aparecer acá.</span>
          <Button size="sm" variant="secondary" icon={EyeOff} onClick={() => toggleDemo(false)} loading={toggling}>Ocultar ejemplos</Button>
        </div>
      ) : null}

      <SetupChecklist store={store} />

      {stats && !stats.hasOrders ? (
        <section className="card">
          <EmptyState
            icon={BarChart3}
            title="Todavía no recibiste pedidos"
            action={USING_MOCK ? <Button variant="secondary" icon={Eye} onClick={() => toggleDemo(true)} loading={toggling}>Ver con datos de ejemplo</Button> : null}
          >
            Cuando un cliente haga un pedido en tu tienda, vas a ver acá las ventas, los productos más pedidos y cómo evoluciona tu negocio.
          </EmptyState>
        </section>
      ) : (
        <>
          <div className="filterbar">
            <span className="filterbar__label">Período</span>
            <Segmented value={days} onChange={setDays} options={RANGES} label="Período" />
          </div>

          <div className={`kpis ${busy && stats ? "is-busy" : ""}`}>
            {!stats ? (
              [0, 1, 2].map((i) => <div key={i} className={`card tile ${i === 0 ? "tile--hero" : ""}`}><Skeleton h={86} /></div>)
            ) : (
              <>
                <Tile hero label="Ventas" value={money(k.sales)} now={k.sales} prev={p.sales} goodWhenUp spark={salesSpark} days={days} />
                <Tile label="Pedidos" value={number(k.orders)} now={k.orders} prev={p.orders} goodWhenUp spark={ordersSpark} days={days} />
                <Tile label="Ticket promedio" value={money(k.avgTicket)} now={k.avgTicket} prev={p.avgTicket} goodWhenUp spark={ticketSpark} days={days} />
              </>
            )}
          </div>

          <div className="grid2">
            <section className="card card--pad">
              <div className="card__head">
                <div>
                  <h2 className="card__title">{metric === "sales" ? "Ventas por día" : "Pedidos por día"}</h2>
                  <p className="card__sub">Últimos {days} días</p>
                </div>
                <span className="row row--wrap" style={{ "--gap": "8px", justifyContent: "flex-end" }}>
                  <Segmented value={metric} onChange={setMetric} options={METRICS} label="Qué mostrar" />
                  <Segmented value={view} onChange={setView} options={VIEWS} label="Cómo mostrarlo" />
                </span>
              </div>
              {!stats ? <Skeleton h={270} /> : view === "chart" ? (
                <AreaChart data={chartData} name={metric === "sales" ? "Ventas" : "Pedidos"} format={metric === "sales" ? money : number} tickFormat={metric === "sales" ? salesTick : countTick} integer={metric === "orders"} busy={busy} />
              ) : (
                <div className={`tablewrap ${busy ? "is-busy" : ""}`}>
                  <table className="datatable">
                    <thead><tr><th>Día</th><th>Pedidos</th><th>Ventas</th></tr></thead>
                    <tbody>
                      {[...series].reverse().map((s) => (
                        <tr key={s.date}><td>{new Date(s.date).toLocaleDateString("es-AR", { weekday: "short", day: "2-digit", month: "short" })}</td><td>{number(s.orders)}</td><td>{money(s.sales)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card card--pad">
              <div className="card__head"><div><h2 className="card__title">Estado de los pedidos</h2><p className="card__sub">{stats ? plural(k.orders, "pedido", "pedidos") : "—"} en el período</p></div></div>
              {!stats ? <Skeleton h={120} /> : (
                <StackBar segments={statusSegments} />
              )}
              <p className="small muted" style={{ marginTop: 16 }}>Un pedido pasa a «reservado» cuando el equipo lo confirma y lo prepara.</p>
            </section>
          </div>

          <div className="grid2 grid2--rev">
            <section className="card card--pad">
              <div className="card__head"><div><h2 className="card__title">Productos más vendidos</h2><p className="card__sub">Por monto vendido</p></div></div>
              {!stats ? <Skeleton h={190} /> : stats.topProducts.length ? (
                <HBars items={topItems} />
              ) : <p className="muted small">Todavía no hay ventas en este período.</p>}
            </section>

            <section className="card card--pad">
              <div className="card__head">
                <div><h2 className="card__title">Últimos pedidos</h2><p className="card__sub">Los más recientes de tu tienda</p></div>
                <Button to="/panel/pedidos" variant="ghost" size="sm" iconRight={ArrowRight}>Ver todos</Button>
              </div>
              {!stats ? <Skeleton h={190} /> : (
                <ul className="recent">
                  {stats.recent.map((o) => (
                    <li key={o.id}>
                      <Link to={`/panel/pedidos?pedido=${o.numero}`} className="recent__row">
                        <span className="recent__icon"><Package size={16} /></span>
                        <span className="recent__main">
                          <strong className="truncate">#{o.numero} · {o.customerName}</strong>
                          <span className="small muted">{formatDateTime(o.createdAt)} · {o.city}</span>
                        </span>
                        <span className="recent__side">
                          <strong className="tnum">{money(o.total)}</strong>
                          <Badge tone={o.status === "nuevo" ? "accent" : "ok"}>{o.status === "nuevo" ? "Nuevo" : "Reservado"}</Badge>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
