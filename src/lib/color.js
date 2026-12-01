// Utilidades de color: contraste, tema de la tienda y extracción de la paleta de un logo.

export const isHex = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(v || "").trim());

export function normalizeHex(v, fallback = "#111111") {
  const s = String(v || "").trim();
  if (!isHex(s)) return fallback;
  if (s.length === 4) return "#" + s.slice(1).split("").map((c) => c + c).join("").toLowerCase();
  return s.toLowerCase();
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export const rgbToHex = (rgb) =>
  "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

export const rgba = (hex, a) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};

export const darken = (hex, f) => rgbToHex(hexToRgb(hex).map((v) => v * (1 - f)));
export const lighten = (hex, f) => rgbToHex(hexToRgb(hex).map((v) => v + (255 - v) * f));

function channel(c) {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

// Relación de contraste WCAG entre dos colores (1 a 21)
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

// Nivel de lectura del texto blanco sobre un color
export function readability(hex, against = "#ffffff") {
  const ratio = contrast(hex, against);
  if (ratio >= 7) return { ratio, level: "AAA", ok: true, label: "Excelente" };
  if (ratio >= 4.5) return { ratio, level: "AA", ok: true, label: "Se lee bien" };
  if (ratio >= 3) return { ratio, level: "AA grande", ok: false, label: "Solo texto grande" };
  return { ratio, level: "Falla", ok: false, label: "Difícil de leer" };
}

// Oscurece el color de a poco hasta que el texto blanco se lea bien (4.5:1)
export function fixForWhiteText(hex, min = 4.5) {
  let out = normalizeHex(hex);
  let guard = 0;
  while (contrast(out, "#ffffff") < min && guard++ < 40) out = darken(out, 0.06);
  return out;
}

// Mismo criterio que la web de la tienda: variables CSS derivadas del color principal y el secundario.
// Se usa tanto en la vista previa como en la web publicada, para que se vean igual.
export function storeTheme(accent, accent2) {
  const a = normalizeHex(accent, "#111111");
  const b = normalizeHex(accent2, a);
  const dark = darken(a, 0.2);
  return {
    "--s-accent": a,
    "--s-accent-dark": dark,
    "--s-accent-2": b,
    "--s-accent-soft": rgba(a, 0.08),
    "--s-accent-border": rgba(a, 0.25),
    "--s-gradient": `linear-gradient(135deg, ${dark} 0%, ${a} 55%, ${b} 100%)`,
    "--s-shadow": `0 8px 24px ${rgba(a, 0.28)}`,
  };
}

// ── Extracción de paleta ────────────────────────────────────────────────────
function rgbToHsv([r, g, b]) {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb), d = max - min;
  let h = 0;
  if (d) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Devuelve hasta `count` colores representativos del logo, los más "de marca" primero
// (se favorecen los saturados y se descartan blancos/grises casi puros salvo que no haya otra cosa).
export function extractPalette(img, count = 5) {
  const size = 72;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 160) continue; // transparente
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const bin = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    bin.n++; bin.r += data[i]; bin.g += data[i + 1]; bin.b += data[i + 2];
    bins.set(key, bin);
  }

  const total = [...bins.values()].reduce((s, b) => s + b.n, 0) || 1;
  const colors = [...bins.values()]
    .map((b) => {
      const rgb = [b.r / b.n, b.g / b.n, b.b / b.n];
      const [, s, v] = rgbToHsv(rgb);
      const neutral = s < 0.18 || v < 0.1;
      // Peso: cuánto aparece, premiando saturación y evitando el casi-negro / casi-blanco
      const weight = (b.n / total) * (neutral ? 0.35 : 1 + s * 2);
      return { rgb, weight, s, v, neutral };
    })
    .sort((a, b) => b.weight - a.weight);

  const picked = [];
  for (const c of colors) {
    if (picked.every((p) => dist(p.rgb, c.rgb) > 48)) picked.push(c);
    if (picked.length >= count) break;
  }
  return picked.map((c) => rgbToHex(c.rgb));
}
