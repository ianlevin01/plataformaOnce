// Punto único de acceso a los datos. Según src/api/config.js apunta al backend real (http.js) o a la capa de prueba (mock.js).
// Las dos exponen las mismas funciones: auth.*, store.*, orders.*, pricing.*.
import * as mock from "./mock";
import * as http from "./http";
import { USING_MOCK } from "./config";

const impl = USING_MOCK ? mock : http;

export const { auth, store, orders, pricing } = impl;
export { DEMO_CREDENTIALS } from "./mock";
export { USING_MOCK };
