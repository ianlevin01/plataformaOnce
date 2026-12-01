# plataformaOnce

Frontend de la plataforma donde cada usuario crea **su propia tienda** (logo, banner, colores, nivel de precios) sobre el catálogo de Oncepuntos y la publica en `<marca>.oncepuntosmayorista.com`. Los pedidos de cada tienda llegan al sistema identificados con el nombre de la marca (`web_orders.sitio_origen`, igual que masXmenos).

React 19 + Vite 8 + react-router 7. Sin librerías de UI ni de gráficos: el diseño es propio (`src/styles/`).

> El nombre **"Mayorista Online" es provisorio**: se cambia en `src/config/brand.js` y se actualiza en toda la app.

## Comandos

```bash
npm run dev       # http://localhost:5180
npm run build
npm run lint
npm run preview
```

Cuenta de ejemplo (con tienda y pedidos de muestra): botón "Ver el panel con una cuenta de ejemplo" en `/ingresar`, o `demo@mayorista.online` / `demo1234`.

## Datos: backend real o datos de prueba

`src/api/config.js` decide qué se usa; las pantallas solo hablan con `src/api/index.js`:

| Situación | Qué usa |
|---|---|
| `npm run dev` sin configurar nada | **Datos de prueba** en el navegador (`mock.js`): se puede ver y tocar todo sin servidor. Hay una cuenta de ejemplo (`demo@mayorista.online` / `demo1234`) |
| Build de producción sin configurar nada | **La API real** `https://gestionmayorista.online` (la misma que usan el sistema interno y paginaOnce). Un build de producción nunca cae en el mock por descuido |
| `VITE_API_URL=<dirección>` | Esa API (con o sin `/api` al final) |
| `VITE_API_URL=mock` | Fuerza los datos de prueba (demos y pruebas automáticas) |

El cliente real es `src/api/http.js` (rutas `/api/plataforma/*` del backend; referencia completa de la API, migración y despliegue en `../despliegues/plataforma_tiendas/LEEME.md`). La sesión se guarda en `localStorage` (`mo_token`). Los errores del servidor vienen como `{ message, code }` y se muestran tal cual. Con el backend real no existen la cuenta de ejemplo ni los "datos de ejemplo" del Resumen, y las imágenes se aceptan en PNG, JPG o WebP (el servidor rechaza SVG).

Probado de punta a punta contra el backend real de laboratorio (`../despliegues/plataforma_tiendas/laboratorio/`).

## Precios: porcentaje sobre el costo

El precio de una tienda es **costo + un porcentaje**, igual que el motor de precios del sistema (`productService.buildComputedPrices`: `costo × cotización × (1 + pct / 100)`).
Cada tienda guarda `pricing`:

- `{ mode: "tier", tier: 1..5 }` → usa el porcentaje del nivel de la lista (`price_config.pct_1…pct_5`). Si Oncepuntos cambia ese porcentaje en Configuración, la tienda lo sigue.
- `{ mode: "custom", pct: 35.5 }` → porcentaje propio (1 a 500, hasta 2 decimales).

Los porcentajes de la pantalla (20 / 60 / 80 / 100 / 130) son **de ejemplo** (`src/lib/pricing.js`) hasta conectar `pricing.get()` con `price_config`.

**El pedido tiene que llegar con el precio al que realmente se vendió.** El backend guarda el `unit_price` en `web_orders` y la Nota de Pedido Web lo hereda tal cual. **Resuelto en el backend:** para las tiendas de la plataforma, el servidor calcula el precio de cada ítem con el porcentaje de la tienda (según `sitio_origen`) y descarta el `unit_price` del navegador. Los precios 1–5 usan su redondeo (`round_precio_N`); el personalizado se redondea hacia arriba a $10.

## Subdominios (`<marca>.oncepuntosmayorista.com`)

