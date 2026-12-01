import { useEffect } from "react";
import { Compass } from "lucide-react";
import { Logo } from "../components/ui/Brand";
import { Button } from "../components/ui/Button";
import { BRAND } from "../config/brand";

export default function NotFound() {
  useEffect(() => { document.title = `Página no encontrada — ${BRAND.name}`; }, []);
  return (
    <div className="notfound">
      <Logo />
      <div className="notfound__body">
        <span className="notfound__icon"><Compass size={28} /></span>
        <p className="notfound__code">404</p>
        <h1 className="display">Esta página no existe.</h1>
        <p className="lead">Puede que el link esté mal escrito o que la página se haya movido.</p>
        <div className="row row--wrap" style={{ justifyContent: "center", "--gap": "10px" }}>
          <Button to="/">Ir al inicio</Button>
          <Button to="/panel" variant="secondary">Ir a mi panel</Button>
        </div>
      </div>
    </div>
  );
}
