import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, PartyPopper, Rocket, Sparkles } from "lucide-react";
import { Logo } from "../components/ui/Brand";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import { Switch } from "../components/ui/Misc";
import { Spinner } from "../components/ui/Spinner";
import { UrlPill } from "../components/ui/UrlPill";
import { useToast } from "../components/ui/Toast";
import ImageDrop from "../components/store/ImageDrop";
import ColorFields from "../components/store/ColorFields";
import PricePicker from "../components/store/PricePicker";
import SlugField from "../components/store/SlugField";
import StorePreview from "../components/store/StorePreview";
import { useSlugCheck } from "../components/store/useSlugCheck";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { usePricing } from "../context/PricingContext";
import { BRAND } from "../config/brand";
import { isHex } from "../lib/color";
import { colorsFromLogo } from "../lib/logoColors";
import { slugify } from "../lib/subdomain";
import { defaultPricing, describePricing, draftToPricing, isValidCustomPct, pctOf, pricingToDraft } from "../lib/pricing";

const STEPS = [
  { id: "marca", label: "Tu marca", title: "¿Cómo se llama tu marca?", sub: "Con este nombre se arma la dirección de tu tienda." },
  { id: "imagenes", label: "Imágenes", title: "Sumá tu logo y tu banner", sub: "Así tus clientes te reconocen. Podés omitirlo y cargarlo después." },
  { id: "colores", label: "Colores", title: "Elegí los colores de tu tienda", sub: "Los botones y detalles usan estos colores. Cuidamos que el texto siempre se lea bien." },
  { id: "precios", label: "Precios", title: "¿Cuánto querés ganar?", sub: "Elegí el porcentaje que se suma al costo de cada producto. Ese es el precio que ven tus clientes y el que queda registrado en el sistema." },
  { id: "publicar", label: "Publicar", title: "Todo listo para publicar", sub: "Revisá cómo quedó. Después podés cambiar lo que quieras." },
];

