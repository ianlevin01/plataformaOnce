import { Link } from "react-router-dom";
import { Logo } from "../ui/Brand";
import { BRAND } from "../../config/brand";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Logo size={32} />
          <p className="muted small">Tiendas con marca propia sobre el catálogo de {BRAND.catalogOwner}.</p>
        </div>
        <nav className="footer__links" aria-label="Pie de página">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#incluye">Qué incluye</a>
          <a href="#preguntas">Preguntas</a>
          <Link to="/ingresar">Ingresar</Link>
          <Link to="/registro">Crear mi tienda</Link>
        </nav>
      </div>
      <div className="container footer__legal small muted">© {new Date().getFullYear()} {BRAND.name}. Todos los derechos reservados.</div>
    </footer>
  );
}
