import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "../ui/Brand";
import { Button } from "../ui/Button";
import { useAuth } from "../../context/AuthContext";

const LINKS = [
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#incluye", label: "Qué incluye" },
  { href: "#preguntas", label: "Preguntas" },
];

export default function Nav() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <div className="container nav__inner">
        <Logo />
        <nav className="nav__links" aria-label="Principal">
          {LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
        </nav>
        <div className="nav__cta">
          {user ? (
            <Button to="/panel" size="sm">Ir a mi panel</Button>
          ) : (
            <>
              <Link to="/ingresar" className="nav__login">Ingresar</Link>
              <Button to="/registro" size="sm">Crear mi tienda</Button>
            </>
          )}
        </div>
        <button type="button" className="nav__burger" onClick={() => setOpen((o) => !o)} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <div className="nav__sheet">
        {LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
        <div className="row" style={{ "--gap": "10px", marginTop: 8 }}>
          {user ? <Button to="/panel" block>Ir a mi panel</Button> : (
            <>
              <Button to="/ingresar" variant="secondary" block>Ingresar</Button>
              <Button to="/registro" block>Crear mi tienda</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
