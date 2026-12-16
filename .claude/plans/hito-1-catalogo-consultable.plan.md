# Plan: Hito 1 · Catálogo consultable

**Source PRD**: `.claude/prds/dulces-petalos.prd.md`
**Selected Milestone**: 1 · Catálogo consultable
**Complexity**: Medium

## Summary
Dejar el proyecto arrancable con `start`, `build` y `test`, con la API falsa propia respondiendo a las dos rutas del contrato, la capa de API tipada y validada, el hook de la lista con caché de sesión y una home que lista todos los productos, hasta 4 por fila, en HTML semántico sin decisiones visuales (el diseño llega en paralelo, decisión 17). Cada tarea es un commit pequeño con Conventional Commits.

Decisiones que aplica: 10 (id opaco y texto), 12 (React + TS + Vite), 13 (API falsa propia + MSW en tests), 14 (capa de API + hooks propios), 15 (Vitest + Testing Library + MSW + jsdom), 16 (CSS Modules, tokens en `src/styles/tokens.css`, vacíos hasta la maqueta), 17 (diseño en paralelo), 18 (imágenes de Unsplash servidas por la API falsa), 19 (nombres y carpetas).

## Patterns to Mirror
| Category | Source | Pattern |
|---|---|---|
| Naming | Decisión 19 del PRD | Componentes `PascalCase.tsx`, hooks `useX.ts`, utilidades con el nombre de lo que exportan, carpetas en kebab-case, exportaciones con nombre, clases CSS en kebab-case expuestas en camelCase. Este hito fija el patrón para los siguientes. |
| Errors | — | Sin precedente. Se crea aquí: la capa de API lanza errores con nombre (`NotFoundError`, `NetworkError`, `ContractError`); las pantallas solo conocen esos tipos. |
| Tests | — | Sin precedente. Se crea aquí: test junto al archivo (`x.test.ts`), MSW con los mismos datos que la API falsa, Testing Library buscando por rol y texto. |

## Decisiones menores propuestas (confirmar al aprobar el plan)
Tienen una opción convencional; van aquí en vez de como pregunta. Si alguna no te convence, se convierte en pregunta.

| # | Tema | Propuesta | Por qué | Disparador / alternativa |
|---|---|---|---|---|
| m1 | Enrutador | React Router en modo declarativo (`BrowserRouter`, `Routes`), paquete `react-router` (verificado: el modo declarativo sigue en la versión actual) | Estándar, sin loaders (decisión 14) y fácil de defender | TanStack Router si se quisieran rutas tipadas; no compensa para dos rutas |
| m2 | Validar el contrato | Función de comprobación escrita a mano (type guard), sin Zod | Un solo tipo de 8 campos; una dependencia no se justifica | Zod cuando la API crezca o haya formularios (backoffice) → README |
| m3 | Gestor de paquetes y Node | npm; versión de Node fijada en `engines` y `.nvmrc` a la LTS que soporte Plesk | Quien clone no necesita nada más; Plesk puede ir por detrás del Node 26 local | — |
| m4 | Calidad de código | El linter que trae la plantilla de Vite: en la versión actual es **oxlint**, no ESLint (comprobado al crear el proyecto); sin Prettier | Cero configuración extra; el formato lo mantiene el editor | Prettier si entra más gente al repo |
| m5 | Estructura de carpetas | Decisión 19 del PRD: `src/api/` (contrato, cliente, errores), `src/features/catalog/` (las dos vistas, sus hooks, componentes y estilos), `src/components/` (lo compartido, cuando haga falta), `src/lib/` (formato), `src/styles/` (tokens y base), `src/test/` (setup y MSW), `server/` (API falsa) | Por funcionalidad, como pide ECC; capa de API aislada de las pantallas | Segunda funcionalidad → confirma `features/` |
| m6 | Datos del mock | Unas 12 plantas comunes de floristería con nombres reales (3 filas completas para ver los 4 por fila); ids opacos tipo `"p7k2x"`, no derivados del nombre; los dos fertilizantes representados | Regla contra el autoengaño del PRD; decisión 10 | — |
| m7 | Precio en la tarjeta | `Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })` en `src/lib/formatPrice.ts` | El ITEM del enunciado lleva precio; formato español nativo, sin dependencias | — |
| m8 | Navegación a detalle | La tarjeta enlaza a `/product/:id`; la ruta existe con un marcador mínimo que se completa en el hito 3; ruta comodín con «página no encontrada» | «Al seleccionar un producto, se navega a su detalle» es del listado | — |
| m9 | Versiones de las dependencias | La última versión con al menos dos semanas desde su publicación (`npm view <paquete> time`) | Una versión recién publicada que venga rota o comprometida suele detectarse en sus primeros días; dos semanas no cuestan nada en una prueba | Si un parche de seguridad exige una versión más nueva, se instala con su porqué en el commit |

