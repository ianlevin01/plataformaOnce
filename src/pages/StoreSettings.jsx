import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Save, Sparkles, Undo2 } from "lucide-react";
import PageHeader from "../components/panel/PageHeader";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import { Switch } from "../components/ui/Misc";
import { UrlPill } from "../components/ui/UrlPill";
import { useToast } from "../components/ui/Toast";
import ImageDrop from "../components/store/ImageDrop";
import ColorFields from "../components/store/ColorFields";
import PricePicker from "../components/store/PricePicker";
import SlugField from "../components/store/SlugField";
import StorePreview from "../components/store/StorePreview";
import { useSlugCheck } from "../components/store/useSlugCheck";
import { useStore } from "../context/StoreContext";
import { usePricing } from "../context/PricingContext";
import { BRAND } from "../config/brand";
import { isHex } from "../lib/color";
import { colorsFromLogo } from "../lib/logoColors";
import { draftToPricing, isValidCustomPct, parsePct, pctOf, pricingToDraft } from "../lib/pricing";

const fromStore = (s) => ({ name: s.name, slug: s.slug, logo: s.logo || null, banner: s.banner || null, accent: s.accent, accent2: s.accent2, ...pricingToDraft(s.pricing), published: !!s.published });
// Para saber si hay cambios sin guardar solo cuenta lo que se aplica: con un nivel elegido, el porcentaje personalizado
// que quedó escrito no importa, y con uno personalizado, no importa el nivel. "45.50" y "45.5" son el mismo valor.
const effective = (d) => ({ ...d, customPct: d.priceMode === "custom" ? String(parsePct(d.customPct)) : "", tier: d.priceMode === "tier" ? d.tier : 0 });
const same = (a, b) => { const x = effective(a); const y = effective(b); return Object.keys(x).every((k) => x[k] === y[k]); };

function Section({ title, sub, children }) {
  return (
    <section className="card card--pad setting">
      <div className="card__head" style={{ marginBottom: 16 }}>
        <div><h2 className="card__title">{title}</h2>{sub ? <p className="card__sub">{sub}</p> : null}</div>
      </div>
      <div className="stack" style={{ "--gap": "20px" }}>{children}</div>
    </section>
  );
}

