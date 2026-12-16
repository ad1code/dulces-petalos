# Plan: Hito 3 · Entender

**Source PRD**: `.claude/prds/dulces-petalos.prd.md`
**Selected Milestone**: 3 · Entender
**Complexity**: Medium
**Estado**: completado (m10 con 1,5 → «Tres veces cada dos semanas»; m11 retirado)

## Summary
El detalle deja de ser un marcador. Se ve como una ficha de tienda construida solo con los seis datos del contrato (decisión 20): foto, nombre, nombre científico, precio con «IVA incluido», una descripción corta generada y pills con los tres datos de cuidado; el front solo traduce, no añade información (decisión 20). Funciona entrando por URL o recargando, y «Volver al catálogo» tiene destino de reserva. Se añade el header con logotipo y migas en todas las pantallas, el título de la pestaña por pantalla y el foco al cambiar de ruta (revisión de `a11y-architect`).

Decisiones que aplica: 10 (IVA, id opaco), 14 (`useProduct(id)` pide siempre `/api/product/:id`), 16 (CSS Modules, Tabler, `<details>`), 17 (maqueta y tokens), 19 (nombres y carpetas), 20 (ficha de tienda con los datos del contrato).

## Patterns to Mirror
| Category | Source | Pattern |
|---|---|---|
| Hook de datos | `src/features/catalog/useProducts.ts` | Unión de estados, `AbortController`, errores con nombre de `src/api/errors.ts` |
| Lógica pura | `src/features/catalog/searchProducts.ts` | Función pura con tests de tabla; la pantalla solo pinta |
| Pantalla | `src/features/catalog/HomePage.tsx` | `role="alert"` + «Recargar» en el error; axe en cada estado |
| Estilos | `*.module.css` + `src/styles/tokens.css` | Solo tokens, nada de valores sueltos |

## Decisiones menores propuestas (confirmar al aprobar el plan)

| # | Tema | Propuesta | Por qué | Alternativa |
|---|---|---|---|---|
| m10 | Cómo se dice el riego | 0,5 → «Cada dos semanas»; 1 → «Una vez por semana»; **1,5 → «Tres veces cada dos semanas»** (exacto); 2 → «Dos veces por semana»; 3 → «Tres veces por semana». Regla general para cualquier valor: si 1/x es entero, «Cada N semanas»; si x es entero, «N veces por semana»; si 2x es entero, «2x veces cada dos semanas»; si no, «Unas N veces por semana» (redondeado); 0, «Sin riego regular» | Traduce el dato sin perder precisión (decisión 20) | «Una o dos veces por semana»: se lee mejor, pero pierde el dato |
| m11 | ~~Textos del acordeón~~ | Retirado: los consejos por tramo eran información que no da la API (decisión 20) | — | — |
| m12 | «Volver al catálogo» | Enlace a `/`. Si se llegó desde la app, el clic hace `navigate(-1)` (vuelve a donde estaba, con su scroll); si se entró por URL, va a `/` | El enunciado pide «volver atrás en la navegación»; el PRD, destino de reserva | Solo `navigate(-1)`: sacaría de la web a quien entró por un enlace |
| m13 | Header | `src/components/Header.tsx`, compartido (decisión 19). Cada pantalla lo pinta con sus migas, fuera de `<main>` (así es `banner`). Listado: «Catálogo» como página actual sin enlace; detalle: «Catálogo › Nombre»; no encontrado: «Catálogo › No encontrada» | Las migas dependen de los datos de cada pantalla | Un layout en `App` con migas por contexto: más piezas para dos rutas |
| m14 | Estados del detalle en este hito | Cargando mínimo, error con «Recargar» y **no encontrado** (404 → «Esta planta no está en el catálogo», maqueta pantalla 5). Esqueletos e imagen rota, en el hito 4 | Sin el 404 el detalle se rompe con un id inventado | Todo el no encontrado en el hito 4 |
| m15 | Título y foco | `<title>` por pantalla («Catálogo · Dulces Pétalos», «Lengua de suegra · Dulces Pétalos», «Planta no encontrada · Dulces Pétalos»). Al cambiar de ruta (no en la primera carga), el foco va al `h1` con `tabIndex={-1}` | Revisión de accesibilidad, puntos 4 (2.4.2 y 2.4.3) | — |
| m16 | Favicon | El brote del logotipo como `favicon.svg` (ahora da 404) | Pendiente anotado del hito 1 | — |

