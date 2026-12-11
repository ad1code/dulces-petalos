# Dulces Pétalos

Catálogo web de una floristería: un listado de plantas con un buscador que entiende cómo escribe la gente y una ficha por planta con sus cuidados en español claro. SPA con React, TypeScript y Vite, hecha como prueba técnica.

**App publicada:** https://flores.adicodev.com

| | Escritorio (1440 px) | Móvil (390 px) |
|---|---|---|
| Listado | <img src="docs/capturas/listado-1440.jpeg" alt="Listado de plantas en escritorio, cuatro por fila, con el buscador arriba" width="480"> | <img src="docs/capturas/listado-390.jpeg" alt="Listado de plantas en móvil, una por fila" width="180"> |
| Detalle | <img src="docs/capturas/detalle-1440.jpeg" alt="Ficha de la lengua de suegra en escritorio: foto a la izquierda y datos a la derecha" width="480"> | <img src="docs/capturas/detalle-390.jpeg" alt="Ficha de la lengua de suegra en móvil" width="180"> |

**Las consultas a la API son peticiones reales.** Cada una se ve en la pestaña de red del navegador y deja una línea en los registros del servidor. Esto es lo que registró el contenedor en producción al pedir un id que no existe y, después, abrir una ficha en el navegador (11-12-2026, hora UTC):

```
10:43:14 GET /api/product/no-existe 404 2ms ← un id que no existe vuelve con 404
10:43:42 GET /product/k3m9q 200 2ms         ← el navegador pide la ruta de la ficha
10:43:42 GET /api/product/k3m9q 200 1ms     ← la app pide los datos a la API
10:43:42 GET /images/monstera.webp 200 3ms  ← y la foto a la que apunta imgUrl
```

Los `.js` y `.css` no aparecen en esa visita porque el navegador los sirve de su caché. Las líneas `HEAD /api/product`, cada 30 segundos, son la comprobación de salud del contenedor.

