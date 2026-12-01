import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field, Input, PasswordInput } from "../components/ui/Field";
import { useAuth } from "../context/AuthContext";
import { BRAND } from "../config/brand";
import { slugify } from "../lib/subdomain";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Fuerza simple: largo + variedad de caracteres
function passwordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  else if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 0.5;
  score = Math.min(4, Math.floor(score));
  if (pw.length < 8) score = Math.min(score, 1);
  return { score, label: ["", "Débil", "Aceptable", "Buena", "Muy buena"][Math.max(1, score)] };
}

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Escribí tu nombre.";
  if (!EMAIL_RE.test(form.email.trim())) errors.email = "Ingresá un email válido.";
  if (form.password.length < 8) errors.password = "Usá al menos 8 caracteres.";
  return errors;
}

export default function Register() {
  // Al registrarse, GuestOnly (App.jsx) lleva al alta de la tienda conservando la marca
  const { register } = useAuth();
  const [params] = useSearchParams();
  const marca = (params.get("marca") || "").trim().slice(0, 40);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = `Crear mi tienda — ${BRAND.name}`; }, []);

  const errors = useMemo(() => validate(form), [form]);
  const strength = useMemo(() => passwordStrength(form.password), [form.password]);

  const set = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setServerError({}); };
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const show = (key) => (touched[key] ? errors[key] : undefined) || serverError[key];

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      await register(form);
    } catch (err) {
      setServerError(err.code === "email_taken" ? { email: err.message } : { form: err.message || "No pudimos crear tu cuenta. Probá de nuevo." });
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Creá tu cuenta"
      subtitle={marca ? <>Estás a un paso de abrir <strong>{marca}</strong>. Primero, tus datos.</> : "Es gratis y en un minuto tenés tu tienda lista para personalizar."}
      footer={<>¿Ya tenés cuenta? <Link to="/ingresar">Ingresá</Link></>}
    >
      <form className="auth__form" onSubmit={submit} noValidate>
        {serverError.form ? <div className="auth__alert" role="alert">{serverError.form}</div> : null}
        {marca && slugify(marca) ? (
          <div className="auth__reserve">
            <Check size={15} />
            <span>Subdominio a reservar: <strong>{slugify(marca)}.{BRAND.domain}</strong></span>
          </div>
        ) : null}
        <Field label="Tu nombre" error={show("name")}>
          {(id) => <Input id={id} autoComplete="name" placeholder="Nombre y apellido" value={form.name} onChange={set("name")} onBlur={blur("name")} error={show("name")} autoFocus />}
        </Field>
        <Field
          label="Email"
          error={show("email")}
          hint="Lo vas a usar para ingresar."
        >
          {(id) => <Input id={id} type="email" autoComplete="email" inputMode="email" placeholder="tu@correo.com" value={form.email} onChange={set("email")} onBlur={blur("email")} error={show("email")} />}
        </Field>
        <Field label="Contraseña" error={show("password")} hint={form.password ? undefined : "Mínimo 8 caracteres."}>
          {(id) => (
            <>
              <PasswordInput id={id} autoComplete="new-password" placeholder="Creá una contraseña" value={form.password} onChange={set("password")} onBlur={blur("password")} error={show("password")} />
              {form.password ? (
                <div className="strength" data-score={strength.score}>
                  <span className="strength__bars" aria-hidden="true"><i /><i /><i /><i /></span>
                  <span className="strength__label">{strength.label}</span>
                </div>
              ) : null}
            </>
          )}
        </Field>
        <Button type="submit" size="lg" block loading={busy} iconRight={ArrowRight}>Crear mi cuenta</Button>
      </form>
    </AuthLayout>
  );
}