export default function Onboarding() {
  const { user } = useAuth();
  const { store, create } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialName = (params.get("marca") || "").trim().slice(0, 40);

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({
    name: initialName, slug: slugify(initialName), logo: null, banner: null,
    accent: "#1456c4", accent2: "#8ec5f7", ...pricingToDraft(defaultPricing()), published: true,
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [colorsTouched, setColorsTouched] = useState(false);
  const [logoColors, setLogoColors] = useState([]);
  const [fromLogo, setFromLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);
  // Mientras se crea la tienda, el contexto ya la tiene: no hay que redirigir al panel antes de mostrar el final
  const [finishing, setFinishing] = useState(false);

  useEffect(() => { document.title = `Armá tu tienda — ${BRAND.name}`; }, []);

  const { pcts } = usePricing();
  const slugCheck = useSlugCheck(draft.slug);
  // Manejadores estables: los componentes memorizados del formulario no se redibujan al escribir en otro campo
  const patch = useCallback((p) => setDraft((d) => ({ ...d, ...p })), []);

  // La vista previa se actualiza con prioridad baja: el teclado responde primero
  const preview = useDeferredValue(draft);

  const onName = (e) => {
    const name = e.target.value;
    setDraft((d) => ({ ...d, name, slug: slugTouched ? d.slug : slugify(name) }));
  };

  const onSlug = useCallback((v) => { setSlugTouched(true); patch({ slug: v }); }, [patch]);
  const onBanner = useCallback((banner) => patch({ banner }), [patch]);

  const onLogo = useCallback(async (dataUrl) => {
    patch({ logo: dataUrl });
    if (!dataUrl) { setLogoColors([]); setFromLogo(false); return; }
    const found = await colorsFromLogo(dataUrl);
    if (!found) return;
    setLogoColors(found.palette);
    if (!colorsTouched) { patch({ accent: found.accent, accent2: found.accent2 }); setFromLogo(true); }
  }, [patch, colorsTouched]);

  const onColors = useCallback(({ accent, accent2 }) => { setColorsTouched(true); setFromLogo(false); patch({ accent, accent2 }); }, [patch]);

  const valid = useMemo(() => {
    switch (STEPS[step].id) {
      case "marca": return draft.name.trim().length >= 2 && slugCheck.status === "ok";
      case "colores": return isHex(draft.accent) && isHex(draft.accent2);
      case "precios": return draft.priceMode === "tier" || isValidCustomPct(draft.customPct);
      default: return true;
    }
  }, [step, draft, slugCheck.status]);

  if (store === undefined) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spinner size={26} /></div>;
  if (store && !finishing) return <Navigate to="/panel" replace />;

  const last = step === STEPS.length - 1;

  const publish = async () => {
    setSaving(true);
    setFinishing(true);
    try {
      const s = await create({ name: draft.name, slug: draft.slug, logo: draft.logo, banner: draft.banner, accent: draft.accent, accent2: draft.accent2, pricing: draftToPricing(draft), published: draft.published });
      setCreated(s);
    } catch (err) {
      setFinishing(false);
      toast.error(err.message || "No pudimos crear tu tienda. Probá de nuevo.");
      if (err.code === "slug_taken") setStep(0);
    } finally {
      setSaving(false);
    }
  };

  if (created) {
    return (
      <div className="ob ob--done">
        <div className="ob__celebrate">
          <span className="ob__party"><PartyPopper size={30} /></span>
          <h1 className="display">¡{created.name} ya tiene su tienda!</h1>
          <p className="lead">{created.published ? "Tu tienda quedó publicada en esta dirección:" : "Tu tienda quedó guardada como borrador. Cuando quieras, la publicás desde el panel."}</p>
          <UrlPill slug={created.slug} copy />
          <div className="row row--wrap" style={{ justifyContent: "center", "--gap": "12px", marginTop: 8 }}>
            <Button size="lg" iconRight={ArrowRight} onClick={() => navigate("/panel", { replace: true })}>Ir a mi panel</Button>
            <Button size="lg" variant="secondary" onClick={() => navigate("/panel/tienda", { replace: true })}>Seguir personalizando</Button>
          </div>
        </div>
      </div>
    );
  }

  const cur = STEPS[step];

  return (
    <div className="ob">
      <header className="ob__bar">
        <div className="container ob__bar-inner">
          <Logo />
          <ol className="ob__steps" aria-label="Progreso">
            {STEPS.map((s, i) => (
              <li key={s.id} className={`ob__step ${i === step ? "is-current" : ""} ${i < step ? "is-done" : ""}`} aria-current={i === step ? "step" : undefined}>
                <span className="ob__dot">{i < step ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                <span className="ob__step-label">{s.label}</span>
              </li>
            ))}
          </ol>
          <span className="ob__who small muted">{user?.name?.split(" ")[0]}</span>
        </div>
        <div className="ob__progress" aria-hidden="true"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
      </header>

      <main className="container ob__main">
        <section className="ob__form">
          <div className="ob__panel" key={cur.id}>
            <span className="eyebrow">Paso {step + 1} de {STEPS.length}</span>
            <h1 className="h1">{cur.title}</h1>
            <p className="muted">{cur.sub}</p>

            <div className="ob__fields">
              {cur.id === "marca" ? (
                <>
                  <Field label="Nombre de tu marca" hint="Es el nombre que van a ver tus clientes.">
                    {(id) => <Input id={id} value={draft.name} onChange={onName} placeholder="Por ejemplo: Luna Hogar" maxLength={40} autoFocus autoComplete="off" />}
                  </Field>
                  <SlugField value={draft.slug} onChange={onSlug} check={slugCheck} />
                </>
              ) : null}

              {cur.id === "imagenes" ? (
                <>
                  <ImageDrop kind="logo" value={draft.logo} onChange={onLogo} />
                  {fromLogo ? <div className="notice"><Sparkles size={16} /> Tomamos los colores de tu logo. Los podés ajustar en el próximo paso.</div> : null}
                  <ImageDrop kind="banner" value={draft.banner} onChange={onBanner} />
                </>
              ) : null}

              {cur.id === "colores" ? (
                <>
                  {fromLogo ? <div className="notice"><Sparkles size={16} /> Estos colores salen de tu logo. Cambialos si querés.</div> : null}
                  <ColorFields accent={draft.accent} accent2={draft.accent2} onChange={onColors} logoColors={logoColors} />
                </>
              ) : null}

              {cur.id === "precios" ? <PricePicker mode={draft.priceMode} tier={draft.tier} customPct={draft.customPct} pcts={pcts} onChange={patch} /> : null}

              {cur.id === "publicar" ? (
                <>
                  <dl className="summary">
                    <div><dt>Marca</dt><dd>{draft.name}</dd></div>
                    <div><dt>Dirección</dt><dd className="mono">{draft.slug}.{BRAND.domain}</dd></div>
                    <div><dt>Logo y banner</dt><dd>{draft.logo ? "Logo cargado" : "Sin logo"} · {draft.banner ? "Banner cargado" : "Sin banner"}</dd></div>
                    <div><dt>Colores</dt><dd className="row" style={{ "--gap": "8px" }}><i className="dot" style={{ background: draft.accent }} /><i className="dot" style={{ background: draft.accent2 }} /></dd></div>
                    <div><dt>Precios</dt><dd>{describePricing(draftToPricing(draft), pcts)}</dd></div>
                  </dl>
                  <div className="publish-toggle">
                    <span>
                      <strong>Publicar ahora</strong>
                      <small>{draft.published ? "Tu tienda queda visible para tus clientes." : "Queda como borrador, solo la ves vos."}</small>
                    </span>
                    <Switch checked={draft.published} onChange={(v) => patch({ published: v })} label="Publicar la tienda ahora" />
                  </div>
                </>
              ) : null}
            </div>
          </div>

          <div className="ob__nav">
            <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep((s) => s - 1)} disabled={step === 0 || saving}>Atrás</Button>
            {last ? (
              <Button size="lg" icon={Rocket} onClick={publish} loading={saving}>{draft.published ? "Crear y publicar" : "Crear tienda"}</Button>
            ) : (
              <Button size="lg" iconRight={ArrowRight} onClick={() => setStep((s) => s + 1)} disabled={!valid}>
                {cur.id === "imagenes" && !draft.logo && !draft.banner ? "Omitir por ahora" : "Continuar"}
              </Button>
            )}
          </div>
          <p className="ob__exit small muted">¿No es el momento? <Link to="/">Volver al inicio</Link></p>
        </section>

        <aside className="ob__preview">
          <StorePreview name={preview.name || "Tu marca"} slug={preview.slug} logo={preview.logo} banner={preview.banner} accent={preview.accent} accent2={preview.accent2} pct={pctOf(draftToPricing(preview), pcts)} />
        </aside>
      </main>
    </div>
  );
}
