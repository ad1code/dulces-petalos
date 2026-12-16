# Plan: Hito 6 · Entrega

**Source PRD**: `.claude/prds/dulces-petalos.prd.md`
**Selected Milestone**: 6 · Entrega
**Complexity**: Low
**Estado**: completado. App enlazada: https://flores.adicodev.com

## Summary
Escribir el README del repo público: cómo arrancarlo, qué cumple del enunciado, las decisiones con su porqué y sus descartes, los límites conocidos con lo que haría saltar cada mejora, y los créditos. El resultado del hito en el PRD es «README con decisiones, descartes, IVA, paginación, migración a TanStack Query y visión; histórico limpio». La URL publicada entra cuando la otra conversación cierre el hito 5.

Fuentes: la lista «Para el README» del PRD; los disparadores marcados «(README)» en las decisiones 1, 9, 10, 14, 15, 16, 18 y 21; la sección «Visión fuera de hitos»; las notas de obstáculos de los planes. Nada sale de DEFENSA (es bitácora, no fuente).

## Decisiones menores propuestas (confirmar al aprobar el plan)

| # | Tema | Propuesta | Por qué | Alternativa |
|---|---|---|---|---|
| m24 | Idioma | Español | El enunciado, la interfaz y los commits están en español | Inglés: más alcance, pero rompe la coherencia con el resto del repo |
| m25 | Forma | Un solo `README.md` de unas 200 líneas, con índice; cada decisión en 2 o 3 líneas (qué, por qué, qué se descartó). Lo largo se queda en el PRD, que es privado | Quien evalúa lo lee en la portada de GitHub; corto y escaneable | README corto más `docs/decisiones.md` con el registro completo: más detalle público, pero duplica el PRD y hay que mantenerlo a la par |
| m26 | Uso de IA | Una sección breve y honesta: se usó IA como asistente; cada decisión la tomó Alberto entre opciones valoradas; propuestas que se rechazaron (el acordeón de cuidados, el `vitest-axe` abandonado, la serif por defecto) | El enunciado valora «criterio por encima de lo que una IA genera por defecto» y lo va a preguntar | No mencionarlo: se sabrá en la revisión y es mejor que esté escrito |
| m27 | Obstáculos | Sección «Obstáculos y cómo se resolvieron», que el enunciado recomienda: MSW 3 (`onUnhandledFrame`), CSS Modules que pasaban el test sin configurar (proxy de Vitest), la búsqueda de Alberto que rompió la regla «todas las palabras», el foco que no volvía al listado, el acordeón retirado por no venir de la API, la imagen que no carga en `https` detrás del proxy (si sale en el hito 5) | Lo pide el enunciado: «se recomienda anotar obstáculos» | — |
| m28 | Licencia | `LICENSE` MIT para el código, aclarando en el README que las fotos son de Unsplash con su licencia y la fuente Onest va con OFL (`src/assets/fonts/OFL.txt`) | Repo público sin licencia = nadie puede reutilizarlo legalmente; MIT es lo habitual | Sin licencia (todos los derechos reservados) |
| m29 | Histórico | Revisión del `git log` contra Conventional Commits y «uno por paso» antes de cerrar; sin reescribir lo ya publicado | Lo valora el enunciado; reescribir historia pública rompe clones | — |

## Estructura del README (propuesta)
1. **Dulces Pétalos** — una línea de qué es; enlace a la app publicada (hito 5); captura del listado y de la ficha (en `docs/`, si m25 lo admite, o sin capturas).
2. **Arrancar** — Node ≥ 22.12 (`.nvmrc`), `npm ci`, `npm start`, `npm run build`, `npm test` (incluye cobertura y accesibilidad). La API falsa arranca sola con `start`.
3. **Qué cumple del enunciado** — checklist: dos vistas, hasta 4 por fila, búsqueda por nombre y nombre científico al escribir, navegación al detalle y vuelta, header con logo y migas, ITEM, IMAGE y DESCRIPTION con sus campos, contrato de la API, SPA sin SSR, scripts.
4. **Más allá de lo pedido** — búsqueda tolerante a faltas con pills de corrección y su batería fijada antes del código; estados (cargando, error, sin resultados, no encontrado, imagen rota, API colgada); accesibilidad (axe en cada estado, contraste de tokens, foco y títulos); API falsa propia, la misma en desarrollo, tests y producción.
5. **Decisiones** — una línea de qué y por qué, más lo descartado: React + TS + Vite; API falsa propia + MSW; capa de API + hooks propios; Vitest + Testing Library; CSS Modules + tokens; buscador; ficha que solo traduce; IVA; Dokploy.
6. **Límites conocidos y qué haría saltar cada mejora** — la lista «Para el README»: paginación y búsqueda en servidor, TanStack Query al escribir datos, Radix o UI SDK con componentes complejos, Tailwind + shadcn y Storybook con el backoffice, CDN de imágenes, Playwright con despliegues frecuentes, stock, filtros, idiomas, sinónimos («sansevieria»), «rosa» → hibisco.
7. **Visión** — la sección «Visión fuera de hitos», en 5 líneas.
8. **Obstáculos** (m27). 9. **Uso de IA** (m26).
10. **Estructura del código** — las carpetas de la decisión 19, una línea cada una.
11. **Créditos y licencia** — autores de las fotos (de `_privado/imagenes-candidatas.md`, solo nombre y enlace a Unsplash), Onest (OFL), Tabler Icons (MIT); licencia del código (m28).

## Tasks
1. `docs: añade el README` — secciones 1 a 11 (la URL como pendiente si el hito 5 no ha cerrado).
2. `chore: añade la licencia MIT` — si m28 sale adelante.
3. Revisión del histórico (m29), sin commit.
4. Cuando cierre el hito 5: `docs: enlaza la app publicada`.

## Validation
- Revisión del README contra el enunciado y la lista «Para el README»: nada pendiente sin escribir.
- Ninguna mención a la empresa, datos personales ni rutas locales (búsqueda en el diff).
- Los comandos del README, ejecutados tal cual en un clon limpio.
- Enlaces del README comprobados.

## Acceptance
- [x] README con decisiones, descartes, IVA, paginación, migración a TanStack Query y visión.
- [x] Créditos de fotos, fuente e iconos.
- [x] Histórico revisado (36 commits, todos en Conventional Commits).
- [x] URL publicada enlazada (`a677ec4`).