## Índice
- [Arrancar](#arrancar)
- [Qué cumple del enunciado](#qué-cumple-del-enunciado)
- [Más allá de lo pedido](#más-allá-de-lo-pedido)
- [Decisiones](#decisiones)
- [Límites conocidos y qué haría saltar cada mejora](#límites-conocidos-y-qué-haría-saltar-cada-mejora)
- [Visión](#visión)
- [Obstáculos y cómo se resolvieron](#obstáculos-y-cómo-se-resolvieron)
- [Uso de IA](#uso-de-ia)
- [Estructura del código](#estructura-del-código)
- [Créditos y licencia](#créditos-y-licencia)

## Arrancar

Necesitas Node 22.12 o superior (la versión de desarrollo está en `.nvmrc`).

```bash
npm ci
npm start       # entorno de desarrollo, con la API falsa incluida
npm run build   # compila para producción en dist/
npm test        # tests, cobertura y comprobaciones de accesibilidad
```

`npm start` levanta la app y la API en el mismo servidor y en el mismo origen, sin configurar nada.

## Qué cumple del enunciado

- [x] Dos vistas: listado (`/`) y detalle (`/product/:id`), con enrutado en el cliente y sin SSR.
- [x] El listado muestra todos los productos de la API, hasta 4 por fila según el ancho (1, 2, 3 o 4 columnas).
- [x] El buscador filtra por nombre y nombre científico mientras se escribe.
- [x] Al pulsar un producto se navega a su detalle, y desde el detalle se vuelve atrás.
- [x] HEADER con el logotipo (enlace a la home) y migas de pan.
- [x] ITEM con imagen, nombre, nombre científico y precio.
- [x] IMAGE y DESCRIPTION con nombre, nombre científico, precio, riegos por semana, fertilizante («fosforado» o «nitrogenado») y altura.
- [x] API con la estructura exacta del enunciado (`GET /api/product` y `GET /api/product/:id`), sin campos añadidos.
- [x] Scripts `start`, `build` y `test`.

## Más allá de lo pedido

- **Búsqueda tolerante a faltas.** Primero se fijó una batería de búsquedas sacadas de faltas reales («ibiscus», «yedras», «bontsai») y luego se escribió un buscador que la pasa entera. Si no hay coincidencias exactas, ofrece pills «¿Querías decir…?» bajo el buscador, separadas de los resultados.
- **Todos los estados tratados y con test:** cargando (esqueletos con el tamaño final), error con «Recargar», sin resultados, planta no encontrada, imagen rota y API que no responde en 10 segundos.
- **Accesibilidad:**
  - axe-core en cada estado dentro de `npm test`;
  - un test que comprueba el contraste WCAG AA de los colores;
  - foco y título de pestaña en cada cambio de pantalla;
  - Lighthouse: 100 en accesibilidad, buenas prácticas y SEO.
- **Una sola API falsa** para desarrollo, tests (MSW) y producción: el contrato se define una vez.
- **Tests:** 265, con cobertura del 99 % en la capa de API, las utilidades, los hooks y la lógica de búsqueda y de ficha (el umbral del 80 % está dentro de `npm test`).

## Decisiones

| Tema | Elegido | Por qué | Descartado |
|---|---|---|---|
| Base | React + TypeScript con Vite | Estándar, tipado de extremo a extremo y arranque inmediato | Next.js (trae SSR, que el enunciado excluye) |
| API falsa | Un módulo propio sin dependencias, con `Request`/`Response` estándar, montado en Vite y en MSW | Un solo contrato para desarrollo, tests y producción; peticiones HTTP reales y observables | Servicios externos tipo mockapi (no se controlan errores ni latencia) |
| Datos | Capa de API tipada que valida el contrato y lanza errores con nombre, más hooks propios con caché de sesión | Para dos lecturas, una librería de datos no compensa | TanStack Query (ver límites) |
| Tests | Vitest, Testing Library, MSW, axe-core y cobertura dentro de `test` | Una sola configuración que comparte Vite | Jest; Playwright de momento |
| Estilos | CSS Modules con tokens en variables CSS, componentes propios y Tabler Icons | Cero dependencias de estilos; diseño propio, no el de una plantilla | Tailwind + shadcn (piezas que aquí solo serían marcado) |
| Tipografía | Onest, alojada en el repo | Una sola familia; no depende de un CDN de fuentes | La serif que una IA elige por defecto |
| Búsqueda | Función pura: exactas por comienzo de palabra y, si no hay, sugerencias por fonética del español y errores según la longitud de la palabra | Es la única opción probada que acierta el 100 % de la batería sin falsos positivos | Solo normalizar (36 %); errores sin fonética (falla «yedras») |
| Ficha | Solo **traduce** los datos del contrato: 0,5 riegos → «Cada dos semanas», `nitrogen` → «Nitrogenado» | El enunciado declara la API como única fuente de información | Consejos de cuidado escritos en el front |
| Precio | Se lee como precio con IVA incluido | La tienda vende al cliente final | — |
| Publicación | Contenedor Docker en un servidor propio con Dokploy | Peticiones reales visibles en los registros; app y API en el mismo origen | Hosting estático (no se observan las consultas) |

## Límites conocidos y qué haría saltar cada mejora

- **Paginación y búsqueda en el servidor.** Hoy se descarga el catálogo entero y se filtra en el navegador: con pocos productos es lo más rápido y lo que menos carga al servidor. Con un catálogo grande, la API necesitaría `?q=` y paginación, lo que cambia el contrato.
- **TanStack Query** cuando la app escriba datos (backoffice: precios, stock). La migración solo toca los hooks.
- **Radix o UI SDK** con el primer componente cuyo comportamiento no cubra el HTML nativo (diálogo, combobox, menú). **Tailwind + shadcn y Storybook** con un backoffice completo.
- **CDN de imágenes** con un catálogo grande. Hoy las sirve la propia API falsa.
- **Playwright** con una prueba de humo tras cada publicación, si los despliegues se vuelven frecuentes.
- **Stock y disponibilidad:** es la primera mejora que necesitaría la API.
- **Filtros** (por fertilizante, precio…) e **interfaz en varios idiomas**: el mockup solo dibuja un buscador y los nombres llegan en un idioma.
- **Sinónimos:** «sansevieria», el nombre antiguo de la lengua de suegra, no encuentra nada, porque la API no trae sinónimos. «rosa» devuelve el hibisco porque su nombre científico es *Hibiscus rosa-sinensis*; es lo que pide el enunciado.

## Visión

El catálogo está planteado como la cara pública de un futuro sistema de gestión, sin construir nada que el enunciado no pida:

- una base taxonómica (familia, interior o exterior, nombres populares) para búsquedas y filtros más ricos;
- un backoffice como fuente única de productos, precios y stock;
- métricas de búsquedas sin resultados.

La carpeta `src/features/` deja escrito dónde entraría cada pieza.

## Obstáculos y cómo se resolvieron

- **Un test que pasaba sin probar nada.** Vitest devuelve, por defecto, un objeto que inventa cualquier clase de CSS Modules, así que el test de nombres de clase pasaba aunque faltara la configuración. Se activó el procesado real de `.module.css` en los tests y se comprobó que el test falla sin ella.
- **MSW 3 cambió su API** (`onUnhandledRequest` pasó a `onUnhandledFrame`). Lo detectó la configuración de TypeScript propia de los tests.
- **Una búsqueda añadida por el autor rompió la regla del buscador.** «orquidea mariposa blanca» no encontraba nada porque se exigía que coincidieran todas las palabras, y el color no está en los datos. La batería no se cambió: se ajustó la regla para que las sugerencias pidan más de la mitad de las palabras.
- **El foco no volvía al listado.** Al volver atrás, el enrutador marca la primera entrada igual que la carga inicial. Ahora la app recuerda si ya ha mostrado una pantalla en la sesión.
- **Un acordeón de cuidados que no venía de la API.** Se diseñó y se aprobó, pero al escribir sus textos se vio que eran información inventada en el front. Se retiró antes de programarlo.

## Uso de IA

Se usó un asistente de IA para proponer opciones, escribir código y revisar. Cada decisión la tomó el autor entre opciones valoradas por escalabilidad, coste de mantenimiento, plazo y lo acordado. Hubo propuestas que se descartaron con motivo, entre ellas:

- el acordeón de cuidados;
- `vitest-axe`, que estaba abandonado;
- la tipografía serif por defecto;
- un desplegable de sugerencias que habría pedido otra dependencia.

## Estructura del código

```
server/                 API falsa (datos, imágenes y el manejador del contrato) y servidor de producción
src/api/                cliente tipado, validación del contrato y errores con nombre
src/features/catalog/   listado, detalle, buscador, ficha y sus hooks
src/components/         piezas compartidas: header, mensajes de estado, botones
src/lib/                utilidades y hooks genéricos (precio, retardo, foco, título)
src/styles/             tokens del diseño y estilos base
src/test/               configuración de tests, MSW y la batería de búsquedas
```

Cada test vive junto a su archivo (`*.test.ts(x)`).

En producción, el `Dockerfile` construye la app y pasa los tests en una primera etapa; la imagen final solo lleva `dist/`, el servidor con sus imágenes y Node, que arranca `server/production.ts`: sirve la API, los archivos de la app y devuelve la app en cualquier otra ruta.

## Créditos y licencia

**Fotos** de [Unsplash](https://unsplash.com), con su licencia:

- [Monstera](https://unsplash.com/photos/TSKYvXf1d4M), de Febri Adiawarja
- [Hibisco](https://unsplash.com/photos/TTaxId0Im2s), de Robert Thiemann
- [Hiedra](https://unsplash.com/photos/IeOBq0pb7jY), de Pascal Meier
- [Bonsái de ficus](https://unsplash.com/photos/jfKJZRlojfk), de Carl Beech
- [Ficus lira](https://unsplash.com/photos/0lMsPK8u1EU), de Rochelle Lee
- [Ficus elástica](https://unsplash.com/photos/oRWRlTgBrPo), de Scott Webb
- [Espatifilo](https://unsplash.com/photos/wqZMzSu2Qtc), de Sehaj
- [Orquídea mariposa](https://unsplash.com/photos/kly-z2c54b0), de Alexandra Nosova
- [Lengua de suegra](https://unsplash.com/photos/m4kw7twpA6k), de Kelly Sikkema
- [Lavanda](https://unsplash.com/photos/eLrCA71PDtg), de Leon Jacobs
- [Aloe vera](https://unsplash.com/photos/T0inbt7nRME), de Stephanie Harvey
- [Poto](https://unsplash.com/photos/O2GkcIKlg4c), de Francesca Piva

**Tipografía:** [Onest](https://github.com/googlefonts/onest), con licencia SIL Open Font License 1.1 (`src/assets/fonts/OFL.txt`).

**Iconos:** [Tabler Icons](https://tabler.io/icons), con licencia MIT.

**Código:** licencia MIT (`LICENSE`). Las fotos y la tipografía conservan sus propias licencias.
