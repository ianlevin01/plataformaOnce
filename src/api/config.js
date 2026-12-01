// Qué backend usa la plataforma.
//  · En desarrollo (`npm run dev`) sin configurar nada: datos de PRUEBA en el navegador (mock.js), para ver y tocar todo sin servidor.
//  · En un build de producción sin configurar nada: la API real, la misma que usan el sistema interno y paginaOnce.
//  · VITE_API_URL=<dirección>: esa API. VITE_API_URL=mock: fuerza los datos de prueba (demos y pruebas).
// Un build de producción nunca cae en el mock por descuido.
const FROM_ENV = (import.meta.env.VITE_API_URL || "").trim();

export const USING_MOCK = FROM_ENV === "mock" || (!FROM_ENV && import.meta.env.DEV);

// Origen de la API sin "/api" al final (el cliente agrega /api/plataforma/…)
const origin = (FROM_ENV || "https://gestionmayorista.online").replace(/\/+$/, "").replace(/\/api$/, "");
export const API_URL = USING_MOCK ? "" : origin;
