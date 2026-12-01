import { memo, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import BrowserFrame from "../preview/BrowserFrame";
import StorefrontMini from "../preview/StorefrontMini";
import { Segmented } from "../ui/Misc";

const DEVICES = [
  { value: "desktop", label: "Escritorio", icon: Monitor },
  { value: "mobile", label: "Celular", icon: Smartphone },
];

// Vista previa en vivo de la tienda con escritorio / celular
function StorePreview({ name, slug, logo, banner, accent, accent2, pct, title = "Así se ve tu tienda" }) {
  const [device, setDevice] = useState("desktop");
  return (
    <div className="preview">
      <div className="preview__head">
        <span className="h4">{title}</span>
        <Segmented value={device} onChange={setDevice} options={DEVICES} label="Dispositivo de la vista previa" />
      </div>
      <div className={`preview__stage preview__stage--${device}`}>
        <BrowserFrame slug={slug} device={device}>
          <StorefrontMini name={name} logo={logo} banner={banner} accent={accent} accent2={accent2} pct={pct} device={device} />
        </BrowserFrame>
      </div>
    </div>
  );
}

export default memo(StorePreview);
