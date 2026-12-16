# Dulces Pétalos · Catálogo

## Problem
El cliente de una floristería busca las plantas por el nombre que ha oído, lo escribe mal y no las encuentra; cuando las encuentra, no sabe cuánto regarlas, qué fertilizante llevan ni qué tamaño tienen, así que compra a ciegas. El coste de no resolverlo: no compra porque no encuentra la planta, o la compra sin saber cuidarla, le decepciona o se le muere y deja una mala reseña. La información existe, pero suelta: los cuidados generales están en Google y el producto concreto, con su precio, solo en la tienda (decisiones 3 y 4).

Contexto: Dulces Pétalos es ficticia. Esto es una prueba técnica con enunciado cerrado que se cumple al pie de la letra; el catálogo se plantea como la cara pública de un sistema de gestión, sin pasarse de ingeniería (decisión 1).

## Evidence
Fuente: unas 370 reseñas de Google Maps de floristerías, tiendas de plantas y viveros de Madrid, más foros y Trustpilot. **Sesgos declarados:** se leyeron de peor a mejor (las quejas pesan más de lo real) y son sobre todo tiendas físicas, no tiendas online. Cada afirmación lleva su nivel (decisión 6).

| Afirmación | Nivel | Sostiene |
|---|---|---|
| La gente escribe los nombres de oídas («ibiscus», «yedras», «estephania erecta», «bontsai») | Directa | 3, 4b, 8 |
| Faltan nombre y datos de las plantas; un cliente pide nombre, interior o exterior y riego | Directa | 3, 4 |
| El personal no sabe nombres ni cuidados; los elogios llegan cuando sí asesora | Directa | 2, 4 |
| La web anuncia productos que la tienda no tiene | Directa | 1, 3 (D) |
| Precios sin etiqueta, sin IVA o distintos entre la web y la tienda | Directa | 1, 3 (C), 10 |
| Se sustituyen productos de un pedido sin avisar | Directa | 1 |
| Plantas que mueren a los pocos días o semanas; el tamaño decepciona | Directa | 3 |
| Nadie menciona el fertilizante; nadie se queja del móvil | Directa (por ausencia) | Fase técnica |
| Parte de las muertes se deben a no saber cuidarlas (y no a plagas) | Indirecta | 3 |
| El personal usaría el catálogo en el mostrador | Indirecta | 2 |
| Las quejas de la trastienda vienen de no tener una fuente única de verdad | Indirecta | 1 |
| El cliente busca en Google o usa apps de identificación | Supuesto | 4 |
| Las reseñas públicas le cuestan clientes a cualquier tienda del sector | Supuesto | 5 |

## Users
- **Primary**: el cliente no experto que compra. Recuerda el nombre de oídas; entra para ver si tienen una planta, cuánto cuesta y cómo se cuida. Manda en las dudas de diseño.
- **Secondary**: el personal de la tienda, que usa el mismo catálogo en el mostrador para asesorar. No añade alcance; justifica decisiones (búsqueda por nombre científico, ficha legible de un vistazo).
- **Vision**: el dueño o gestor, que necesitaría gestionar productos, precios y stock en una fuente única. No usa las dos vistas; justifica la organización del código y la visión del README.
- **Not for**: compradores que quieren pedir o pagar online, proveedores o viveros que consultan precios sin IVA, y quien necesite gestionar el catálogo.

## Hypothesis
Creemos que **un catálogo con una búsqueda tolerante a cómo escribe la gente y una ficha que traduce los datos a lenguaje claro** resolverá **que el cliente no encuentre la planta o la compre sin saber cuidarla** para **el cliente no experto**.
Sabremos que acertamos cuando **las búsquedas con faltas reales de las reseñas encuentren la planta correcta y la ficha muestre precio, riego, fertilizante y altura en español y con unidades, comprobado con tests** (decisión 7).

Regla contra el autoengaño: el mock usa plantas comunes de floristería con sus nombres reales, y la batería de búsquedas de prueba se fija antes de escribir el buscador.

## Success Metrics
| Metric | Target | How measured |
|---|---|---|
| Batería de búsquedas con faltas (fijada de antemano) | 100 % encuentran la planta correcta; ninguna aproximada se presenta como exacta | Tests automáticos |
| Ficha en lenguaje claro | Precio en euros con formato español, riego por semana, fertilizante en español, altura en cm; descripción corta y pills generadas solo con esos datos, para cada valor de riego (incluidos 0,5 y 1,5) y cada fertilizante (decisión 20) | Tests automáticos |
| Accesibilidad y cobertura | axe sin violaciones en cada pantalla; cobertura ≥ 80 % en API, utilidades y hooks | `npm test` |
| Requisitos del enunciado | 100 % | Checklist del enunciado contra la app |
| Scripts | `start`, `build` y `test` funcionan en un clon limpio | Ejecutarlos tras clonar e instalar |
| Publicación | La app abre en su subdominio de Dokploy y recargar `/product/:id` no da 404 | Comprobación manual en producción |
| Consultas observables | Las llamadas a `/api/product` y `/api/product/:id` son peticiones HTTP reales y se ven en el navegador y en los registros del servidor | Herramientas del navegador y registros del contenedor en Dokploy |
| Histórico | Commits pequeños, uno por paso, Conventional Commits | `git log` |
| Tiempo | Unas 5 horas | Registro propio |

**Resultado (11-12-2026):**
- *Requisitos del enunciado:* 100 %, comprobados punto por punto; los scripts, en un clon limpio del repo público.
- *Estructura de los mockups:* respetada. Listado: HEADER arriba a todo el ancho, SEARCH arriba a la derecha dentro de la vista y ITEMs en rejilla de 4 por fila. Detalle: HEADER, BACK arriba a la derecha, IMAGE a la izquierda y DESCRIPTION a la derecha. Añadido sin romperla: el título «Catálogo» a la izquierda del buscador. (Hubo un segundo «Volver» al final del detalle; Alberto lo retiró el 13-12-2026 por quedar desalineado: `50a748e`.)
- *Tiempo:* unas 3 horas de Alberto, intercaladas con otras tareas.

Métricas de negocio (búsquedas sin resultados, preguntas que llegan al mostrador): solo en la visión; con una tienda ficticia serían inventadas.

## Scope
**MVP** (decisión 8) — todo lo obligatorio del enunciado; estados de cargando, error de red con «Recargar», sin resultados, producto no encontrado e imagen rota; API falsa con el contrato exacto que sirve para desarrollar y para testear; búsqueda sobre `name` y `binomialName` normalizada (mayúsculas, tildes, guiones, espacios) y tolerante a faltas, con las coincidencias exactas primero y las aproximadas aparte (pills «¿Querías decir…?» bajo el buscador, decisión 21); precio tratado como IVA incluido; publicación en un subdominio con Dokploy, al final del MVP.

**Si sobra tiempo, por orden** — 1) el texto de búsqueda en la URL, para que volver del detalle lo conserve; 2) sugerencias del mismo género, deducido de `binomialName`.

**Out of scope** (decisión 9)
- Backoffice, stock, precios y pedidos — exigen campos y endpoints fuera del contrato. Visión.
- Familia, interior o exterior, sustrato, nombres populares, etiquetas — campos que la API no tiene. Visión.
- Búsqueda en el servidor (`?q=` en la API) — cambia el contrato. README.
- Filtros por fertilizante o precio — chocan con el mockup, que solo dibuja un SEARCH. README.
- Paginación y ordenación — el enunciado pide mostrar todos los productos. README, con el argumento de escalado.
- Interfaz en varios idiomas — los nombres llegan en un solo idioma; coste en horas. README.
- OCR, RAG, búsqueda semántica — visión fuera de hitos.
- Carrito, compra, cuentas de usuario — otro producto.
- Modo oscuro, animaciones elaboradas, uso sin conexión — no suman a la hipótesis.

