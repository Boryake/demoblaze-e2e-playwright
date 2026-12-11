# Demoblaze E2E - Flujo de compra con Playwright + TypeScript

Automatización E2E de **un único flujo**: la compra completa de un producto en [Demoblaze](https://www.demoblaze.com/) (sitio demo público de e-commerce). Corresponde a la **Parte 2 - Automation, Opción A** del challenge técnico de QA Engineer de Conexa.

## Objetivo

Priorizar **calidad sobre cantidad**: un solo test, bien estructurado, estable y mantenible, que muestre el uso de las capacidades de Playwright (auto-waiting, aserciones web-first, fixtures, manejo de dialogs, espera por red, trace/video/reporte).

## Flujo automatizado

Un spec, un test (`tests/purchase-flow.spec.ts`), dividido en seis pasos con `test.step`:

1. Abrir la home, elegir la categoría **Laptops** y abrir el producto **MacBook air**; leer su precio desde la UI.
2. **Add to cart** y aceptar el alert nativo (se valida que el mensaje sea `Product added`).
3. Ir al **Cart** y verificar producto, precio y total.
4. **Place Order**: completar Name, Country, City, Credit card, Month y Year, y hacer **Purchase**.
5. Verificar la confirmación: mensaje *Thank you for your purchase!* y el comprobante (Id numérico, **Amount** = total del carrito, **Name** y **Card Number** = los ingresados).
6. Cerrar con **OK**.

El número de orden del comprobante se adjunta al reporte (`testInfo.attach`) y como annotation (`order-id`).

## Stack

- [Playwright Test](https://playwright.dev/) `^1.65`
- TypeScript (modo `strict`)
- Node.js 20+ (desarrollado con Node 23)

## Estructura del proyecto

```
demoblaze-e2e-playwright/
├── tests/
│   └── purchase-flow.spec.ts        # El único test (flujo de compra, con test.step)
├── pages/                           # Page Object Model
│   ├── home.page.ts                 # Catálogo, categorías, acceso al carrito
│   ├── product.page.ts              # Detalle de producto + Add to cart (dialog nativo)
│   ├── cart.page.ts                 # Items, precios, total, Place Order
│   └── components/
│       ├── order-modal.component.ts         # Modal "Place order" (formulario)
│       └── confirmation-modal.component.ts  # Confirmación y comprobante
├── fixtures/
│   └── index.ts                     # test.extend: inyecta page objects y datos
├── test-data/
│   ├── buyer.builder.ts             # Builder tipado de los datos del comprador
│   └── products.ts                  # Producto/categoría usados en el flujo
├── utils/
│   └── price.ts                     # Parseo de montos de la UI
├── .github/workflows/playwright.yml # CI (GitHub Actions)
├── playwright.config.ts             # Configuración de Playwright
├── tsconfig.json                    # TypeScript estricto
└── package.json
```

## Decisiones de diseño

- **Page Object Model + componentes**: los selectores viven en `pages/`, el spec solo cuenta la historia del negocio. Los modales (orden y confirmación) son componentes separados porque no son páginas.
- **Fixtures con `test.extend`**: los page objects y el comprador se inyectan por fixture; el spec no hace `new` de nada ni hardcodea datos.
- **Builder de datos** (`BuyerBuilder`): datos por defecto razonables, overrides fluidos, año de vencimiento siempre futuro.
- **Selectores reales y estables**: roles accesibles cuando existen (`getByRole`) y los `id` propios del sitio donde el HTML no ofrece alternativa (por ejemplo `#name`, `#card`, `#totalp`). Se descubrieron inspeccionando el DOM real del sitio, no se inventaron.
- **Dialog nativo**: el listener (`waitForEvent('dialog')`) se registra **antes** del click, se valida el mensaje y se acepta explícitamente.
- **Sin sleeps**: ningún `waitForTimeout`. Se espera por respuestas de red (`/bycat`, `/addtocart`, `/deletecart`) y por aserciones web-first (`expect(locator)`), que reintentan solas.
- **Precio leído de la UI**: el precio esperado se toma de la página del producto y se contrasta con el carrito, el modal, y el comprobante; así el test no se rompe si el catálogo cambia de precio.
- **Evidencia de diagnóstico**: `trace: on-first-retry`, screenshot y video solo en fallas, reporte HTML y número de orden adjunto.
- **El flujo entra siempre por la home**: es el único lugar donde el sitio crea la cookie `user` que identifica el carrito anónimo (`js/index.js`). Las páginas de producto y de carrito no la crean, así que un test que arrancara con un `goto` directo a `prod.html` o `cart.html` en un contexto limpio trabajaría sin sesión propia.
- **Un solo worker y un solo browser (Chromium)**: es un único flujo contra un sitio público compartido; paralelizar no aporta y agrega ruido.

## Requisitos

- Node.js 20 o superior y npm
- Conexión a internet (el test corre contra el sitio público)

## Instalación

```bash
npm install
npx playwright install chromium
```

## Cómo ejecutar

| Acción | Comando |
| --- | --- |
| Headless (default) | `npm test` |
| Con el navegador visible | `npm run test:headed` |
| UI Mode (time travel, ideal para depurar) | `npm run test:ui` |
| Modo debug (Inspector) | `npm run test:debug` |
| Verificar estabilidad (3 corridas seguidas) | `npx playwright test --repeat-each=3` |
| Abrir el reporte HTML | `npm run report` |
| Chequeo de tipos | `npm run typecheck` |

### Ver un trace

El trace se genera en el primer reintento de un test que falla (en CI hay 2 reintentos). Para forzarlo en una corrida local:

```bash
npx playwright test --trace on
npx playwright show-trace test-results/<carpeta-del-test>/trace.zip
```

También se puede abrir desde el reporte HTML (`npm run report`), dentro del detalle del test.

### Variables de entorno

- `BASE_URL`: sobreescribe la URL base (por defecto `https://www.demoblaze.com`).
- `CI`: si está definida, activa 2 reintentos y `forbidOnly`.

## Integración continua

`.github/workflows/playwright.yml` corre en cada push/PR a `main` (y manualmente): instala dependencias y Chromium, hace el chequeo de tipos, ejecuta el test y sube como **artifacts** el reporte HTML (`playwright-report`) y los resultados (`test-results`: trace, screenshots y video cuando hay reintentos o fallas).

## Limitaciones conocidas

- Es un **sitio demo público y compartido**: puede ser lento o estar caído, y sus datos (por ejemplo precios) podrían cambiar. Por eso el precio se lee de la UI.
- **La latencia del backend es muy variable.** El 10/12/2026 `api.demoblaze.com` respondió en unos 0,2 s en una corrida y en unos 4,5 s por llamada en otra (medido con `curl`, cinco de cinco). El flujo encadena cerca de ocho llamadas, así que con los timeouts iniciales (10 s por aserción, 60 s por test) el test falló solo por lentitud. Los timeouts de `playwright.config.ts` están dimensionados para el caso lento: 120 s por test, 30 s por aserción, 15 s por acción y 45 s por navegación. No hay sleeps: cuando el sitio responde rápido el test termina en segundos.
- No hay entorno de pruebas propio: cada corrida escribe en el backend del demo (agrega un item al carrito con `/addtocart` y lo vacía con `/deletecart` al comprar). La orden en sí no se persiste: el `Id` del comprobante lo genera el navegador con `Math.random()` en `js/cart.js`, por eso el test solo valida que sea numérico.
- El carrito de Demoblaze se asocia a una sesión anónima del navegador; Playwright abre un contexto limpio por test, así que no hay estado compartido entre corridas.
- Solo se ejecuta en Chromium. Agregar Firefox/WebKit es un cambio de una línea en `projects` de `playwright.config.ts`, pero no se incluyó para mantener el alcance acotado a un flujo.
- Alcance deliberado: un único flujo feliz. No se incluyen casos negativos ni otros flujos, según la consigna.
