import { useState } from "react";
import { ArrowRight, BadgeCheck, BarChart3, Bell, ChevronDown, Lock, Palette, ShieldCheck, Smartphone, Tag, TrendingUp, Type, Upload } from "lucide-react";
import { Reveal } from "../ui/Reveal";
import { Button } from "../ui/Button";
import { BRAND } from "../../config/brand";
import { readability } from "../../lib/color";
import { money } from "../../lib/format";
import SubdomainDemo from "./SubdomainDemo";

/* ─── Cómo funciona ───────────────────────────────────────────────────────── */
function StepAccount() {
  return (
    <div className="mini mini--form" aria-hidden="true">
      <span className="mini__label">Email</span>
      <span className="mini__field">tu@correo.com</span>
      <span className="mini__label">Contraseña</span>
      <span className="mini__field">••••••••••</span>
      <span className="mini__btn">Crear cuenta</span>
    </div>
  );
}
function StepDesign() {
  return (
    <div className="mini mini--design" aria-hidden="true">
      <div className="mini__drop"><Upload size={16} /> logo.png</div>
      <div className="mini__swatches"><i style={{ background: "#1f6f5c" }} /><i style={{ background: "#7bc8a4" }} /><i style={{ background: "#ff7a4d" }} /><i style={{ background: "#111" }} /></div>
      <div className="mini__tiers"><b>Precio 1</b><b className="is-on">Precio 2</b><b>Precio 3</b></div>
    </div>
  );
}
function StepPublish() {
  return (
    <div className="mini mini--publish" aria-hidden="true">
      <span className="mini__live"><i /> En línea</span>
      <span className="mini__url"><Lock size={12} /> lunahogar.{BRAND.domain}</span>
      <span className="mini__order"><Bell size={14} /> Nuevo pedido · {money(48300)}</span>
    </div>
  );
}

export function HowItWorks() {
  const steps = [
    { n: "01", title: "Creá tu cuenta", text: "Registrate con tu email. Te lleva un minuto y no necesitás conocimientos técnicos.", visual: <StepAccount /> },
    { n: "02", title: "Personalizá tu tienda", text: "Elegí el nombre, subí tu logo y tu banner, definí los colores y cuánto querés ganar sobre el costo. Ves los cambios en vivo.", visual: <StepDesign /> },
    { n: "03", title: "Publicá y empezá a vender", text: "Tu tienda queda online en tu subdominio y cada pedido llega al sistema con el nombre de tu marca.", visual: <StepPublish /> },
  ];
  return (
    <section id="como-funciona" className="section">
      <div className="container">
        <Reveal className="section__head">
          <span className="eyebrow">Cómo funciona</span>
          <h2 className="display section__title">Tres pasos y <em>tu tienda está online.</em></h2>
          <p className="lead">Sin cargar productos ni armar nada desde cero: usás el catálogo de {BRAND.catalogOwner} y le ponés tu identidad.</p>
        </Reveal>
        <ol className="steps">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 110} className="step">
              <span className="step__n">{s.n}</span>
              <div className="step__visual">{s.visual}</div>
              <h3 className="h3">{s.title}</h3>
              <p className="muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="subdemo-wrap" delay={80}>
          <SubdomainDemo />
        </Reveal>
      </div>
    </section>
  );
}