## Delivery Milestones
| # | Milestone | Outcome | Status | Plan |
|---|---|---|---|---|
| 1 | Catálogo consultable | `start`, `build` y `test` funcionan; la home lista todos los productos pedidos a la API falsa, hasta 4 por fila | complete | `.claude/plans/hito-1-catalogo-consultable.plan.md` |
| 2 | Encontrar | El buscador filtra al escribir, tolera faltas y, si no hay exactas, ofrece las aproximadas como pills de corrección; pasa la batería fijada de antemano (decisión 21) | complete | — (commits `105e96b`, `1ca3c4f`, `c816199`, `db9f54f`) |
| 3 | Entender | El detalle muestra imagen y una ficha de tienda con los seis datos en lenguaje claro (descripción corta y pills, decisión 20), funciona entrando por URL o recargando, y volver tiene destino de reserva; header con logo y breadcrumbs | complete | `.claude/plans/hito-3-entender.plan.md` (commits `8a1df95`, `3c60755`, `c4f4587`, `0790123`, `3364fde`, `74e9572`) |
| 4 | Robustez | Cargando, error con «Recargar», sin resultados, no encontrado e imagen rota tratados y con test | complete | `.claude/plans/hito-4-robustez.plan.md` (commits `05c0fae` a `e34a9a1`) |
| 5 | Publicado | App y API falsa en Dokploy; recargar cualquier ruta funciona y las consultas se observan | complete | `.claude/plans/hito-5-publicado.plan.md` (commits `1ffccb4`, `50c0bbe`, `5af13fe`; https://flores.adicodev.com) |
| 6 | Entrega | README con decisiones, descartes, IVA, paginación, migración a TanStack Query y visión; histórico limpio | complete | `.claude/plans/hito-6-entrega.plan.md` (commits `3bc2464`, `ac8cc9c`, `a677ec4`) |
| 7 | Extra: búsqueda en la URL | Volver del detalle conserva la búsqueda | pending | — |
| 8 | Extra: mismo género | Sugerencias de plantas del mismo género | pending | — |

## Open Questions
- [x] Forma y contenido de los breadcrumbs: «Catálogo» en el listado y «Catálogo › Nombre de la planta» en el detalle (puerta 2 de diseño, decisión 17).
- [x] Cuánto tolera el buscador: según la longitud de la palabra (hasta 4 letras, ninguna falta; de 5 a 7, una; 8 o más, dos), con capa fonética del español (decisión 21).
- [x] Dokploy (decisión 11). Cómo se monta la API falsa en producción: servidor Node propio, `server/production.ts` (decisión 11, hito 5).
- [x] «IVA incluido»: en pequeño bajo el precio en la ficha; no en la tarjeta del listado (puerta 2 de diseño, decisión 17).
- [x] Qué se sube al repo público: el código, el README, los commits y, desde el 16-12-2026, este PRD con su registro de decisiones y los planes de cada hito (`.claude/prds/` y `.claude/plans/`, decisión de Alberto). No se publican DEFENSA, `_privado/` ni la configuración del harness (`.claude/settings.json`). *Antes (11-12-2026):* ni el PRD ni los planes se publicaban y el razonamiento se contaba solo en la revisión.

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| La tolerancia a faltas devuelve resultados sin relación o se lee como que el filtro falla | Media | Alto | Exactas primero, aproximadas como sugerencia; batería fijada de antemano |
| Autoengaño con los datos del mock | Media | Alto | Plantas comunes con nombres reales; búsquedas de prueba fijadas antes del buscador |
| Pasarse de ingeniería con el enfoque de gestión | Media | Alto | Condición de la decisión 1: nada que no pida el enunciado; la visión se escribe, no se construye |
| Pasarse de las 5 horas | Media | Medio | Hitos en orden; extras solo si sobra tiempo |
| Recargar `/product/:id` en producción da 404 del servidor | Alta si se olvida | Alto | El servidor de producción devuelve la app en cualquier ruta que no sea de la API; comprobarlo en el hito 5 |
| Mismo origen: app y API en el mismo contenedor (sin CORS) | Baja | Alto | Comprobarlo en el hito 5 |
| Datos privados en el repo público (nombre de la empresa, rutas, guía de defensa) | Baja | Alto | Revisión antes de cada push; `_privado/` fuera del repo |
| No poder defender una decisión en la revisión | Media | Alto | Cada decisión en `_privado/DEFENSA.md` con su porqué y sus descartes |

---
*Status: MVP entregado (hitos 1 a 6) en https://flores.adicodev.com. Pendiente: pasada manual de accesibilidad de Alberto (VoiceOver, alto contraste y movimiento reducido). Extras 7 y 8 sin empezar.*

---

# Registro de decisiones

## 1. Enfoque: el catálogo como cara pública de un sistema de gestión
- **Decisión:** se construye solo lo que pide el enunciado, pero planteado como la primera pieza de un sistema de gestión. El producto es una entidad de negocio y el catálogo es una de sus vistas. El backoffice, el stock, los precios y los pedidos quedan como visión en el README, sin construir.
- **Condición:** sin pasarse de ingeniería. La estructura no puede pesar más que el problema de una app de dos vistas.
- **Por qué:** responde a lo que valoran (arquitectura, trade-offs, criterio propio) sin incumplir el enunciado. Varias de las quejas más repetidas son síntomas de no tener una fuente única de verdad del catálogo: la web anuncia productos que la tienda no tiene, los precios difieren entre la web y la tienda y se sustituyen productos de un pedido sin avisar.
- **Límite:** el contrato no permite mostrar stock ni disponibilidad. Queda en el README como la primera mejora que necesitaría la API.
- **Descartado:** solo el ejercicio (no demuestra criterio de arquitectura más allá de lo pedido); atacar quejas sueltas (es una funcionalidad, no un enfoque); backoffice mínimo (campos y endpoints fuera del contrato, no cabe en 5 horas).
- **Cambio respecto a la versión anterior:** se retira el motivo «perfil de sistemas y gestión»: venía de una configuración ajena al proyecto y no representa a Alberto. La decisión se sostiene en la evidencia de las reseñas y en lo que valora el enunciado.

## 2. Usuarios: cliente principal, personal secundario, dueño en la visión
- Ver sección **Users**.
- **Por qué:** el cliente es el usuario que el enunciado da por hecho. El personal convierte la queja más repetida en argumento sin coste de alcance. El dueño conecta la prueba con el enfoque de gestión.
- **Cautela:** la evidencia del personal es fuerte pero indirecta; nadie pide una app.
- **Descartado:** cliente y personal como principales a la vez (sin desempate); personal como principal (el enunciado describe un catálogo público y tira hacia funciones que no caben); solo el cliente (pierde el hilo de la gestión).

## 3. Problema: no encuentra la planta y, cuando la encuentra, no sabe cómo cuidarla
- **Problema principal (A + B):** ver sección **Problem**. Cada mitad la resuelve una vista obligatoria: el buscador, encontrarla; la ficha, entenderla.
- **Matiz:** muchas muertes son por plagas o plantas que ya venían enfermas; solo el «no sabía cuidarla» es nuestro.
- **C · precio:** detalle de calidad (formato español, IVA incluido, ver 10).
- **D · disponibilidad:** problema de la visión; sin stock en el contrato no se resuelve.
- **Descartado:** B solo (deja el buscador sin porqué); A + B + C (lo de C en la prueba es solo formato); D como principal (prometería algo que la app no hace).

## 4. Por qué no basta lo que existe: la información existe, pero suelta
- **Hueco:** nadie junta el producto concreto de la tienda con su precio, su tamaño y sus cuidados en un solo sitio.
- **Evidencia de las alternativas:** preguntar en la tienda depende de quién toque; las etiquetas no traen datos; la web, cuando existe, no es fiable.
- **Reconocido:** Google y las apps de identificación son mejores para identificar especies; no competimos ahí. Que el cliente las use es un supuesto.
- **Descartado:** «lo que hay no es fiable» como argumento principal (se apoya en D) y «no existe nada» (falso).

## 4b. Cómo se resuelve el hueco: búsqueda robusta sobre una base taxonómica (decisión de Alberto)
- **Decisión:** la ficha única se apoya en datos botánicos de fuentes públicas (nombre científico, metadatos, nombres en español e inglés) y en una búsqueda sólida, tolerante a mayúsculas, tildes, guiones y faltas, con sugerencias por nombre y familia. Por detrás, el catálogo estaría clasificado por familia, aspecto, uso interior o exterior y sustrato.
- **En la prueba:** búsqueda sobre `name` y `binomialName` normalizada y tolerante a faltas, con sugerencias. El género se deduce de `binomialName` sin añadir campos.
- **En la visión:** familia, aspecto, interior o exterior, sustrato, nombres populares, traducciones y etiquetas.
- **Riesgo:** el enunciado dice «filtra»; lo aproximado tiene que presentarse aparte de lo exacto.

## 5. Por qué ahora: motivo real y supuesto del sector, separados
- **Motivo real:** prueba técnica para un proceso de selección, con plazo y unas 5 horas. Manda en el alcance. En el repo público se dice «prueba técnica», sin nombrar la empresa.
- **Supuesto del sector (marcado):** las quejas por falta de información y por precios que no cuadran se repiten y son públicas. No se afirma nada de Dulces Pétalos.
- **Descartado:** solo el motivo real (sin relato de negocio); un motivo inventado para la tienda.

## 6. Evidencia clasificada como directa, indirecta o supuesto
- Ver sección **Evidence**.
- **Por qué:** las decisiones mezclan los tres niveles; separarlos permite responder a «¿de dónde sale esto?» y evita presentar una suposición como dato.
- **Descartado:** todo como evidencia con una nota general; solo la evidencia directa.

## 7. Hipótesis medida con comportamiento comprobable
- Ver sección **Hypothesis**.
- **Descartado:** métricas de negocio como objetivo de la prueba (inventadas con una tienda ficticia). Las métricas de entrega van aparte.

## 8. MVP: enunciado + calidad + tolerancia a faltas
- Ver sección **Scope**.
- **Por qué la tolerancia a faltas es mínima:** normalizar no basta. «ibiscus» sí encuentra «hibiscus», pero «yedras» no encuentra «hiedra» ni «bontsai» encuentra «bonsái».
- **Por qué este orden de extras:** la búsqueda en la URL es barata y mejora el «volver atrás» que pide el enunciado; el género es opcional.
- **Descartado:** solo normalizar (no comprueba la hipótesis); todos los extras más filtros (se come las 5 horas; los filtros chocan con el mockup).

## 9. Fuera de alcance
- Ver sección **Scope · Out of scope**.
- **Paginación, argumento para el README:** con el contrato actual la app descarga el catálogo entero y filtra en el navegador; con pocos productos es lo más rápido y lo que menos carga al servidor. Con un catálogo grande (p. ej. 1.700 referencias con imágenes) la primera carga y el filtrado en el navegador dejan de servir. La mejora sería un contrato con paginación y búsqueda en el servidor (texto, página y tamaño). Como la búsqueda está aislada, el cambio no tocaría las pantallas.

## 10. Dudas cerradas antes del PRD
- **Precio con IVA (decisión de Alberto):** Dulces Pétalos vende al cliente final, así que `price` se trata como precio con IVA incluido. Un vivero que abastece a floristerías consultaría mayoritariamente sin IVA; no es el caso. No se añade ningún campo: es una lectura del dato, explicada en el README.
- **`id`:** identificador interno, estable y opaco. No se muestra en la interfaz, no se deriva del nombre y no cambia si se renombra el producto (experiencia previa: renombrar rompía asociaciones y búsquedas). Se trata como texto, sin convertir a número. Aparece en la URL del detalle, y eso es lo que hace estables los enlaces. Mal escrito o inexistente: «producto no encontrado».
- **Fuera por ahora:** modo oscuro, animaciones elaboradas, uso sin conexión.

## 11. Publicación: Dokploy, dentro del MVP y al final
- **Decisión:** la app se publica en el servidor propio de Alberto con Dokploy, en un subdominio, como último paso del MVP. La API falsa también vive allí y responde con peticiones HTTP reales.
- **Por qué:** la intención es observar y medir de verdad las consultas a los endpoints (navegador y registros del servidor), además de desarrollarlas y testearlas. Con la infraestructura ya montada, pesa más que la comodidad de Vercel. Publicada, quien evalúa la abre con un clic.
- **Aclaración:** Vercel no implica renderizado en servidor; aloja también SPAs estáticas. Se descartó por la medición, no por el enunciado.
- **A vigilar:** que cualquier ruta sirva la app (recargar `/product/:id`). Al servir app y API desde el mismo contenedor y el mismo origen, no hay CORS. El subdominio, si cuelga del dominio personal de desarrollador, aparecerá en el README.
- **Decisión de Alberto en el hito 5: Dokploy en lugar de Plesk.**
  - *Escalabilidad:* un contenedor por app, que se replica igual en cualquier servidor con Docker.
  - *Mantenimiento:* despliegue desde el repo en cada push, con registros por contenedor y sin reglas de servidor a mano.
  - *Plazo:* un `Dockerfile` y la app creada en Dokploy.
  - *Lo acordado:* cumple la decisión 11 (peticiones reales y observables en los registros) y la 13 (el mismo doble de la API que en desarrollo).
- **Dominio (Alberto, hito 5):** `flores.adicodev.com`, registro A en Cloudflare (zona `adicodev.com`) hacia el VPS de Dokploy. Es el subdominio que aparecerá en el README.
- **Cloudflare en gris, «Solo DNS» (Alberto, hito 5):** Traefik saca el certificado de Let's Encrypt por HTTP-01 (con la nube naranja puede acabar en 526, ya pasó con otra app del mismo VPS) y Cloudflare guardaría en caché `.js`, `.css` y `.webp`, con lo que las peticiones de imagen dejarían de llegar a los registros del contenedor. Se pierde ocultar la IP del VPS, que ya es pública y comparte con otros dominios en gris. *Disparador:* tráfico real o ataques → naranja con SSL «Full (strict)» y filtro de solo Cloudflare en Traefik.
- **Verificación en producción (11-12-2026, Chrome DevTools):** HTTPS con Let's Encrypt y redirección desde http; consola sin errores en el listado; todas las peticiones al mismo origen (app, `/api/product`, `/api/product/:id` y las 12 imágenes, 200); recargar `/product/w5q6n` muestra la ficha; `/product/no-existe` muestra «Planta no encontrada» (el único mensaje de consola es el 404 esperado de la API). Capturas a 1440 y 390 px en `docs/capturas/`, enlazadas en el README por decisión de Alberto (en lugar de `_privado/evidencias/`). Registros del contenedor leídos por la API de Dokploy: cada consulta del navegador y de `curl` aparece en el servidor en el mismo segundo, con su estado (incluido el 404). Evidencia en `_privado/evidencias/produccion-registros.txt`.
- **Aplicación en Dokploy (hito 5):** proyecto «Dulces Pétalos», origen GitHub `ad1code/dulces-petalos` en `main` con la app de GitHub ya instalada, construcción con `Dockerfile`, puerto 3000, dominio con HTTPS de Let's Encrypt y despliegue automático en cada push. Creada por la API de Dokploy el 11-12-2026; primer despliegue correcto.
- **Descartado:** *Plesk:* había que montar a mano el proceso de Node, la regla de rutas de la SPA y, si iban en subdominios distintos, CORS. Lo que Dokploy da de serie (despliegue desde Git y registros) en Plesk se configura una vez por app.
- **Cómo arranca en producción (decisión de Alberto, hito 5): servidor Node propio, `server/production.ts`, sin dependencias.**
  - *Qué hace:* pasa cada petición al mismo doble de la API que en desarrollo (`handleFakeApiRequest`); si no es suya, sirve el archivo de `dist/` (caché de un año en `/assets/*`, que lleva hash; revalidar en el resto); si no existe y la ruta no tiene extensión, devuelve `index.html`, y así recargar `/product/:id` no da 404. Una ruta con extensión que no existe da 404, para que un `.js` perdido no llegue como HTML. Solo `GET` y `HEAD`; no se sale de `dist/` con `../` ni `..%2f`.
  - *Detrás del proxy:* protocolo y host salen de `X-Forwarded-Proto` y `X-Forwarded-Host` (primer valor), para que `imgUrl` lleve `https` y el dominio público; sin ellos, el navegador bloquearía las fotos por contenido mixto. Traefik sustituye esas cabeceras si las manda el cliente.
  - *Registros:* una línea por petición en la salida estándar (método, ruta, estado y milisegundos): es lo que muestra Dokploy y lo que hace observables las consultas.
  - *Sin compilar:* Node 26 ejecuta el TypeScript del servidor (eliminación de tipos), comprobado con Node 26.13.
  - *Escalabilidad:* imagen pequeña (Node, `dist/` y `server/`) que se replica igual en cualquier servidor con Docker.
  - *Mantenimiento:* sin paquetes en producción; solo hay que actualizar Node.
  - *Plazo:* unas 80 líneas con 16 tests (`server/production.test.ts`).
  - *Lo acordado:* el mismo doble que en desarrollo y tests (decisión 13), mismo origen sin CORS, riesgo del 404 cubierto y ninguna dependencia nueva.
  - *Disparador:* compresión, HTTP/2 o descargas por partes → al proxy o a nginx/Caddy para los estáticos; una API real → servicio en su propio contenedor.
  - *Descartado:* `vite preview` (Vite avisa de que no es un servidor de producción, arrastra las dependencias de desarrollo a la imagen y también obliga a tocar código: su plugin construye la URL con `http://` fijo y Vite rechaza hosts desconocidos sin `preview.allowedHosts`); Express o Hono (una dependencia para lo que hacen 80 líneas); nginx y Node en el mismo contenedor (dos procesos que vigilar).
  - *Sin script en `package.json` (Alberto):* el contenedor arranca con `node server/production.ts` directamente, sin npm en medio (así le llega la señal de parada de Docker); en local, el mismo comando tras `npm run build`. Un script `serve` solo aportaba comodidad y sería una pieza más.
  - *Imagen (Alberto):* `Dockerfile` en dos etapas sobre `node:26.13.1-alpine3.24` (la última de Node 26 con dos semanas publicada a 11-12-2026: la 26.14.0 es del 30-11). La primera hace `npm ci`, `npm run build` y `npm test` (si un test falla no se publica). La final lleva solo `package.json` (para que Node lea el servidor como módulo ES), `dist/`, los tres archivos del servidor y sus imágenes: sin `node_modules`. Usuario `node`, puerto 3000, `HEALTHCHECK` con `HEAD /api/product` cada 30 s (en los registros se distingue de las consultas reales, que son `GET`). `.dockerignore` con `node_modules`, `dist`, `coverage`, `_privado`, `.claude`, `CLAUDE.md` y `.git`. Comprobado en local: rutas de la app, API, 404, imagen, `imgUrl` con el host reenviado, 405, usuario `node`, estado `healthy` y parada limpia con `docker stop` (código 0).
  - *Nota de tests:* el setup global arranca MSW, que intercepta todo `fetch`; el test del servidor lo apaga en su archivo para probar el servidor real. Alternativa más limpia, no aplicada: separar en Vitest los tests del servidor de los de la app.

# Decisiones técnicas (fase de plan)

## 12. Framework y lenguaje: React + TypeScript con Vite
- **Decisión:** React con TypeScript, sobre Vite, en la versión mayor estable de React (la estable actual, 19.x; instalada la 19.3.1, comprobado en `package.json`). Versiones comprobadas en la documentación antes de instalar; de cada dependencia, la última con al menos dos semanas desde su publicación (m9 del plan).
- **Por qué:** el enunciado evalúa que Alberto pueda explicar y defender cada decisión, y React es lo que mejor puede defender línea a línea. ECC no desempata: tiene reglas para React, Vue y Angular por igual. TypeScript expresa el contrato (`fertilizerType` como unión cerrada, `id` como texto). Vite genera una SPA pura.
- **Trampa:** Vite trae `dev`, no `start`; hay que añadir `start`.
- **Descartado:** Vue (menos rodaje, peor defensa); Angular (pesado para dos vistas y 5 horas); Next (empuja al renderizado en servidor, prohibido); JavaScript sin tipos (pierde el contrato como tipo).
- **Cambio respecto a la versión anterior:** el paréntesis citaba la versión de React de una configuración ajena al proyecto y se retira. El motivo de la experiencia se apoya ahora en el criterio de evaluación del enunciado, no en el stack habitual.

## 13. API falsa: propia, mínima y la misma en desarrollo y producción; MSW en tests
- **Decisión:** un módulo propio sin dependencias responde a `GET /api/product` y `GET /api/product/:id` (404 si el id no existe) a partir de una lista de plantas. En desarrollo lo monta el servidor de Vite (un solo comando, mismo origen, sin CORS). En producción (Dokploy) corre el mismo código dentro de un servidor Node mínimo, `server/production.ts` (decisión 11). En los tests, MSW simula la red con la misma lista.
- **Por qué:** es la única opción que cumple la decisión 11 (peticiones reales y observables en producción) sin escribir dos API falsas del mismo contrato. Lo que se prueba en desarrollo es lo que corre en producción. El 404 del id inexistente queda bajo control, y de él sale el estado «producto no encontrado». En los tests hace falta provocar errores, latencia y respuestas raras a voluntad, y eso lo da MSW sin tocar el código de la app.
- **Límite:** la API no crece. Dos rutas, la lista y el 404. Nada de `?q=`, escritura ni paginación (contradicen el contrato o la decisión 9).
- **Resuelto en el hito 5:** cómo se sirve en Dokploy (decisión 11).
- **Descartado:** MSW también en desarrollo (en producción no hay petición real; obligaría a una segunda API falsa que puede divergir); json-server (dependencia, dos procesos, rutas e ids a su manera); servicio externo (tercero sin registros, sin control de errores).

## 14. Datos: capa de API aislada + hooks propios; migración a TanStack Query anotada
- **Decisión:** capa de API separada de la interfaz (`getProducts()`, `getProduct(id)`: tipadas, validan la forma del contrato, convierten fallos en errores con nombre: no encontrado, red). Encima, dos hooks propios (`useProducts`, `useProduct(id)`) con estados de carga, error y datos, y cancelación al salir de la pantalla. La lista se guarda en memoria durante la sesión (volver del detalle no recarga); «Recargar» la vacía y vuelve a pedir. El detalle pide siempre `/api/product/:id`.
- **Cómo se decidió (cómputo de Alberto):**

| Factor | A · hooks propios | B · TanStack Query | C · loaders de React Router |
|---|---|---|---|
| Lo acordado al inicio (decisión 1: sin pasarse de ingeniería) | Encaja: el peso va con el problema | Una dependencia para dos lecturas | Encaja, sin dependencia extra |
| Plazo (5 horas) | Unas 40 líneas con tests | Rápido de montar, hay que aprender sus reglas | Rápido, pero sin caché |
| Presupuesto (mantenimiento) | El código lo mantiene el equipo | Mantenimiento externo, documentación pública | Igual que A en caché |
| Escalabilidad (backoffice de la visión) | Habría que escribir invalidación, refresco, paginación | Lo trae de serie | No lo resuelve: los loaders deciden cuándo se pide, no la caché |
| Explicable en la revisión | Entero | Hay que conocer sus internos | Acopla datos y enrutado |

- **Por qué A:** gana hoy en lo acordado, plazo y explicabilidad. Escalabilidad no se ignora: la capa de API aislada deja la migración acotada a los dos hooks, sin tocar pantallas.
- **Duda de Alberto que afinó la decisión:** los hooks propios no dejan dependencias ocultas (es código del repo con tests), pero sí mantenimiento propio. Los loaders son de React Router, no de React, y no resuelven la caché; si preocupa crecer, la respuesta es B, no C.
- **Disparador de la migración (README):** cuando la app escriba datos (backoffice: editar precios, stock), la caché a mano deja de compensar → TanStack Query, combinable con los loaders.
- **Descartado:** B ahora (adelanta una necesidad que no existe; pesa más que el problema); C (no da caché y no resuelve el crecimiento).

## 15. Tests: Vitest + Testing Library + MSW (jsdom), con accesibilidad y cobertura; navegador real con el MCP de Chrome DevTools de ECC como verificación, no como suite
- **Decisión:** Vitest (comparte configuración con Vite), Testing Library (prueba lo que ve el usuario: texto y rol, no clases) y MSW (red simulada, decisión 13), sobre jsdom. Se prueban la capa de API, las funciones puras (búsqueda, precio, fertilizante) y las pantallas como las usaría alguien.
- **Accesibilidad y cobertura:** `axe-core` directo, con un ayudante propio en el setup: cada pantalla se comprueba sin violaciones. `@vitest/coverage-v8` con umbral del 80 % en la capa de API, las utilidades y los hooks. La cobertura va dentro de `test` (`vitest run --coverage`): el umbral se aplica en el mismo comando que lanza quien evalúa. Límite: jsdom no maqueta, así que el contraste se comprueba en navegador real.
- **Navegador real:** el MCP de Chrome DevTools que trae ECC (`chrome-devtools-mcp`), para la verificación exploratoria durante el desarrollo y la comprobación del hito 5 en producción (peticiones reales en la pestaña de red, consola sin errores, recargar `/product/:id`). Además: anchos de pantalla, contraste y Lighthouse. Las capturas son la evidencia de la puerta de acabado de `frontend-design-direction` en el hito 4 y se guardan en `_privado/evidencias/`, fuera del repo.
- **Por qué el MCP no sustituye a una suite:** no vive en el repo, no lo ejecuta `test`, quien evalúa no puede repetirlo y depende de una sesión del agente. Sirve como evidencia de verificación, no como test reproducible.
- **Base: lo que dice ECC:** su regla de React recomienda Testing Library, Vitest en proyectos con Vite y MSW para todo test que toque la red; su regla común pide un 80 % de cobertura y tests de extremo a extremo de los flujos críticos; su regla web pide comprobaciones automáticas de accesibilidad, capturas en varios anchos y Lighthouse.
- **Desviación de ECC, escrita:** sin tests de extremo a extremo con Playwright. Los flujos críticos (home, detalle, reintentar, no encontrado) se cubren con tests de integración que recorren las rutas con MSW; lo que solo detecta un navegador real (maquetación, responsive) se verifica con el MCP y queda como evidencia; recargar `/product/:id` en Plesk no lo detectaría Playwright contra el servidor de desarrollo (Vite ya devuelve la app en cualquier ruta) y se comprueba en producción.
- **Factores:** lo acordado (dos dependencias de desarrollo, cada una justificable en una frase); plazo (unos 15 minutos de configuración); mantenimiento (una sola configuración de tests); escalabilidad (unitarios, integración y accesibilidad ya; navegador real automatizado cuando haga falta).
- **Disparador (README):** con despliegues frecuentes, añadir Playwright con una prueba de humo tras cada publicación.
- **Descartado:** Jest (segunda configuración que pelea con TypeScript y los módulos de Vite); Playwright ahora (instalación de navegadores y tiempo; lo que solo detecta él se comprueba en el hito 5 y con el MCP); happy-dom (más rápido, más huecos; la velocidad no importa con pocos tests); `vitest-axe` (abandonado: estable 0.1.0 y solo versiones previas, la última de enero de 2025); `jest-axe` (una capa más sobre `axe-core`); cobertura en un script aparte (menos visible, no se aplica al lanzar `test`); sin accesibilidad automática ni cobertura (se queda corto frente a lo que pide ECC).
- **Cambio respecto a la versión anterior:** el MCP y la preferencia de no hacer capturas venían de una configuración ajena al proyecto. El MCP ahora es el de ECC y las capturas pasan a ser evidencia del hito 4.
- **Puerta de acabado (hito 4, hecha):** registro `_privado/evidencias/acabado.json` aceptado por `check-evidence.js` (3 anchos, 5 estados, «permiso» no aplica). Lighthouse en el listado: accesibilidad, buenas prácticas y SEO 100. Hallazgos arreglados con su `fix:` (foto de la ficha a 55 % del alto en una columna, segundo «Volver» al final (retirado después por Alberto, `50a748e`: queda solo el de arriba, al que se llega desde el título con Mayúsculas+Tab), texto de error neutro, meta descripción y `robots.txt`). **Sin probar con herramienta:** VoiceOver, alto contraste y movimiento reducido; quedan para la pasada manual de Alberto antes de la entrega.

## 16. Estilos: CSS Modules con tokens en variables CSS y componentes propios; Tabler Icons; shadcn y Radix como referencia
- **Marco (aportado por Alberto):** el mockup es un wireframe; fija la estructura decidida por UX/UI, no el diseño de cada componente ni sus estados. Ese diseño (componentes y estados: hover, foco, cargando, error, vacío, no encontrado, imagen rota) lo hace el proyecto, con el proceso de diseño de la decisión 17 y `_privado/librerias-diseno.md`.
- **Decisión:** CSS Modules, que Vite trae de serie y ya tipa (`vite/client` declara `*.module.css`, comprobado en el proyecto). Los tokens de la decisión 17 viven como variables CSS en `src/styles/tokens.css`; cada componente tiene su `Nombre.module.css` al lado. Componentes escritos a mano en HTML semántico. shadcn/ui y Radix se consultan como referencia de estados y accesibilidad, sin instalarlos. `@tabler/icons-react` para los iconos (riego, fertilizante, altura, buscar, volver): MIT, tipos incluidos, solo entra lo que se usa (verificado).
- **Base: lo que dice ECC:** no impone herramienta de estilos (su regla de React admite `.module.css`, styled-components o Tailwind); su regla web pide los tokens como variables CSS en `styles/tokens.css` y la organización por componente; `design-system` (decisión 17) entrega los tokens como variables CSS, así que entran sin traducirlos; `frontend-design-direction` pide no añadir dependencias que no se paguen claramente; su regla de diseño prohíbe «defaults de librería sin modificar» y pregunta si el resultado parece una plantilla de Tailwind o shadcn.
- **Reutilización (regla «Research & Reuse» de ECC):** revisada pieza por pieza (header, breadcrumbs, buscador, tarjeta, imagen, descripción, estados). Ninguna tiene comportamiento complejo (diálogo, desplegable, menú, avisos flotantes); todas son HTML semántico con la accesibilidad de serie. Reutilizar shadcn aportaría marcado con clases, no comportamiento, y shadcn copia el código en el repo: el mantenimiento sería propio igualmente. La regla se aplica donde hay lógica de verdad: el buscador tolerante a faltas del hito 2.
- **Ficha (decisión 20):** las pills son una lista con CSS. Hubo un acordeón con `<details>` nativo que se retiró con la decisión 20. Si vuelve (con contenido que venga de la API), se hace igual: nativo y sin dependencias.
- **Recursos revisados por su propósito (no por lectura de cada README):** Radix, cmdk, Sonner, Vaul, UI SDK (comportamiento para diálogos, comandos, avisos, cajones y widgets que dos vistas de lectura no necesitan); Mantine, daisyUI (librerías completas con aspecto propio); Aceternity, Fancy, Motion Primitives, Animate UI, Cult, Kokonut, Animata, React Bits, Magic UI (animación y efectos, fuera por la decisión 10); Scrolltide, Snapblocks (inspiración de landings); Construct Design (método de diseño, no librería; el proceso de diseño ya lo fija la decisión 17); Storybook (catálogo de componentes y estados: visión); Tailwind CSS (ver Descartado); Tremor y Recharts (gráficas y dashboards: no hay datos que dibujar en dos vistas de catálogo; visión, backoffice); DesignEng (sin revisar).
- **Disparadores (README):** componente con comportamiento que el HTML nativo no cubra (diálogo, combobox, menú) → Radix o UI SDK, sin estilos y compatibles con CSS Modules; backoffice completo (tablas, formularios, diálogos) → valorar Tailwind + shadcn, con unos 7 componentes que reestilar; Storybook para documentar componentes y estados; dashboards del backoffice → Tremor o Recharts.
- **Descartado:** Tailwind v4 solo (2 dependencias y los tokens hay que pasarlos a los nombres de `@theme`; ECC lo admite pero avisa del aspecto de plantilla); Tailwind + shadcn para las piezas que existen (unas 4 o 5 dependencias más Tailwind para piezas que son marcado; sería la apuesta por dejar montada ya la base del backoffice, pero adelanta una necesidad que no existe); librería completa, Mantine o daisyUI (su aspecto choca con la regla de diseño de ECC); CSS global sin módulos (los nombres de clase chocan al crecer).
- **Cambio respecto a la versión anterior:** antes se eligió Tailwind con el argumento de «stack habitual de Alberto». Ese argumento venía de una configuración ajena al proyecto y se retiró; la decisión se tomó de nuevo con los criterios de ECC.

## 17. El diseño entra en paralelo al hito 1, con las piezas de diseño de ECC
- **Decisión:** al aprobar el plan del hito 1 se abren tres puertas de diseño (plan, direcciones descritas, maqueta de la elegida); decide Alberto en cada una. Entradas: el enunciado, los mockups, el PRD y `_privado/librerias-diseno.md`.
  - **Puertas 1 y 2 (plan y direcciones):** skill `frontend-design-direction` de ECC. Cada dirección fija propósito, audiencia, tono, un detalle memorable y restricciones, con la tabla de estados (causa, qué se ve, salida segura).
  - **Puerta 3 (maqueta):** skill `ui-canvas` de ECC. Un solo HTML estático en `_privado/maqueta/`, fuera del repo, acotado a tarjeta, ficha, header con breadcrumbs, buscador y estados (cargando, error, vacío, no encontrado, imagen rota). Alberto la ajusta a mano en el lienzo y la cierra con «Save and Finish».
  - **Cierre:** tokens sacados de la maqueta aprobada con la skill `design-system` (modo generar) y revisión de accesibilidad con el agente `a11y-architect` (foco, tamaño de los objetivos, contraste).
- Mientras, el hito 1 construye lo que no depende del aspecto (scripts, API falsa, capa de datos, tests, listado con HTML semántico). Con la maqueta aprobada, sus tokens entran en el código (la forma la fija la decisión 16) y se aplican antes del hito 2.
- **Por qué:** no bloquea el plazo, diseña todo de una vez (tarjeta, ficha y estados casan entre sí) y deja un histórico legible (estructura primero, diseño después). Las piezas son del plugin del proyecto y reproducen las puertas; en la tercera, Alberto diseña a mano, no solo aprueba. La maqueta es acotada porque en 5 horas no cabe una web completa.
- **Cambio respecto a la versión anterior:** el agente diseñador de la sesión previa no existe en este proyecto; la decisión se conserva y la ejecutan piezas de ECC.
- **Puerta 1 (cerrada):** contrato de diseño en `_privado/maqueta/contrato.md` (superficie, usuarios, jerarquía, anchos 390x844 / 768x1024 / 1440x900, tabla de estados).
- **Puerta 2 (cerrada):** se mostraron tres direcciones (A Herbario, B Mostrador, C Invernadero) en `_privado/maqueta/direcciones.html`. Elegida **D, mezcla de C y B con base C**: verde salvia, superficies suaves, fotos verticales grandes, Instrument Serif para títulos y Manrope para texto (sustituidas en la puerta 3), cuidados en tres casillas; de B, el precio como etiqueta en ocre sobre la foto, buscador más visible, valores de cuidados grandes en negrita, brote junto al logotipo y texto base más grande. Breadcrumbs: «Catálogo» y «Catálogo › Nombre». «IVA incluido» solo en la ficha. Pendiente para los tokens: alojar las fuentes en el repo en lugar de Google Fonts.
- **Puerta 3 (cerrada):** dos vueltas en el lienzo (`_privado/maqueta/maqueta.html`; la v1 en `maqueta.v1.html`). Correcciones de Alberto: el detalle pasa a ser una ficha de producto de tienda (decisión 20); se quita la tipografía serif de los títulos, que es la elección por defecto de una IA, y se sustituye por Onest; y se revisa su lista de librerías contra la decisión 16 (acordeón con `<details>` nativo). Del lienzo se conserva: la ficha mide lo mismo que la foto en escritorio, y en el error el texto «Pulsa para recargar» con el botón «Recargar» (antes «Reintentar»). En el hito 4 el texto pasó a «Algo falló al traer los datos. Pulsa para recargar.», porque «problema de conexión» también salía con datos que no cumplen el contrato o con la API colgada.
- **Tipografía (cerrada):** **Onest**, una sola familia variable para títulos (negrita) y texto, alojada en el repo como `.woff2` con el subconjunto latino y licencia OFL. Se eligió entre tres sans comparadas con la tarjeta y la ficha reales (`_privado/maqueta/tipografias.html`).
  - **Factores:** una sola pieza que alojar y citar, poco peso, sin depender de Google Fonts y sin coste de plazo.
  - **Por qué Onest:** con una sola familia, es la que mejor separa los títulos del texto, y es la menos vista de las tres.
  - **Descartadas:** Manrope (muy habitual, sale como «solo Manrope» en los estilos de ejemplo de ECC) y Hanken Grotesk (títulos con menos peso). Dos familias: el doble de peso para algo que una sola ya resuelve. `system-ui`: en Android acaba siendo Roboto, que ECC pide evitar como voz visual.
  - **Disparador:** pasar a dos familias si los títulos dejan de distinguirse del texto.
- **Cierre (hecho):** tokens generados con `design-system` desde la maqueta (`_privado/maqueta/tokens/`: `tokens.css`, `design-tokens.json`, `DESIGN.md`, vista previa). Escala de espaciado de 4 px, tamaños en `rem`, todos los pares de texto en AA. Se omite el paso de investigar competidores, porque la dirección ya se eligió en la puerta 2. Revisión de `a11y-architect` sin bloqueantes. Entra en la implementación: placeholder con color propio, una región `status` única para los anuncios, foco gestionado (Borrar → buscador; Recargar y cambio de ruta → `h1`), `<title>` por pantalla, signos de acordeón y migas fuera del nombre accesible, sugerencias en `h3`, foto de tarjeta con `alt=""` y el precio leído tras el nombre, aro de foco global y zona táctil de 44 px en «Borrar». Decidido por Alberto sobre lo visible: pills sin borde y con fondo tintado (no parecen botones); en el listado, la miga «Catálogo» como página actual sin enlace; nombre científico de la tarjeta e IVA a 15 px; placeholder «Nombre o nombre científico»; encabezado «Cuidados» oculto en la ficha, sobre las pills. (El acordeón se retiró después, con la decisión 20.)
- **Configuración:** el estado del lienzo se guarda dentro del proyecto (`ECC_PLAN_CANVAS_STATE_DIR` → `_privado/maqueta/.canvas/`, en `.claude/settings.json`); las exportaciones del lienzo no se suben.
- **Riesgo:** que la maqueta pida otra estructura; lo acota el wireframe, que fija dónde va cada cosa. Que la dirección derive al aspecto genérico de IA; lo frenan la lista de patrones a evitar de `frontend-design-direction` y la comprobación de `design-system`.
- **Descartado:** todo el diseño antes del hito 1 (bloquea el código); diseño por hitos (más rondas y componentes que no casan); `/gan-design` (bucle de hasta 10 vueltas sin puertas humanas, prima la originalidad sobre la función, choca con la decisión 10 y su evaluador pide el MCP de Playwright); `design-system` solo (se salta la puerta de direcciones); Alberto solo (pierde el contraste de elegir entre propuestas y descartar con motivo); sin fase de diseño (rompe el motivo de la decisión). Otras piezas de ECC descartadas por su propósito: `taste` y `taste-application` (vídeo), `brand-discovery` (entrevistas de marca en varias sesiones), `multi-frontend` (entorno externo con otros modelos), `liquid-glass-design` (iOS).

## 18. Imágenes del mock: Unsplash (licencia libre), descargadas al repo y servidas por la API falsa
- **Decisión de Alberto:** cualquier banco de uso libre; el repo es un caso de estudio sin fines comerciales ni didácticos. Se eligen fotos de Unsplash con el filtro de licencia libre (sin Unsplash+), se descargan optimizadas al repo y las sirve la API falsa; `imgUrl` se devuelve como URL completa construida con el dominio de la petición.
- **Por qué:** coherente con la decisión 13 (todo lo que consume la app lo sirve el doble del contrato), el clon funciona sin depender de terceros y las peticiones de imagen se ven en los registros del contenedor (decisión 11).
- **Criterio de verificación (Alberto):** una foto es correcta si el nombre de la planta aparece en su título, descripción o etiquetas propias, no en las relacionadas. Las 12 comprobadas en su página; dos sustituidas por no cumplirlo (ficus lira y espatifilo). Lista con autores en `_privado/imagenes-candidatas.md`.
- **Disparador (README):** con un catálogo grande, almacenamiento o CDN de imágenes propio.
- **Descartado:** URLs externas (caducan, no se observan); imágenes de relleno (no son plantas reales: rompe la regla del mock).

## 19. Nombres y carpetas: las reglas de ECC, con sus contradicciones resueltas
- **Nombres:** componentes en `PascalCase`, símbolo y archivo (`ProductCard.tsx`); hooks `useX`, archivo igual que el símbolo (`useProducts.ts`); utilidades con el archivo llamado como lo que exporta (`formatPrice.ts`); carpetas en kebab-case; tests `x.test.ts(x)` junto al archivo; exportaciones con nombre, sin `export default`; booleanos `isX` / `hasX`, manejadores `handleX` dentro y `onX` en la prop; clases CSS en kebab-case que Vite expone en camelCase (`styles.productGrid`) con `css.modules.localsConvention: 'camelCaseOnly'` (comprobado en los tipos de Vite instalado; se valida en la tarea 3); sin carpeta por componente ni `index.ts` de reexportación.
- **Carpetas:** `src/api/` (contrato, cliente, errores), `src/features/catalog/` (las dos vistas, sus hooks, componentes y estilos), `src/components/` (lo compartido entre funcionalidades; se crea cuando haga falta, p. ej. el header del hito 3), `src/lib/` (formato), `src/styles/` (tokens y base, decisión 16), `src/test/` (setup y MSW), `server/` (API falsa).
- **Base: lo que dice ECC:** regla de React (componentes `PascalCase` en símbolo y archivo, hooks con `use`, tests `.test.ts(x)` junto al archivo, booleanos `isX` / `hasX`, `handleX` / `onX`); regla web (clases CSS en kebab-case; carpetas kebab-case en su ejemplo); regla común (organizar «por funcionalidad o dominio, no por tipo»; muchos archivos pequeños).
- **Contradicciones de ECC resueltas:** su regla de React dice «default export» pero su ejemplo usa exportación con nombre → con nombre (se renombra con seguridad y no permite importar con otro nombre). Propone carpeta por componente con `index.ts` pero admite archivo único para componentes sencillos → archivo único (unos 7 componentes sencillos).
- **Por qué:** el archivo se llama como lo que exporta, así que se encuentra sin pensar; las carpetas en kebab-case evitan que un cambio de mayúsculas funcione en macOS (no distingue mayúsculas) y rompa en el Linux de Plesk; `features/` deja escrito dónde entra el backoffice de la decisión 1 sin mezclar funcionalidades con capas (`api`, `lib`, `styles`); `server/` fuera de `src/` porque el simulador no se mezcla con la app (decisión 13); `api/` aislada de las pantallas (decisión 14).
- **Factores:** lo acordado (nada inventado, todo sale de ECC; el único extra es una carpeta `features/` con una funcionalidad); plazo (sin coste); mantenimiento (nombres predecibles, exportaciones que se renombran con seguridad); escalabilidad (el backoffice entra como `features/backoffice/` sin mover nada).
- **Disparadores:** un componente con piezas propias (subcomponentes, varios estilos) pasa a tener su carpeta; la segunda funcionalidad confirma `features/`.
- **Descartado:** todo en kebab-case (va contra la regla de componentes de ECC y separa el nombre del archivo del de lo que exporta); carpetas por tipo (ECC lo prohíbe); `src/catalog/` sin `features/` (el backoffice quedaría mezclado con las capas); carpeta por componente con `index.ts` (más archivos sin valor para componentes sencillos).
- **Cambio respecto a la versión anterior:** los nombres seguían `~/.claude/STACK.md` y m5 salía de esa misma guía, ajena al proyecto. Las convenciones casi coinciden; cambia el motivo (ECC) y se añaden exportaciones con nombre, booleanos, clases CSS, `src/styles/` y `src/test/`.

## 20. Contenido del detalle: ficha de tienda que solo traduce los seis datos del contrato
- **Decisión de Alberto:** el detalle se presenta como una ficha de producto de tienda. Lleva una descripción corta y pills con los tres datos de cuidado. Todo es traducción del dato a español claro, sin añadir información, y sale de los seis campos del contrato (nombre, nombre científico, precio, riegos por semana, fertilizante y altura):
  - **Descripción corta:** una frase construida a partir de los datos («Planta de 40 cm que se riega cada dos semanas, con fertilizante nitrogenado»).
  - **Pills:** riego («Cada dos semanas»; con 1,5, «Tres veces cada dos semanas», que es exacto), fertilizante («Nitrogenado» o «Fosforado», las palabras del enunciado) y altura («40 cm»).
- **Regla:** el front solo **traduce** (formato, unidades, palabras del enunciado). No añade consejos ni información que no salga de la API, ni siquiera por tramos de valor: serían datos escritos en el front, y el enunciado declara la API como única fuente.
- **Por qué:** el enunciado dice que «la estructura debe ceñirse a la definición» de la API y que la app «consultará la información a través de un API», y DESCRIPTION enumera exactamente esos seis datos. El diseño, en cambio, es libre. Presentar los mismos datos como ficha de tienda cumple las dos cosas y encaja con la hipótesis: una ficha que traduce los datos a lenguaje claro.
- **Factores:**
  - *Escalabilidad:* funciona con cualquier producto que devuelva la API, incluidos los nuevos.
  - *Mantenimiento:* una función pura con sus tests, sin un archivo de contenidos que se desincronice.
  - *Plazo:* cabe en el hito 3.
  - *Lo acordado:* no añade campos ni datos que no vengan de la API.
- **Lo que se pierde:** la estancia (interior, terraza…) y las preguntas frecuentes propias de cada planta, porque no se pueden sacar de ningún campo sin inventarlas.
- **Disparador:** que la API real traiga descripción, estancia o contenido editorial, o que el negocio lo pida. Entonces vendría de la API (o de un CMS), nunca escrito a mano en el front.
- **Riego en el hito 3:** 0,5 → «Cada dos semanas»; 1 → «Una vez por semana»; 1,5 → «Tres veces cada dos semanas»; 2 y 3 → «Dos/Tres veces por semana». Regla general para otros valores en el plan del hito 3. Los tests cubren 0, 0,5, 1, 1,5, 2, 3 y un valor raro.
- **Descartado:**
  - *Textos propios en el front, por id:* son datos que no vienen de la API, se desincronizan con la API real y cada planta nueva necesita su texto a mano.
  - *Añadir campos a la API:* rompe «la estructura debe ceñirse a la definición».
  - *Acordeón con consejos de cuidado por tramo de valor* («deja secar la tierra», «en invierno, la mitad»): es información que no da la API, escrita en el front. Sin consejos, el acordeón solo repetiría las pills, y el lector de pantalla lo oiría tres veces.
- **Cambio respecto a la versión anterior:** el acordeón de preguntas se aprobó y se retiró antes de programarlo. Al bajar a los textos se vio que las respuestas eran contenido propio y no traducción del dato.
- **Ajuste tras el hito 3 (Alberto):** en escritorio la ficha mide lo mismo que la foto, y su contenido va centrado en vertical para que no quede hueco abajo.
- **Ajuste de la descripción corta (Alberto, 13-12-2026):** decía «…y pide abono nitrogenado»; el verbo «pide» interpretaba el campo `fertilizerType` (tipo de fertilizante) como una necesidad de la planta. Pasa a «Planta de 40 cm que se riega cada dos semanas, con fertilizante nitrogenado»: cada palabra se apoya en un campo, y «fertilizante» es la del enunciado. Se descartó «sustrato» (es la tierra, no el abono).

## 21. Búsqueda: solo `name` y `binomialName`, tolerante a faltas con capa fonética, y pills de corrección
- **Punto de partida:** el enunciado pide filtrar por nombre y nombre científico conforme se escribe. No hay tags, filtros ni taxonomía, y no se añaden (decisiones 9 y 20). Lo único que se decide es cómo se compara.
- **Decisión (opción C):** una función pura sin dependencias.
  - **Exactas:** cada palabra escrita es el comienzo de una palabra de `name` o `binomialName`, después de normalizar (minúsculas, sin tildes, guiones ni espacios de más). «fi» encuentra los ficus, pero no «Espatifilo».
  - **Aproximadas:** capa fonética del español (h muda; y, ll e i; b y v; qu, k y c dura; z y c suave; plural) y, además, letras de más, de menos o cambiadas según la longitud de la palabra escrita: hasta 4 letras, ninguna; de 5 a 7, una; 8 o más, dos. Para proponer una planta tienen que encajar más de la mitad de las palabras escritas (con una sola palabra, esa): «orquidea mariposa blanca» propone la orquídea; «monstera grande» no propone nada. Elegido frente a «todas» (falla la búsqueda de Alberto) y «la mitad o más» (rompe «ficus lirata» y sugiere el hibisco para «rosa roja»).
  - **Orden:** las exactas en el orden de la API; las aproximadas, de más a menos parecida.
- **Presentación (opción A):**
  - **Lista:** filtra al instante; con 12 productos en memoria no hace falta esperar.
  - **Pills de corrección:** si no hay exactas pero sí aproximadas, aparecen bajo el buscador hasta tres pills «¿Querías decir: Hiedra?», 300 ms después de la última tecla. Al pulsar una se rellena el buscador y la lista muestra la planta. Sustituyen el bloque «¿Quizá buscabas…?» de la maqueta.
  - **Comportamiento:** son botones normales (Tab e Intro), no un desplegable que se recorre con flechas. Igual en móvil y en escritorio.
  - **Lector de pantalla:** recibe el aviso del número de resultados o de la corrección en la región `status`, con el mismo retardo.
- **Batería (fijada antes del código, en su propio commit):** 25 búsquedas que deben encontrar su planta, 6 que no deben encontrar nada y 3 límites conocidos («rosa», «sansevieria» y «sansiveria»), en `src/test/fixtures/searchBattery.ts`. Tres son de Alberto, añadidas sin ver el prototipo: «espatifilio» (la pasa), «sansiveria» (límite: sin sinónimos) y «orquidea mariposa blanca», que el prototipo falla porque exige que todas las palabras coincidan y «blanca» no está en los datos. Incluye las faltas reales de las reseñas («ibiscus», «yedras», «bontsai», «estephania erecta») y faltas habituales. Medido con un prototipo:

  | Opción | Aciertos | Falsos positivos |
  |---|---|---|
  | A · Solo normalizar | 36 % | 0 |
  | B · Errores por longitud | 82 % (falla «yedras») | 0 |
  | C · B más capa fonética | 100 % | 0 |

  Antes del commit, Alberto añade búsquedas propias que el prototipo no ha visto, para que la cifra no sea autoengaño.
- **Por qué:**
  - Es la única opción que pasa la métrica del PRD.
  - B falla en una falta real de las reseñas.
  - La capa fonética son unas 10 líneas más que B.
  - Las pills de corrección cumplen «ninguna aproximada se presenta como exacta», porque son una pregunta, no un resultado.
  - Esperar 300 ms solo para la pill y el aviso evita que salten con cada tecla, sin frenar el filtrado.
- **Factores:**
  - *Lo acordado:* sin campos ni dependencias.
  - *Plazo:* una función y un componente pequeño.
  - *Mantenimiento:* función pura probada con la batería.
  - *Escalabilidad:* el método vale para cientos de productos. Con un catálogo grande, la búsqueda iría al servidor (decisión 9, README).
- **Límites conocidos (README):**
  - «sansevieria», el nombre antiguo de la lengua de suegra, no encuentra nada, porque haría falta una lista de sinónimos que la API no trae.
  - «rosa» devuelve el Hibisco como exacta, por *rosa-sinensis*. Es correcto según el enunciado.
- **Disparadores:**
  - Falsos positivos en la batería: se baja la tolerancia.
  - Sugerir con muchos resultados mientras se escribe: desplegable accesible con Radix (decisión 16).
  - Catálogo grande: búsqueda en el servidor.
- **Descartado:**
  - *Solo normalizar:* no comprueba la hipótesis (decisión 8).
  - *Errores sin fonética:* falla «yedras».
  - *Pill con el primer resultado que lleva a la ficha:* una aproximada en primer plano se lee como exacta.
  - *Retrasar también la lista:* se aleja de «conforme escribe» y obliga a usar temporizadores falsos en todos los tests del listado.
  - *Retardo de un segundo:* se nota como lentitud; lo habitual está entre 250 y 400 ms.

## Documentación de cómo funciona (decisión de Alberto, 11-12-2026)
- **Decisión:** la explicación de Archify (recorrido de una petición, la API falsa en cada entorno, el buscador, el despliegue y el futuro) se publica con GitHub Pages desde `docs/` (https://ad1code.github.io/dulces-petalos/como-funciona.html), y sus cuatro diagramas van al README como SVG con tema claro y oscuro (`docs/diagramas/`). Sin la sección privada «Qué comprobar antes de la demo» ni rutas locales.
- **Por qué:** GitHub no muestra un HTML (enseña el código), así que los SVG se ven en el README y la página interactiva queda a un clic, separada del producto.
- **Descartado:** el HTML solo en `docs/` (hay que descargarlo para verlo); una ruta dentro de la app (`/como-funciona.html`): mete una tercera página en una SPA de «dos vistas principales», choca con la decisión 1 y suma 2 MB a cada despliegue.

## Para el README (pendientes de redactar en el hito 6)
- URL publicada: https://flores.adicodev.com (decisión 11).
- IVA incluido como lectura de `price` (decisión 10).
- Paginación y búsqueda en el servidor como mejora de contrato (decisión 9).
- Migración a TanStack Query al añadir escritura (decisión 14).
- Radix o UI SDK con un componente cuyo comportamiento no cubra el HTML nativo (diálogo, combobox, menú); Tailwind + shadcn y Storybook con el backoffice (decisión 16).
- Origen de cada imagen (Unsplash) y CDN propio con un catálogo grande (decisión 18).
- Playwright con prueba de humo tras cada publicación si los despliegues se vuelven frecuentes (decisión 15).
- Stock y disponibilidad como primera mejora que necesitaría la API (decisión 1).
- Filtros, varios idiomas y visión (decisión 9 y visión).

## Restricciones del enunciado aclaradas
- **La búsqueda no pasa por la API.** El contrato solo define `GET /api/product` y `GET /api/product/:id`, sin parámetros de búsqueda. La app pide la lista una vez y filtra en el cliente sobre `name` y `binomialName`.
- **Qué limita la búsqueda.** El contrato limita los datos y el lugar; el enunciado, los campos de texto. Nadie limita cómo se compara: tolerancia, orden y sugerencias son decisión propia.
- **Qué evalúa la prueba (deducido, no confirmado).** No el servidor ni la carga («el desarrollo del API no es relevante»). Sí el cliente: datos asíncronos y sus estados, coherencia entre listado y detalle (el detalle funciona solo y puede reutilizar lo ya cargado), filtro como estado derivado, enrutado, separación entre API e interfaz, y tests.

## Qué mira la prueba en la API (literal frente a deducido)
- **Literal:** la app consulta los datos a través de una API; la implementación es libre, la estructura (rutas y forma de la respuesta) no; el desarrollo de la API no es relevante.
- **Deducido, no confirmado — fallos que probablemente buscan:** datos importados como JSON en vez de pedidos (sin estados asíncronos); el detalle sacado de la lista en memoria en vez de su endpoint (falla al entrar por URL o recargar); contrato alterado (campos, parámetros, id convertido a número); solo el camino feliz; el simulador mezclado con el código de la app; un clon que no arranca porque el servicio falso externo caducó o exige configuración; tests contra la red real; esfuerzo desproporcionado en la API.
- **Cómo responde la decisión 13:** peticiones HTTP reales, un solo comando tras clonar, contrato exacto, 404 controlado, detalle por su endpoint, simulación en tests a nivel de red y fuera del código de la app, API limitada a dos rutas.

## Visión fuera de hitos (no cuenta para dar la prueba por terminada)
- **Base taxonómica:** enlazar cada producto con fuentes botánicas públicas (familia, nombres populares en varios idiomas, interior o exterior, sustrato, toxicidad, etiquetas).
- **Búsqueda y filtrado semiinteligentes:** por familia, aspecto parecido, uso y cuidados.
- **OCR en el buscador:** fotografiar una etiqueta o un nombre y buscarlo. Medir antes el coste por búsqueda y consulta.
- **RAG para catálogos grandes:** con unas 1.700 referencias, encontrar productos por descripción libre, cuidados o taxonomías. Medir antes el coste por consulta frente a una búsqueda estructurada.
- **Fuente única de gestión:** backoffice con productos, precios y stock para que la web y la tienda no se contradigan.
- **Métricas de negocio con tienda real:** porcentaje de búsquedas sin resultados, preguntas que llegan al mostrador.
