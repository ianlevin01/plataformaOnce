import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bell } from "lucide-react";
import { Logo } from "../ui/Brand";
import BrowserFrame from "../preview/BrowserFrame";
import StorefrontMini from "../preview/StorefrontMini";
import { makeBannerSvg, makeLogoSvg } from "../../api/seed";
import { money } from "../../lib/format";

// Pantalla dividida: formulario a la izquierda, una tienda de ejemplo a la derecha
function AuthAside() {
  const brand = useMemo(() => {
    const accent = "#1f6f5c", accent2 = "#7bc8a4", name = "Luna Hogar";
    return { name, accent, accent2, logo: makeLogoSvg(name, accent), banner: makeBannerSvg(accent, accent2, name) };
  }, []);

  return (
    <aside className="auth__aside" aria-hidden="true">
      <div className="auth__aside-copy">
        <span className="eyebrow">Tu marca, tu tienda</span>
        <h2 className="display">Vos ponés la marca. <em>Nosotros, el resto.</em></h2>
        <p>Una tienda con tu logo, tus colores y tus precios, conectada al catálogo y a los pedidos.</p>
      </div>
      <div className="auth__aside-stage">
        <BrowserFrame slug="lunahogar">
          <StorefrontMini name={brand.name} logo={brand.logo} banner={brand.banner} accent={brand.accent} accent2={brand.accent2} pct={60} />
        </BrowserFrame>
        <div className="auth__toast">
          <span className="auth__toast-icon"><Bell size={14} /></span>
          <span><strong>Nuevo pedido</strong><small>Luna Hogar · {money(48300)}</small></span>
        </div>
      </div>
    </aside>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <div className="auth__main">
        <div className="auth__top">
          <Logo />
          <Link to="/" className="auth__back"><ArrowLeft size={15} /> Volver al inicio</Link>
        </div>
        <div className="auth__center">
          <div className="auth__card">
            <header className="auth__head">
              <h1 className="h1">{title}</h1>
              {subtitle ? <p className="muted">{subtitle}</p> : null}
            </header>
            {children}
            {footer ? <div className="auth__foot">{footer}</div> : null}
          </div>
        </div>
      </div>
      <AuthAside />
    </div>
  );
}