**Imágenes de `imgUrl`:** resuelta por la decisión 18 (Unsplash, descargadas al repo y servidas por la API falsa).

## Files to Change
| File | Action | Why |
|---|---|---|
| `package.json` | CREATE | Plantilla de Vite; scripts `start`, `build`, `test`; `engines` |
| `.nvmrc` | CREATE | Versión de Node fijada (m3) |
| `vite.config.ts` | CREATE | Plugins de React y API falsa; configuración de Vitest y de CSS Modules (`localsConvention`) |
| `index.html`, `src/main.tsx`, `src/App.tsx` | CREATE | Entrada y rutas (m1, m8) |
| `src/styles/tokens.css` | CREATE | Variables CSS de los tokens, vacías hasta la maqueta (decisiones 16 y 17); sustituye a `src/index.css` |
| `src/styles/global.css` | CREATE | Base mínima |
| `server/products.ts` | CREATE | Datos del mock (m6) compartidos por la API falsa y por MSW |
| `server/fakeApi.ts` | CREATE | Manejador de las dos rutas + 404, sin dependencias |
| `server/vitePlugin.ts` | CREATE | Monta el manejador en el servidor de desarrollo de Vite |
| `src/api/product.ts` | CREATE | Tipo `Product` del contrato y comprobación de forma (m2) |
| `src/api/errors.ts` | CREATE | `NotFoundError`, `NetworkError`, `ContractError` |
| `src/api/client.ts` | CREATE | `getProducts()`, `getProduct(id)` |
| `src/features/catalog/useProducts.ts` | CREATE | Estados, cancelación, caché de sesión, reintentar |
| `src/features/catalog/HomePage.tsx`, `ProductGrid.tsx`, `ProductCard.tsx` | CREATE | Listado semántico, hasta 4 por fila |
| `src/features/catalog/ProductGrid.module.css`, `ProductCard.module.css` | CREATE | Solo lo estructural (rejilla de 1 a 4 columnas); el aspecto llega con la maqueta |
| `src/lib/formatPrice.ts` | CREATE | m7 |
| `src/test/setup.ts`, `src/test/server.ts` | CREATE | Testing Library + MSW con los datos de `server/products.ts` |
| `src/test/expectNoAxeViolations.ts` | CREATE | Ayudante de axe que importan los tests de pantalla (decisiones 15 y 19) |
| `*.test.ts(x)` junto a cada pieza | CREATE | Ver tareas |

## Tasks
Cada tarea termina en un commit. Las versiones se comprueban con `npm view` y la documentación antes de instalar.

### Task 1: Esqueleto del proyecto
- **Estado**: hecha (commit `4b76e8a`).
- **Action**: crear con la plantilla `react-ts` de Vite; añadir `start` (además de `dev`), `.nvmrc` y `engines`; comprobar que `.gitignore` ya cubre `node_modules`, `dist` y `coverage`.
- **Mirror**: decisión 12; trampa de `start` anotada.
- **Validate**: `npm start` abre la app; `npm run build` genera `dist/`.
- **Commit**: `chore: inicializa proyecto con Vite, React y TypeScript`