export default function StoreSettings() {
  const { store, update } = useStore();
  const toast = useToast();
  const [draft, setDraft] = useState(() => fromStore(store));
  const [logoColors, setLogoColors] = useState([]);
  const [logoSuggestion, setLogoSuggestion] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { document.title = `Mi tienda — ${BRAND.name}`; }, []);

  const saved = useMemo(() => fromStore(store), [store]);
  const dirty = !same(draft, saved);
  const { pcts } = usePricing();
  const slugCheck = useSlugCheck(draft.slug, { current: store.slug });

  // Manejadores estables: así los componentes memorizados del formulario no se redibujan al escribir en otro campo
  const patch = useCallback((p) => setDraft((d) => ({ ...d, ...p })), []);
  const onLogo = useCallback((logo) => patch({ logo }), [patch]);
  const onBanner = useCallback((banner) => patch({ banner }), [patch]);
  const onSlug = useCallback((slug) => patch({ slug }), [patch]);

  // La vista previa se actualiza con prioridad baja: el teclado responde primero
  const preview = useDeferredValue(draft);

  // Colores del logo, para sugerirlos
  useEffect(() => {
    let alive = true;
    if (!draft.logo) { setLogoColors([]); setLogoSuggestion(null); return undefined; }
    colorsFromLogo(draft.logo).then((f) => { if (alive && f) { setLogoColors(f.palette); setLogoSuggestion(f); } });
    return () => { alive = false; };
  }, [draft.logo]);

  // Avisa antes de cerrar la pestaña con cambios sin guardar
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const valid = draft.name.trim().length >= 2 && slugCheck.status === "ok" && isHex(draft.accent) && isHex(draft.accent2) && (draft.priceMode === "tier" || isValidCustomPct(draft.customPct));
  const slugChanged = draft.slug !== store.slug;

  const save = async () => {
    setSaving(true);
    try {
      await update({ name: draft.name.trim(), slug: draft.slug, logo: draft.logo, banner: draft.banner, accent: draft.accent, accent2: draft.accent2, pricing: draftToPricing(draft), published: draft.published });
      toast.ok("Cambios guardados");
    } catch (e) {
      toast.error(e.message || "No pudimos guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page page--settings">
      <PageHeader eyebrow={store.name} title="Mi tienda" subtitle="Cambiá cómo se ve y cómo se llama tu tienda. La vista previa se actualiza al instante." actions={<UrlPill slug={store.slug} copy open />} />

      <div className="settings">
        <div className="settings__forms">
          <Section title="Marca" sub="El nombre y la dirección de tu tienda.">
            <Field label="Nombre de tu marca">
              {(id) => <Input id={id} value={draft.name} onChange={(e) => patch({ name: e.target.value })} maxLength={40} autoComplete="off" error={draft.name.trim().length < 2 ? "Escribí un nombre." : undefined} />}
            </Field>
            <SlugField value={draft.slug} onChange={onSlug} check={slugCheck} />
            {slugChanged && slugCheck.status === "ok" ? <div className="notice notice--warn">Si cambiás la dirección, el link anterior deja de funcionar. Acordate de actualizarlo donde lo compartiste.</div> : null}
          </Section>

          <Section title="Imágenes" sub="Tu logo y el banner principal de la tienda.">
            <ImageDrop kind="logo" value={draft.logo} onChange={onLogo} />
            <ImageDrop kind="banner" value={draft.banner} onChange={onBanner} />
          </Section>

          <Section title="Colores" sub="Se aplican a botones, etiquetas y detalles.">
            {logoSuggestion && (logoSuggestion.accent !== draft.accent || logoSuggestion.accent2 !== draft.accent2) ? (
              <Button variant="secondary" size="sm" icon={Sparkles} onClick={() => patch({ accent: logoSuggestion.accent, accent2: logoSuggestion.accent2 })} style={{ justifySelf: "start" }}>
                Usar los colores de mi logo
              </Button>
            ) : null}
            <ColorFields accent={draft.accent} accent2={draft.accent2} onChange={patch} logoColors={logoColors} />
          </Section>

          <Section title="Precios" sub="Cuánto ganás sobre el costo de cada producto. Es el precio que ven tus clientes y el que queda registrado en cada pedido.">
            <PricePicker mode={draft.priceMode} tier={draft.tier} customPct={draft.customPct} pcts={pcts} onChange={patch} />
          </Section>

          <Section title="Publicación">
            <div className="publish-toggle">
              <span>
                <strong>{draft.published ? "Tu tienda está en línea" : "Tu tienda está en borrador"}</strong>
                <small>{draft.published ? "Tus clientes pueden entrar y hacer pedidos." : "Solo la ves vos. Los clientes no pueden entrar todavía."}</small>
              </span>
              <Switch checked={draft.published} onChange={(published) => patch({ published })} label="Tienda publicada" />
            </div>
          </Section>
        </div>

        <aside className="settings__preview">
          <StorePreview name={preview.name || "Tu marca"} slug={preview.slug} logo={preview.logo} banner={preview.banner} accent={preview.accent} accent2={preview.accent2} pct={pctOf(draftToPricing(preview), pcts)} />
        </aside>
      </div>

      <div className={`savebar ${dirty ? "is-visible" : ""}`} role="region" aria-label="Cambios sin guardar" aria-hidden={!dirty}>
        <span className="savebar__text"><i /> Tenés cambios sin guardar</span>
        <span className="row" style={{ "--gap": "8px" }}>
          <Button variant="ghost" icon={Undo2} onClick={() => setDraft(saved)} disabled={saving} tabIndex={dirty ? 0 : -1}>Descartar</Button>
          <Button icon={Save} onClick={save} loading={saving} disabled={!valid} tabIndex={dirty ? 0 : -1}>Guardar cambios</Button>
        </span>
      </div>
    </div>
  );
}
