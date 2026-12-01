import { useEffect, useState } from "react";
import { KeyRound, LogOut, Save } from "lucide-react";
import PageHeader from "../components/panel/PageHeader";
import { Button } from "../components/ui/Button";
import { Field, Input, PasswordInput } from "../components/ui/Field";
import { Avatar } from "../components/ui/Misc";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { auth } from "../api";
import { BRAND } from "../config/brand";
import { formatDate } from "../lib/format";

export default function Account() {
  const { user, updateProfile, logout } = useAuth();
  const { store } = useStore();
  const toast = useToast();

  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => { document.title = `Cuenta — ${BRAND.name}`; }, []);

  const nameValid = name.trim().length >= 2;

  const saveName = async (e) => {
    e.preventDefault();
    if (!nameValid || name.trim() === user.name) return;
    setSavingName(true);
    try { await updateProfile({ name }); toast.ok("Nombre actualizado"); } catch (err) { toast.error(err.message || "No pudimos guardar tu nombre."); } finally { setSavingName(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    if (!pw.current) { setPwError("Escribí tu contraseña actual."); return; }
    if (pw.next.length < 8) { setPwError("La nueva contraseña debe tener al menos 8 caracteres."); return; }
    setSavingPw(true);
    try {
      await auth.changePassword(pw);
      setPw({ current: "", next: "" });
      toast.ok("Contraseña actualizada");
    } catch (err) {
      setPwError(err.message || "No pudimos cambiar la contraseña.");
    } finally {
      setSavingPw(false);
    }
  };

  // Al cerrar la sesión, RequireAuth (App.jsx) lleva al inicio
  const onLogout = () => logout();

  return (
    <div className="page page--narrow">
      <PageHeader eyebrow={store.name} title="Tu cuenta" subtitle="Tus datos de acceso." />

      <section className="card card--pad">
        <div className="account__who">
          <span className="account__avatar"><Avatar name={user.name} /></span>
          <div>
            <strong>{user.name}</strong>
            <div className="small muted">{user.email}</div>
            <div className="small muted">Cuenta creada el {formatDate(user.createdAt, { day: "numeric", month: "long", year: "numeric" })}</div>
          </div>
        </div>
      </section>

      <form className="card card--pad stack" style={{ "--gap": "18px" }} onSubmit={saveName}>
        <div><h2 className="card__title">Datos personales</h2><p className="card__sub">Tu nombre aparece en el panel.</p></div>
        <Field label="Nombre">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" error={name && !nameValid ? "Escribí tu nombre." : undefined} />}</Field>
        <Field label="Email" hint="Por ahora el email no se puede cambiar.">{(id) => <Input id={id} value={user.email} disabled readOnly />}</Field>
        <div><Button type="submit" icon={Save} loading={savingName} disabled={!nameValid || name.trim() === user.name}>Guardar</Button></div>
      </form>

      <form className="card card--pad stack" style={{ "--gap": "18px" }} onSubmit={savePassword}>
        <div><h2 className="card__title">Contraseña</h2><p className="card__sub">Usá una que no uses en otros sitios.</p></div>
        {pwError ? <div className="auth__alert" role="alert">{pwError}</div> : null}
        <Field label="Contraseña actual">{(id) => <PasswordInput id={id} autoComplete="current-password" value={pw.current} onChange={(e) => { setPw((p) => ({ ...p, current: e.target.value })); setPwError(""); }} />}</Field>
        <Field label="Contraseña nueva" hint="Mínimo 8 caracteres.">{(id) => <PasswordInput id={id} autoComplete="new-password" value={pw.next} onChange={(e) => { setPw((p) => ({ ...p, next: e.target.value })); setPwError(""); }} />}</Field>
        <div><Button type="submit" variant="secondary" icon={KeyRound} loading={savingPw} disabled={!pw.current || !pw.next}>Cambiar contraseña</Button></div>
      </form>

      <section className="card card--pad row row--between row--wrap" style={{ "--gap": "16px" }}>
        <div><h2 className="card__title">Cerrar sesión</h2><p className="card__sub">Salí de tu cuenta en este dispositivo.</p></div>
        <Button variant="danger" icon={LogOut} onClick={onLogout}>Cerrar sesión</Button>
      </section>
    </div>
  );
}
