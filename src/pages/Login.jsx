import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, Sparkles } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field, Input, PasswordInput } from "../components/ui/Field";
import { useAuth } from "../context/AuthContext";
import { USING_MOCK } from "../api";
import { BRAND } from "../config/brand";

// Al ingresar, GuestOnly (App.jsx) lleva al usuario al panel o a la página que quería ver
export default function Login() {
  const { login, demoLogin } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null); // "login" | "demo" | null

  useEffect(() => { document.title = `Ingresar — ${BRAND.name}`; }, []);

  const set = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); if (error) setError(""); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) { setError("Completá tu email y tu contraseña."); return; }
    setBusy("login");
    try {
      await login(form);
    } catch (err) {
      setError(err.message || "No pudimos ingresar. Probá de nuevo.");
      setBusy(null);
    }
  };

  const demo = async () => {
    setBusy("demo");
    try {
      await demoLogin();
    } catch (err) {
      setError(err.message || "No pudimos abrir la cuenta de ejemplo.");
      setBusy(null);
    }
  };

  return (
    <AuthLayout
      title="Bienvenido de nuevo"
      subtitle="Ingresá para ver tus pedidos y ajustar tu tienda."
      footer={<>¿Todavía no tenés tienda? <Link to="/registro">Creá la tuya</Link></>}
    >
      <form className="auth__form" onSubmit={submit} noValidate>
        {error ? <div className="auth__alert" role="alert"><AlertCircle size={16} /> {error}</div> : null}
        <Field label="Email">
          {(id) => <Input id={id} type="email" autoComplete="email" inputMode="email" placeholder="tu@correo.com" value={form.email} onChange={set("email")} autoFocus />}
        </Field>
        <Field label="Contraseña">
          {(id) => <PasswordInput id={id} autoComplete="current-password" placeholder="Tu contraseña" value={form.password} onChange={set("password")} />}
        </Field>
        <Button type="submit" size="lg" block loading={busy === "login"} disabled={busy === "demo"} iconRight={ArrowRight}>Ingresar</Button>
      </form>

      {USING_MOCK ? (
        <>
          <div className="auth__or"><span>o</span></div>
          <button type="button" className="demo-box" onClick={demo} disabled={busy !== null}>
            <span className="demo-box__icon">{busy === "demo" ? <span className="spinner" /> : <Sparkles size={18} />}</span>
            <span className="demo-box__text">
              <strong>Ver el panel con una cuenta de ejemplo</strong>
              <small>Tienda y pedidos de muestra, sin registrarte.</small>
            </span>
            <ArrowRight size={17} />
          </button>
        </>
      ) : null}
    </AuthLayout>
  );
}