### Task 2: Entorno de tests
- **Estado**: hecha (commit `c0967d6`). Instaladas con m9: jsdom 31.0.1, user-event 14.6.13 y MSW 3.0.7 (en MSW 3 la opción es `onUnhandledFrame`).
- **Action**: instalar Vitest, Testing Library (react, jest-dom, user-event), jsdom, MSW, `axe-core` y `@vitest/coverage-v8`; configurar `test` en `vite.config.ts` (umbral de cobertura del 80 % en la capa de API, las utilidades y los hooks) y `src/test/setup.ts`; el ayudante de axe en `src/test/expectNoAxeViolations.ts`, que importan los tests de pantalla; script `test` = `vitest run --coverage`; un test de humo que renderiza `App`.
- **Mirror**: decisión 15.
- **Validate**: `npm test` pasa en verde, termina (no se queda en modo vigilancia) y aplica el umbral de cobertura.
- **Commit**: `test: configura Vitest, Testing Library, MSW, axe y cobertura`

### Task 3: Estilos base y enrutado
- **Estado**: hecha (commit `4f91620`). React Router 8.5.3 (m9). Vitest procesa los `.module.css` (`test.css.include`); sin eso devuelve un objeto que inventa un nombre para cualquier clase y el test pasaría sin comprobar nada.
- **Action**: crear `src/styles/tokens.css` (vacío hasta la maqueta) y `src/styles/global.css` (base mínima), sustituyendo a `src/index.css`; `css.modules.localsConvention: 'camelCaseOnly'` en `vite.config.ts`; React Router con `/`, `/product/:id` (marcador) y `*` (no encontrado).
- **Mirror**: decisiones 16, 19 y m1, m8.
- **Validate**: test de rutas: `/` muestra la home, `/product/abc` el marcador, `/otra` el no encontrado; un test comprueba que una clase en kebab-case se lee en camelCase.
- **Commit**: `feat: añade enrutado de la SPA y estilos base`

### Task 4: Datos del mock y API falsa
- **Estado**: hecha (commit `4c022ea`). El doble trabaja con Request/Response estándar (mismo código en Vite, Node y tests); responde 405 a lo que no sea GET; sirve solo las imágenes que usa algún producto. `tsconfig.node.json` incluye `server/`. Comprobado con `curl` en desarrollo: lista (12), uno, 404, imagen webp y ruta de la SPA.
- **Aplica**: la decisión 18 (imágenes).
- **Action**: `server/products.ts` con ~12 plantas (m6); `server/fakeApi.ts` responde `GET /api/product` (lista) y `GET /api/product/:id` (objeto o 404 con cuerpo de error); `server/vitePlugin.ts` lo monta en desarrollo. Nada más: sin `?q=`, sin escritura.
- **Mirror**: decisión 13 y su límite.
- **Validate**: tests del manejador (lista completa con la forma del contrato, id existente, id inexistente → 404, id con mayúsculas o espacios → 404); con `npm start`, `curl localhost:5173/api/product` y `/api/product/<id>` responden.
- **Commit**: `feat: añade API falsa con las dos rutas del contrato`

### Task 5: Capa de API
- **Estado**: hecha (commits `bf990f5` y `9798034`). MSW delega por defecto en el mismo doble (`handleFakeApiRequest`): una sola definición del contrato. Para eso los tests tienen su propia configuración de tipos (`tsconfig.test.json`, con Node); la app sigue sin APIs de Node. Errores HTTP distintos de 404 → `NetworkError` (reintentable). En MSW 3, `delay`, `http` y `HttpResponse` se importan de `msw`.
- **Action**: tipo `Product` con `fertilizerType: 'nitrogen' | 'phosphorus'` e `id: string`; comprobación de forma; `getProducts()` y `getProduct(id)` con `encodeURIComponent(id)`; errores con nombre; base de la URL relativa (`/api`) para no depender del dominio.
- **Mirror**: decisión 14 (parte fija); patrón de errores que se crea aquí.
- **Validate**: tests con MSW: respuesta válida → datos tipados; 404 → `NotFoundError`; fallo de red → `NetworkError`; campo que falta o fertilizante desconocido → `ContractError`; id con caracteres raros se codifica.
- **Commit**: `feat: añade capa de API tipada con errores con nombre`

