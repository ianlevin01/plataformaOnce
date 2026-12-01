import { useEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ToastProvider } from "./components/ui/Toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { StoreProvider } from "./context/StoreContext";
import { PricingProvider } from "./context/PricingContext";
import { Spinner } from "./components/ui/Spinner";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Onboarding from "./pages/Onboarding";
import PanelShell from "./components/panel/PanelShell";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import StoreSettings from "./pages/StoreSettings";
import Account from "./pages/Account";
import NotFound from "./pages/NotFound";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

function Splash() {
  return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spinner size={26} /></div>;
}

function RequireAuth() {
  const { user, loading, loggedOut } = useAuth();
  const { pathname, search } = useLocation();
  if (loading) return <Splash />;
  // Cerró la sesión a propósito: al inicio. Se le venció sola: a ingresar, y vuelve a donde estaba
  if (!user) return <Navigate to={loggedOut ? "/" : `/ingresar?next=${encodeURIComponent(pathname + search)}`} replace />;
  return <StoreProvider><Outlet /></StoreProvider>;
}

// Solo se vuelve a rutas internas del panel
const safeNext = (next) => (next && next.startsWith("/panel") ? next : "/panel");

// Después de registrarse se sigue con el alta de la tienda, conservando la marca que se había escrito
const afterRegister = (params) => {
  const marca = (params.get("marca") || "").trim().slice(0, 40);
  return `/panel/bienvenida${marca ? `?marca=${encodeURIComponent(marca)}` : ""}`;
};
const afterLogin = (params) => safeNext(params.get("next"));

// Pantallas para quien todavía no ingresó. Apenas hay sesión, esta misma pieza decide a dónde ir.
function GuestOnly({ children, after = afterLogin }) {
  const { user, loading } = useAuth();
  const { search } = useLocation();
  if (loading) return <Splash />;
  if (user) return <Navigate to={after(new URLSearchParams(search))} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <PricingProvider>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/ingresar" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/registro" element={<GuestOnly after={afterRegister}><Register /></GuestOnly>} />
            <Route element={<RequireAuth />}>
              <Route path="/panel/bienvenida" element={<Onboarding />} />
              <Route path="/panel" element={<PanelShell />}>
                <Route index element={<Dashboard />} />
                <Route path="pedidos" element={<Orders />} />
                <Route path="tienda" element={<StoreSettings />} />
                <Route path="cuenta" element={<Account />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          </PricingProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
