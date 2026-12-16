# Plan: Hito 4 · Robustez

**Source PRD**: `.claude/prds/dulces-petalos.prd.md`
**Selected Milestone**: 4 · Robustez
**Complexity**: Medium
**Estado**: completado. Arreglos de la puerta de acabado: `5cc1748`, `8511cf4`, `09cbea3`, `e34a9a1` (más `8e8c821`, migas). Pendiente fuera del hito: pasada manual de Alberto con VoiceOver, alto contraste y movimiento reducido.

## Summary
Cerrar los estados que quedan a medias y demostrar el acabado. Cargando pasa a esqueletos con el tamaño final; la imagen rota tiene su fallback; la página de ruta inexistente toma el diseño; los mensajes de estado y los botones, hoy duplicados en dos hojas de estilo, pasan a piezas compartidas. Una petición que no responde deja de cargar para siempre. Al final, la puerta de acabado de `frontend-design-direction` (decisión 15): pasada a mano en navegador real y registro de evidencias validado con su comprobador.

Estado de partida (ya hecho en los hitos 2 y 3, con test): error con «Recargar» en listado y detalle, sin resultados con pills de corrección, no encontrado del detalle (404), foco y títulos.

## Patterns to Mirror
| Category | Source | Pattern |
|---|---|---|
| Estados | `HomePage.tsx`, `ProductDetailPage.tsx` | `role="alert"` + «Recargar» en el error; región `status` |
| Estilos | `*.module.css` + `tokens.css` | Solo tokens |
| Tests | `ProductDetailPage.test.tsx` | Por rol y texto, MSW para provocar fallos, axe en cada estado |

## Decisiones menores propuestas (confirmar al aprobar el plan)

| # | Tema | Propuesta | Por qué | Alternativa |
|---|---|---|---|---|
| m17 | Piezas compartidas | `StateMessage` (título, texto, acción; variante de error) y `Button` (botón y enlace con el mismo aspecto) en `src/components/`. Hoy `.state-message` y `.button` están copiados en `HomePage.module.css` y `ProductDetailPage.module.css`, y la página no encontrada los necesitaría por tercera vez | ECC pide no duplicar; tres usos justifican la pieza (decisión 19: `components/` para lo compartido) | Copiar una tercera vez |
| m18 | Esqueletos | Listado: 8 tarjetas con la forma final (foto 4:5, dos líneas), `aria-hidden`, brillo solo sin `prefers-reduced-motion`. Detalle: bloque de foto y ficha con 4 líneas. El texto «Cargando…» visible desaparece (lo dice la región `status`) | Nada salta al llegar los datos (maqueta, pantalla 3); decisión 10 (sin animaciones elaboradas: un brillo y se apaga si se pide) | Mantener el texto «Cargando…» |
| m19 | Imagen rota | `ProductImage` con `onError`: en la tarjeta, recuadro con icono y «Imagen no disponible» (texto visible; la foto de la tarjeta ya era decorativa); en el detalle, `role="img"` con «{nombre} (imagen no disponible)». Se reinicia si cambia la URL | Maqueta, pantalla 1; revisión de accesibilidad punto 7 | — |
| m20 | Petición que no responde | Si `/api/product` o `/api/product/:id` no responde en **10 s**, se cancela y se trata como error de red: sale «Recargar». Hecho en `client.ts` con un temporizador que combina con la cancelación existente | Hoy, si el servidor se cuelga, la pantalla carga para siempre: es el estado que falta | Sin límite; o 5 s (corta conexiones lentas de móvil) |
| m21 | Respuesta que no cumple el contrato | Test de pantalla: si la API devuelve datos con otra forma, el listado y el detalle muestran el error con «Recargar» (la capa de API ya lanza `ContractError`, falta comprobar qué ve el usuario) | Edge case del contrato que valoran | — |
| m22 | Ruta inexistente | La página «no encontrada» toma el diseño con `StateMessage` y «Volver al catálogo» como botón | Hoy es HTML sin estilos | — |
| m23 | Puerta de acabado (decisión 15) | Registro JSON del comprobador de `frontend-design-direction` (`check-evidence.js`) en `_privado/evidencias/`: anchos 390x844, 768x1024 y 1440x900; estados cargando, vacío, error, parcial (imagen rota) y éxito con su captura; «permiso» no aplica (no hay cuentas). Pasada a mano: teclado de punta a punta, VoiceOver, zoom al 200 %, alto contraste (emulado), movimiento reducido. Lighthouse de accesibilidad con el MCP | Es lo que la decisión 15 dejó para este hito; el comprobador rechaza registros incompletos | Solo capturas sin registro |

## Files to Change
| File | Action | Why |
|---|---|---|
| `src/components/StateMessage.tsx`, `Button.tsx` (+ `.module.css`, tests) | CREATE | m17 |
| `src/features/catalog/HomePage.*`, `ProductDetailPage.*` | UPDATE | Usar las piezas, esqueletos (m18) |
| `src/features/catalog/ProductSkeleton*.tsx` (+ css) | CREATE | m18 |
| `src/features/catalog/ProductImage.tsx` (+ css, test) | CREATE | m19 |
| `src/api/client.ts` (+ test) | UPDATE | m20 |
| `src/components/NotFoundPage.tsx` | UPDATE | m22 |
| `_privado/evidencias/acabado.json` y capturas | CREATE | m23 (fuera del repo) |

## Tasks (un commit cada una; la 6 no lleva commit)
1. `refactor: extrae los mensajes de estado y los botones a piezas compartidas` — m17, sin cambio visible; los tests existentes siguen en verde.
2. `feat: enseña esqueletos con el tamaño final mientras carga` — m18.
3. `feat: muestra un aviso cuando la imagen no carga` — m19. Tests con `fireEvent.error` en tarjeta y detalle: precio y enlace siguen ahí.
4. `feat: da por fallida una petición que no responde en 10 segundos` — m20 (temporizadores falsos) y m21.
5. `feat: da el diseño a la página no encontrada` — m22.
6. Puerta de acabado — m23. Si la pasada encuentra fallos, cada arreglo es su propio commit `fix:`.

## Validation
- `npm test` (cobertura, axe en cada estado), `tsc -b`, `npm run lint`, `npm run build`.
- Chrome con el MCP en los tres anchos; red lenta y sin red emuladas para cargando y error; imagen rota forzando una URL que no existe.
- `node <ecc>/skills/frontend-design-direction/scripts/check-evidence.js _privado/evidencias/acabado.json` pasa.

## Acceptance
- [x] Cargando, error con «Recargar», sin resultados, no encontrado e imagen rota tratados y con test (resultado del hito 4 en el PRD).
- [x] Ninguna pantalla se queda cargando para siempre.
- [x] Sin estilos duplicados para mensajes y botones.
- [x] Registro de evidencias aceptado por el comprobador, con lo no probado declarado como tal.