Los pasos exactos (DNS comodín en Vercel, migración, despliegue del backend) están en `../despliegues/plataforma_tiendas/LEEME.md`. En resumen: el dominio `oncepuntosmayorista.com` ya usa los servidores de Vercel (`ns1/ns2.vercel-dns.com`) y ya tiene el certificado comodín `*.oncepuntosmayorista.com` (verificado el 30/11/2026); falta que `paginaOnce` lea la tienda por el nombre del host. Esta plataforma debe vivir en un host propio con registro explícito (por ejemplo `plataforma.oncepuntosmayorista.com`), reservado en `src/lib/subdomain.js`.

## Estructura

```
src/
  api/          mock.js (capa de prueba), seed.js (datos de ejemplo), index.js
  components/
    landing/    Nav, Hero, secciones, generador de subdominio, Footer
    auth/       Layout de ingreso/registro
    store/      Editor de tienda: imágenes, colores (con control de contraste), niveles de precio, subdominio, vista previa
    preview/    Miniatura de la tienda pública (usa las mismas reglas de color que paginaOnce)
    panel/      Armazón del panel (menú lateral / barra inferior en celular)
    charts/     Gráfico de área, barras, sparkline (SVG propio)
    ui/         Botones, campos, modal/panel lateral, avisos, etc.
  context/      AuthContext, StoreContext
  lib/          color (contraste, tema de la tienda, paleta desde el logo), imagen, subdominio, formato
  pages/        Landing, Login, Register, Onboarding, Dashboard, Orders, StoreSettings, Account, NotFound
  styles/       tokens, ui, landing, auth, store, onboarding, panel, charts, preview
```

## Rendimiento: reglas para seguir agregando cosas

Se midió con trazas de Chrome (pintado, raster, GPU) y con latencia de interacciones, con la CPU 4× más lenta. Para no volver a trabarlo:

- **CSS caro, evitar**: `backdrop-filter`, `background-attachment: fixed`, `mix-blend-mode` sobre capas grandes y animar `box-shadow`/`background-position`/`width`. Obligan a repintar en cada cuadro del scroll. El fondo con degradados y grano vive en `body::before` (capa fija propia, se pinta una sola vez). Los fondos translúcidos se hacen con `rgba` casi opaco, sin desenfoque.
- **Animar solo `transform` y `opacity`** (+ `will-change`). Las animaciones decorativas tienen repeticiones finitas o se pausan fuera de pantalla (`useInView`): una animación infinita mantiene el hilo principal despierto aunque no pase nada.
- **Secciones largas**: `content-visibility: auto` con `contain-intrinsic-size` (la altura estimada es la del *contenido*: el padding se descuenta). Si cambia el alto de una sección de la landing, revisar esos valores en `landing.css`.
- **React**: no guardar en estado lo que cambia en cada movimiento del mouse (el cursor del gráfico escribe directo en el DOM, ver `AreaChart.jsx`); memorizar (`memo`, `useMemo`, `useCallback`) lo que recibe un componente pesado; `useDeferredValue` para vistas previas y filtros; precalcular los índices de búsqueda una sola vez; renderizar una sola versión de una lista (`useMediaQuery`) en vez de dos y ocultar una con CSS.
- **Fuentes propias** en `public/fonts` (con `preload`), no desde Google: la hoja de estilos externa bloqueaba el primer pintado.
- Regla simple antes de agregar un efecto: ¿se repinta en cada cuadro? Si sí, buscar una forma con `transform`/`opacity`.

## Notas de diseño

- **Contraste**: la web de la tienda escribe en blanco sobre el color principal, así que ese color tiene que dar al menos 4,5:1 contra blanco. El editor lo mide (`readability`) y ofrece oscurecerlo (`fixForWhiteText`). Los colores del logo se extraen en el navegador (`extractPalette`).
- **Gráficos**: una serie = un color; paleta verde/naranja validada para daltonismo (ver comentario en `charts.css`). Cada gráfico tiene su vista en tabla y se puede recorrer con el teclado.
- **Vista previa**: `StorefrontMini` replica el encabezado, banner, buscador y tarjetas de paginaOnce con `storeTheme()`; si cambia el diseño de paginaOnce hay que actualizarla.