### Task 6: Hook `useProducts`
- **Estado**: hecha (commits `2482cbd` y `a6302bc`). Antes, `react/exhaustive-deps` activada en oxlint (lo piden las reglas de React de ECC). Estado como unión discriminada (sin booleanos que permitan estados imposibles). El test de desmontar comprueba que la petición se cancela de verdad: con `controller.abort()` quitado, falla. En modo estricto de React, en desarrollo, el primer montaje hace dos peticiones (monta, desmonta y vuelve a montar); en producción, una.
- **Action**: estados `loading | error | success`; cancelación con `AbortController` al desmontar; la lista se guarda en memoria durante la sesión; `retry()` la vacía y vuelve a pedir. `useProduct(id)` queda para el hito 3.
- **Mirror**: decisión 14.
- **Validate**: tests: pasa por cargando y llega a datos; error de red → estado de error; `retry` vuelve a pedir; volver a montar no repite la petición (MSW cuenta las llamadas); desmontar a mitad no avisa de actualizar un componente desmontado.
- **Commit**: `feat: añade hook de productos con caché de sesión`

### Task 7: Home con el listado
- **Estado**: hecha (commit `9a1ceb3`). Comprobado en Chrome con el MCP de ECC: /api/product y las 12 imágenes con 200; columnas 1/2/3/4 a 500/700/1000/1920 px; pulsar la imagen cae en el enlace. Pendiente: la consola muestra un 404 de `/favicon.ico` (no hay icono declarado).
- **Action**: `HomePage` usa `useProducts`; `ProductGrid` como lista (`<ul>`) en rejilla de 1/2/3/4 columnas según el ancho, nunca más de 4, definida en `ProductGrid.module.css` solo con lo estructural; `ProductCard` con imagen (`alt` con el nombre), nombre, nombre científico y precio formateado, enlazando a `/product/:id`; cargando y error con un texto mínimo y botón «Reintentar» (el tratamiento completo es del hito 4).
- **Mirror**: decisiones 16 y 17 (HTML semántico, sin aspecto); m7, m8.
- **Validate**: tests de integración con MSW: muestra todos los productos de la API; cada tarjeta tiene imagen, nombre, nombre científico y precio en formato español; el enlace lleva a `/product/<id>`; error → «Reintentar» vuelve a pedir y muestra la lista. axe sin violaciones en la home. Comprobación con el MCP de Chrome DevTools de ECC: la petición a `/api/product` sale en la pestaña de red y la consola está limpia.
- **Commit**: `feat: lista los productos en la home`

## Validation
```bash
npm ci            # en un clon limpio
npm run build     # compila sin errores de tipos
npm test          # todo en verde y termina
npm start         # la home lista los productos; /api/product responde
```

## Risks
| Risk | Likelihood | Mitigation |
|---|---|---|
| Versiones nuevas con cambios respecto a lo que se conoce (React, React Router, MSW, Vitest) | Media | Comprobar en la documentación antes de cada instalación |
| `npm test` se queda en modo vigilancia y no termina | Alta si se olvida | `test` = `vitest run` |
| Node local (26) más nuevo que el de Plesk | Media | Fijar `engines` y `.nvmrc` a una LTS; comprobarlo en el hito 5 |
| La caché de sesión se filtra entre tests | Media | Función para vaciarla, llamada en el `setup` de los tests |
| MSW intercepta en tests pero el plugin de Vite responde distinto | Baja | Ambos leen `server/products.ts`; los tests del manejador cubren el contrato real |
| Imágenes externas que caducan o bloquean | Media | Decisión 18: imágenes en el repo, servidas por la API falsa; la imagen rota se prueba en el hito 4 con MSW, no con datos rotos |
| La maqueta pide otra estructura | Baja | El wireframe fija la estructura; HTML semántico fácil de reestilar |

## Acceptance
- [x] `start`, `build` y `test` funcionan en un clon limpio (comprobado: `npm ci`, 67 tests, compilación y /api/product con 200; el clon no contiene `_privado/`, `.claude/` ni `CLAUDE.md`)
- [x] `GET /api/product` y `GET /api/product/:id` responden con el contrato exacto; id inexistente → 404
- [x] La home lista todos los productos, hasta 4 por fila
- [x] Capa de API y hook con tests de éxito, 404, red y contrato roto
- [x] axe sin violaciones y cobertura ≥ 80 % en API, utilidades y hooks
- [x] Commits pequeños con Conventional Commits (diez en total: los siete previstos más el ajuste de datos, la configuración de tipos de los tests y el linter)
- [x] Patrones de nombres, errores y tests fijados para los hitos siguientes