## Textos de la ficha (m10)

**Descripción corta:** «Planta de {altura} cm que se riega {riego en minúscula}, con fertilizante {nitrogenado | fosforado}.»
Ejemplo: «Planta de 40 cm que se riega cada dos semanas, con fertilizante nitrogenado.»

**Pills** (sin borde, fondo tintado; texto oculto «Riego: », «Fertilizante: », «Altura: »): riego (m10) · «Nitrogenado» / «Fosforado» · «{altura} cm».

**Sin acordeón** (retirado, decisión 20): el front solo traduce el dato.

## Files to Change
| File | Action | Why |
|---|---|---|
| `src/features/catalog/careSheet.ts` (+ test) | CREATE | Función pura: producto → descripción corta y pills (m10) |
| `src/features/catalog/useProduct.ts` (+ test) | CREATE | Estados del detalle con cancelación (decisión 14, m14) |
| `src/components/Header.tsx` (+ `.module.css`, test) | CREATE | Logotipo y migas (m13) |
| `src/features/catalog/ProductDetailPage.tsx` (+ `.module.css`, test) | UPDATE | La ficha (decisión 20), «Volver» (m12), estados (m14) |
| `src/features/catalog/HomePage.tsx`, `src/components/NotFoundPage.tsx` | UPDATE | Header y título |
| `src/lib/usePageTitle.ts` y `src/components/RouteFocus.tsx` (+ tests) | CREATE | Título y foco (m15) |
| `public/favicon.svg`, `index.html` | CREATE / UPDATE | m16 |
| `vite.config.ts` | UPDATE | `careSheet.ts` entra en la medición de cobertura, como el buscador |

## Tasks (un commit cada una)
1. `feat: traduce los cuidados de la planta a lenguaje claro` — `careSheet` con tests de tabla: 0, 0,5, 1, 1,5, 2, 3 y un valor raro (0,7), y los dos fertilizantes.
2. `feat: añade el hook del producto con sus estados` — `useProduct(id)`: cargando, error de red, no encontrado (404), datos; cancelación al salir.
3. `feat: añade el header con logotipo y migas` — en listado y no encontrado; en el listado «Catálogo» sin enlace.
4. `feat: muestra la ficha de producto` — foto, nombre, científico, precio + IVA, descripción, pills, «Volver»; estados de m14; header con «Catálogo › Nombre». Tests: entrar por URL, recargar (montaje directo en la ruta), 404, error y «Recargar», volver con y sin historial, axe en cada estado.
5. `feat: cambia el título y lleva el foco al título en cada pantalla` — m15.
6. `chore: añade el favicon con el logotipo` — m16.

## Validation
- `npm test` (batería, cobertura, axe), `tsc -b`, `npm run lint`, `npm run build`.
- Chrome con el MCP: detalle a 390 y 1440 px, entrar por URL y recargar `/product/:id`, un id inventado, «Volver» con y sin historial. Capturas en `_privado/evidencias/`.

## Acceptance
- [x] El detalle muestra imagen y los seis datos en lenguaje claro como ficha de tienda (decisión 20).
- [x] Funciona entrando por URL y recargando; un id inexistente muestra «no encontrado».
- [x] «Volver al catálogo» vuelve atrás o, si no hay historial de la app, al listado.
- [x] Header con logotipo (enlace a la home) y migas en todas las pantallas.
- [x] Título de pestaña y foco por pantalla.
- [x] Métrica «Ficha en lenguaje claro» cubierta por tests (incluidos 0,5 y 1,5).
