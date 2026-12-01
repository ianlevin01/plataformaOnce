import { extractPalette, fixForWhiteText, hexToRgb, lighten } from "./color";
import { loadImage } from "./image";

const saturation = (hex) => {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b);
  return max ? (max - Math.min(r, g, b)) / max : 0;
};

// Lee el logo y propone una paleta: el color principal se ajusta para que el texto blanco se lea bien
export async function colorsFromLogo(dataUrl) {
  try {
    const img = await loadImage(dataUrl);
    if (!img.naturalWidth || !img.naturalHeight) return null;
    const palette = extractPalette(img, 6);
    if (!palette.length) return null;
    const brandy = palette.filter((c) => saturation(c) > 0.25);
    const first = brandy[0] || palette[0];
    const accent = fixForWhiteText(first);
    const second = brandy.find((c) => c !== first) || palette.find((c) => c !== first);
    return { palette, accent, accent2: second || lighten(accent, 0.45) };
  } catch {
    return null;
  }
}
