import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, Bell, Check, PlayCircle, Tag } from "lucide-react";
import { Button } from "../ui/Button";
import BrowserFrame from "../preview/BrowserFrame";
import StorefrontMini from "../preview/StorefrontMini";
import { makeBannerSvg, makeLogoSvg } from "../../api/seed";
import { money } from "../../lib/format";
import { formatPct } from "../../lib/pricing";
import { useInView } from "../../lib/hooks";

const BRANDS = [
  { name: "Luna Hogar", slug: "lunahogar", accent: "#1f6f5c", accent2: "#7bc8a4", pct: 60, order: 48300 },
  { name: "Tech Zona", slug: "techzona", accent: "#111111", accent2: "#f9c803", pct: 80, order: 126900 },
  { name: "Dulce Rincón", slug: "dulcerincon", accent: "#b83280", accent2: "#f687b3", pct: 20, order: 31750 },
];

// Tienda que cambia de marca sola: muestra en dos segundos lo que hace la plataforma
function BrandShowcase() {
  const brands = useMemo(
    () => BRANDS.map((b) => ({ ...b, logo: makeLogoSvg(b.name, b.accent), banner: makeBannerSvg(b.accent, b.accent2, b.name) })),
    []
  );
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(brands[0].slug);
  const [pop, setPop] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref);
  const brand = brands[i];

  // La animación solo corre mientras el bloque se ve y la pestaña está activa
  useEffect(() => {
    if (!inView || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % brands.length), 5200);
    return () => clearInterval(id);
  }, [brands.length, inView]);

  // La dirección se "escribe" cada vez que cambia la marca
  useEffect(() => {
    const target = brands[i].slug;
    let n = 0;
    setTyped("");
    setPop(false);
    const t = setInterval(() => {
      n += 1;
      setTyped(target.slice(0, n));
      if (n >= target.length) clearInterval(t);
    }, 55);
    const p = setTimeout(() => setPop(true), 1100);
    return () => { clearInterval(t); clearTimeout(p); };
  }, [i, brands]);

  return (
    <div ref={ref} className={`showcase ${inView ? "" : "is-paused"}`} aria-label="Ejemplo de tienda que cambia de marca">
      <BrowserFrame slug={typed || " "}>
        {/* La tienda se vuelve a montar con un fundido en cada marca: sin transiciones por elemento */}
        <div key={brand.slug} className="swap">
          <StorefrontMini name={brand.name} logo={brand.logo} banner={brand.banner} accent={brand.accent} accent2={brand.accent2} pct={brand.pct} />
        </div>
      </BrowserFrame>

      <div className={`chip chip--order ${pop ? "is-in" : ""}`} style={{ "--c": brand.accent }}>
        <span className="chip__icon"><Bell size={15} /></span>
        <span>
          <strong>Nuevo pedido</strong>
          <small>{brand.name} · {money(brand.order)}</small>
        </span>
      </div>

      <div className="chip chip--color">
        <span className="chip__swatches"><i style={{ background: brand.accent }} /><i style={{ background: brand.accent2 }} /></span>
        <span><BadgeCheck size={14} /> Contraste verificado</span>
      </div>

      <div className="chip chip--tier"><Tag size={14} /> Tu ganancia <strong>{formatPct(brand.pct)}</strong> más</div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__grid" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <span className="pill pill--soft reveal is-in">
            <span className="pill__dot" /> Plataforma para emprendedores y revendedores
          </span>
          <h1 className="display hero__title reveal is-in" style={{ "--d": "80ms" }}>
            Vendé con tu propia marca. <em>Nosotros ponemos el catálogo.</em>
          </h1>
          <p className="lead hero__lead reveal is-in" style={{ "--d": "160ms" }}>
            Creá tu tienda online en minutos: elegí tu nombre, subí tu logo y tus colores, definí cuánto querés ganar sobre el costo y publicá
            en tu propio subdominio. Los pedidos llegan directo al sistema, identificados con tu marca.
          </p>
          <div className="row row--wrap hero__ctas reveal is-in" style={{ "--d": "240ms", "--gap": "12px" }}>
            <Button to="/registro" size="lg" iconRight={ArrowRight}>Crear mi tienda</Button>
            <Button href="#como-funciona" size="lg" variant="secondary" icon={PlayCircle}>Ver cómo funciona</Button>
          </div>
          <ul className="hero__checks reveal is-in" style={{ "--d": "320ms" }}>
            {["Sin instalar nada", "Subdominio propio al instante", "Pedidos directo al sistema"].map((t) => (
              <li key={t}><Check size={15} /> {t}</li>
            ))}
          </ul>
        </div>
        <div className="hero__visual reveal is-in" style={{ "--d": "200ms" }}>
          <BrandShowcase />
        </div>
      </div>
    </section>
  );
}
