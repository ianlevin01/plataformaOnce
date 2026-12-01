import { useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { ExternalLink, LayoutDashboard, LogOut, Package, Settings2, Store, UserRound } from "lucide-react";
import { Logo } from "../ui/Brand";
import { Avatar, Badge } from "../ui/Misc";
import { Spinner } from "../ui/Spinner";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../context/StoreContext";
import { storeHost, storeUrl } from "../../config/brand";

const NAV = [
  { to: "/panel", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/panel/pedidos", label: "Pedidos", icon: Package },
  { to: "/panel/tienda", label: "Mi tienda", icon: Store },
  { to: "/panel/cuenta", label: "Cuenta", icon: UserRound },
];

function StoreCard({ store }) {
  return (
    <div className="storecard">
      <span className="storecard__logo">
        {store.logo ? <img src={store.logo} alt="" /> : <span style={{ background: store.accent }}>{store.name[0]?.toUpperCase()}</span>}
      </span>
      <span className="storecard__text">
        <strong className="truncate">{store.name}</strong>
        <span className="truncate small muted">{storeHost(store.slug)}</span>
      </span>
      <a className="btn btn--ghost btn--icon btn--sm" href={storeUrl(store.slug)} target="_blank" rel="noopener noreferrer" aria-label="Abrir mi tienda">
        <ExternalLink size={15} />
      </a>
    </div>
  );
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className="usermenu" ref={ref}>
      <button type="button" className="usermenu__btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <Avatar name={user.name} />
        <span className="usermenu__text">
          <strong className="truncate">{user.name}</strong>
          <span className="truncate small muted">{user.email}</span>
        </span>
      </button>
      {open ? (
        <div className="usermenu__pop" role="menu">
          <NavLink to="/panel/cuenta" role="menuitem" onClick={() => setOpen(false)}><Settings2 size={16} /> Mi cuenta</NavLink>
          <button type="button" role="menuitem" onClick={onLogout}><LogOut size={16} /> Cerrar sesión</button>
        </div>
      ) : null}
    </div>
  );
}

export default function PanelShell() {
  const { user, logout } = useAuth();
  const { store } = useStore();
  const { pathname } = useLocation();

  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  if (store === undefined) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spinner size={26} /></div>;
  if (store === null) return <Navigate to="/panel/bienvenida" replace />;

  // Al cerrar la sesión, RequireAuth (App.jsx) lleva al inicio
  const onLogout = () => logout();

  return (
    <div className="shell">
      <aside className="shell__side">
        <div className="shell__brand"><Logo to="/panel" /></div>
        <StoreCard store={store} />
        <nav className="shell__nav" aria-label="Panel">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `navitem ${isActive ? "is-active" : ""}`}>
              <n.icon size={18} /> <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="shell__foot">
          <Badge tone={store.published ? "ok" : "warn"} dot>{store.published ? "Tienda en línea" : "Tienda en borrador"}</Badge>
          <UserMenu user={user} onLogout={onLogout} />
        </div>
      </aside>

      <header className="shell__top">
        <Logo to="/panel" size={30} />
        <span className="shell__top-right">
          <Badge tone={store.published ? "ok" : "warn"} dot>{store.published ? "En línea" : "Borrador"}</Badge>
          <UserMenu user={user} onLogout={onLogout} />
        </span>
      </header>

      <main className="shell__main">
        <div className="shell__content"><Outlet /></div>
      </main>

      <nav className="tabbar" aria-label="Panel">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `tabbar__item ${isActive ? "is-active" : ""}`}>
            <n.icon size={21} /> <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