/* ─── Qué incluye (bento) ─────────────────────────────────────────────────── */
function BentoUrl() {
  const rows = [
    { slug: "lunahogar", live: true },
    { slug: "techzona", live: true },
    { slug: "dulcerincon", live: false },
  ];
  return (
    <div className="bento__visual bento__visual--url" aria-hidden="true">
      {rows.map((r) => (
        <div key={r.slug} className="urlrow">
          <span className="url-pill">
            <Lock size={13} className="url-pill__lock" />
            <span className="truncate"><span style={{ color: "var(--ink-4)" }}>https://</span><strong>{r.slug}</strong><span style={{ color: "var(--ink-3)" }}>.{BRAND.domain}</span></span>
          </span>
          {r.live ? <span className="badge badge--ok badge--live"><span className="badge__dot" /> En línea</span> : <span className="badge badge--warn">Borrador</span>}
        </div>
      ))}
    </div>
  );
}
function BentoColors() {
  const swatches = ["#0f4c3a", "#1f6f5c", "#f9c803", "#ff7a4d"].map((c) => ({ c, r: readability(c) }));
  return (
    <div className="bento__visual bento__visual--colors" aria-hidden="true">
      {swatches.map(({ c, r }) => (
        <div key={c} className="swatch">
          <span className="swatch__color" style={{ background: c }}><Type size={16} color="#fff" /></span>
          <span className="swatch__ratio tnum">{r.ratio.toFixed(1)}:1</span>
          <span className={`badge ${r.ok ? "badge--ok" : "badge--bad"}`}>{r.ok ? r.level : "Falla"}</span>
        </div>
      ))}
      <span className="swatch__caption">Contraste del texto blanco sobre cada color</span>
    </div>
  );
}
function BentoPrices() {
  return (
    <div className="bento__visual bento__visual--prices" aria-hidden="true">
      <div className="tiers">{["20%", "60%", "80%", "100%"].map((t) => <span key={t} className={t === "60%" ? "is-on" : ""}>{t}</span>)}<span className="tiers__own">Tu %</span></div>
      <div className="prices"><span>costo</span><i>+</i><b>60%</b><i>=</i><span>tu precio</span></div>
    </div>
  );
}
function BentoOrder() {
  return (
    <div className="bento__visual bento__visual--order" aria-hidden="true">
      <div className="orderrow">
        <span className="orderrow__no">#1042</span>
        <span className="orderrow__tag">Luna Hogar</span>
        <span className="badge badge--info">Nuevo</span>
        <span className="orderrow__total tnum">{money(48300)}</span>
      </div>
    </div>
  );
}
function BentoChart() {
  return (
    <svg className="bento__visual bento__visual--chart" viewBox="0 0 220 80" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="bc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14614b" stopOpacity=".35" /><stop offset="1" stopColor="#14614b" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M0 62 C20 58 30 48 50 50 S85 62 105 40 S150 26 170 30 S205 12 220 8 V80 H0Z" fill="url(#bc)" />
      <path d="M0 62 C20 58 30 48 50 50 S85 62 105 40 S150 26 170 30 S205 12 220 8" fill="none" stroke="#14614b" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="220" cy="8" r="3.6" fill="#ff7a4d" />
    </svg>
  );
}

export function Features() {
  const items = [
    { cls: "bento--a", icon: Lock, title: "Tu subdominio, al instante", text: `Tu tienda vive en tumarca.${BRAND.domain}. Elegís el nombre y te avisamos si está libre.`, visual: <BentoUrl /> },
    { cls: "bento--b", icon: Palette, title: "Colores que se leen bien", text: "Tomamos los colores de tu logo y verificamos el contraste, para que los botones y textos siempre se vean claros.", visual: <BentoColors /> },
    { cls: "bento--c", icon: Tag, title: "Precios a tu medida", text: "Elegí uno de los porcentajes de la lista (por ejemplo, 60% más sobre el costo) o poné el tuyo. Cada pedido llega con el precio al que realmente se vendió.", visual: <BentoPrices /> },
    { cls: "bento--d", icon: ShieldCheck, title: "Pedidos con tu marca", text: "Cada pedido llega al sistema identificado con el nombre de tu tienda.", visual: <BentoOrder /> },
    { cls: "bento--e", icon: BarChart3, title: "Métricas claras", text: "Pedidos, ventas y productos más pedidos, a un vistazo.", visual: <BentoChart /> },
  ];
  return (
    <section id="incluye" className="section section--tint">
      <div className="container">
        <Reveal className="section__head">
          <span className="eyebrow">Qué incluye</span>
          <h2 className="display section__title">Todo lo esencial, <em>ya resuelto.</em></h2>
          <p className="lead">Una tienda pensada para que te concentres en vender, no en configurar.</p>
        </Reveal>
        <div className="bento">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 70} className={`bento__card ${it.cls}`}>
              <div className="bento__top">
                <span className="bento__icon"><it.icon size={18} /></span>
                <h3 className="h4">{it.title}</h3>
              </div>
              <p className="muted small">{it.text}</p>
              {it.visual}
            </Reveal>
          ))}
        </div>
        <Reveal className="bento__strip" delay={120}>
          <span><Smartphone size={16} /> Se adapta al celular</span>
          <span><TrendingUp size={16} /> Métricas de tus pedidos</span>
          <span><BadgeCheck size={16} /> Mismo catálogo que {BRAND.catalogOwner}</span>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── Preguntas frecuentes ────────────────────────────────────────────────── */
const FAQ = [
  { q: "¿Necesito conocimientos técnicos?", a: "No. Elegís el nombre, subís tu logo y tu banner, definís los colores y publicás. Todo se hace desde el panel, viendo cómo queda en tiempo real." },
  { q: "¿Qué productos voy a vender?", a: `Tu tienda usa el catálogo de ${BRAND.catalogOwner}, así que no tenés que cargar productos ni mantener el stock al día.` },
  { q: "¿Cómo llegan los pedidos?", a: "Directo al sistema, identificados con el nombre de tu marca y con el precio al que realmente se vendió cada producto. En tu panel ves cada pedido, sus productos y los datos del cliente." },
  { q: "¿Puedo cambiar los precios?", a: "Sí. Tu precio es el costo del producto más un porcentaje: elegís uno de los precios de la lista (por ejemplo, 60% más) o escribís el tuyo, y lo cambiás cuando quieras." },
  { q: "¿Puedo cambiar el diseño después de publicar?", a: "Sí. El logo, el banner, los colores y el porcentaje de ganancia se pueden modificar en cualquier momento y se actualizan en tu tienda." },
  { q: "¿Puedo usar mi propio dominio?", a: `Por ahora tu tienda vive en un subdominio de ${BRAND.domain}. El dominio propio es algo que podemos sumar más adelante.` },
];

function FaqItem({ q, a, open, onToggle }) {
  return (
    <div className={`faq__item ${open ? "is-open" : ""}`}>
      <button type="button" className="faq__q" onClick={onToggle} aria-expanded={open}>
        <span>{q}</span>
        <ChevronDown size={20} />
      </button>
      <div className="faq__a"><div><p>{a}</p></div></div>
    </div>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="preguntas" className="section">
      <div className="container container--narrow">
        <Reveal className="section__head">
          <span className="eyebrow">Preguntas frecuentes</span>
          <h2 className="display section__title">Lo que <em>todos preguntan.</em></h2>
        </Reveal>
        <Reveal className="faq" delay={60}>
          {FAQ.map((f, i) => <FaqItem key={f.q} {...f} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="section section--tight">
      <div className="container">
        <Reveal className="cta">
          <div className="cta__glow" aria-hidden="true" />
          <h2 className="display cta__title">Tu marca merece <em>su propia tienda.</em></h2>
          <p className="cta__text">Creá tu cuenta, personalizá tu tienda y publicala hoy.</p>
          <Button to="/registro" variant="accent" size="lg" iconRight={ArrowRight}>Crear mi tienda</Button>
        </Reveal>
      </div>
    </section>
  );
}
