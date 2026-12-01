// Carga y compresión de imágenes en el navegador (logo y banner).
export const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];
export const MAX_FILE_MB = 8;

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo leer la imagen."));
    img.src = src;
  });
}

const readAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(new Error("No se pudo leer el archivo."));
    fr.readAsDataURL(file);
  });

// Valida, redimensiona y devuelve { dataUrl, width, height, bytes }.
// Los PNG/WebP se mantienen con transparencia; el resto se pasa a WebP.
export async function prepareImage(file, { maxWidth = 1600, maxHeight = 1600, quality = 0.86 } = {}) {
  if (!ACCEPTED.includes(file.type)) throw new Error("Usá una imagen PNG, JPG o WebP.");
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`La imagen pesa más de ${MAX_FILE_MB} MB.`);

  const original = await readAsDataURL(file);
  if (file.type === "image/svg+xml") {
    const img = await loadImage(original);
    return { dataUrl: original, width: img.naturalWidth || 0, height: img.naturalHeight || 0, bytes: file.size };
  }

  const img = await loadImage(original);
  const ratio = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
  const w = Math.round(img.naturalWidth * ratio);
  const h = Math.round(img.naturalHeight * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  canvas.getContext("2d").drawImage(img, 0, 0, w, h);
  const dataUrl = canvas.toDataURL("image/webp", quality);
  return { dataUrl, width: img.naturalWidth, height: img.naturalHeight, bytes: Math.round((dataUrl.length * 3) / 4) };
}

export const formatBytes = (b) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
