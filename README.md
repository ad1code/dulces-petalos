# Dulces Pétalos

Catálogo web de una floristería, hecho como prueba técnica: un listado de plantas con un buscador que entiende cómo escribe la gente y una ficha por planta con sus cuidados en español claro. Es una SPA con React, TypeScript y Vite.

App publicada: https://flores.adicodev.com

| | Escritorio (1440 px) | Móvil (390 px) |
|---|---|---|
| Listado | <img src="docs/capturas/listado-1440.jpeg" alt="Listado de plantas en escritorio, cuatro por fila, con el buscador arriba" width="480"> | <img src="docs/capturas/listado-390.jpeg" alt="Listado de plantas en móvil, una por fila" width="180"> |
| Detalle | <img src="docs/capturas/detalle-1440.jpeg" alt="Ficha de la lengua de suegra en escritorio: foto a la izquierda y datos a la derecha" width="480"> | <img src="docs/capturas/detalle-390.jpeg" alt="Ficha de la lengua de suegra en móvil" width="180"> |

Las consultas a la API son peticiones HTTP reales: se ven en la pestaña de red del navegador y en los registros del servidor. Esto registró el contenedor en producción al pedir un id que no existe y abrir después una ficha (11-12-2026, hora UTC):

```
10:43:14 GET /api/product/no-existe 404 2ms ← un id que no existe vuelve con 404
10:43:42 GET /product/k3m9q 200 2ms         ← el navegador pide la ruta de la ficha
10:43:42 GET /api/product/k3m9q 200 1ms     ← la app pide los datos a la API
10:43:42 GET /images/monstera.webp 200 3ms  ← y la foto a la que apunta imgUrl
```

Los `.js` y `.css` no aparecen porque el navegador los tenía en caché. Las líneas `HEAD /api/product` que salen cada 30 segundos son la comprobación de salud del contenedor.

## Arrancar

Necesitas Node 22.12 o superior (la versión de desarrollo está en `.nvmrc`).

```bash
npm ci
npm start       # entorno de desarrollo, con la API falsa incluida
npm run build   # compila para producción en dist/
npm test        # tests, cobertura y comprobaciones de accesibilidad
```

`npm start` sirve la app y la API falsa desde el mismo servidor, sin configurar nada.

## Qué cumple del enunciado

- [x] Dos vistas, listado (`/`) y detalle (`/product/:id`), con enrutado en el cliente y sin SSR.
- [x] El listado muestra todos los productos de la API, de 1 a 4 por fila según el ancho.
- [x] El buscador filtra por nombre y nombre científico mientras se escribe.
- [x] Pulsar un producto abre su detalle, y desde el detalle se vuelve atrás.
- [x] HEADER con el logotipo, que enlaza a la home, y migas de pan.
- [x] ITEM con imagen, nombre, nombre científico y precio.
- [x] IMAGE y DESCRIPTION con nombre, nombre científico, precio, riegos por semana, fertilizante («fosforado» o «nitrogenado») y altura.
- [x] API con la estructura exacta del enunciado (`GET /api/product` y `GET /api/product/:id`), sin campos añadidos.
- [x] Scripts `start`, `build` y `test`.

## Más allá de lo pedido

El buscador tolera faltas. Antes de escribirlo se fijó una batería de búsquedas sacadas de faltas reales («ibiscus», «yedras», «bontsai»), y el buscador la pasa entera. Si no hay coincidencias exactas, propone plantas con pills «¿Querías decir…?» bajo el buscador, aparte de los resultados.

Cada estado tiene su pantalla y su test: cargando (con esqueletos del tamaño final), error con «Recargar», sin resultados, planta no encontrada, imagen rota y API que no responde en 10 segundos.

En accesibilidad, `npm test` pasa axe-core en cada estado y comprueba que los colores cumplen el contraste WCAG AA. Cada cambio de pantalla mueve el foco y actualiza el título de la pestaña, y Lighthouse da 100 en accesibilidad, buenas prácticas y SEO.

Hay 265 tests. La cobertura es del 99 % en la capa de API, las utilidades, los hooks y la lógica de búsqueda y de ficha, y `npm test` falla si baja del 80 %.

## Cómo funciona

La explicación completa, con los diagramas interactivos y enlaces a cada parte del código, está en [Cómo funciona Dulces Pétalos](https://ad1code.github.io/dulces-petalos/como-funciona.html).

Al abrir una ficha en producción, Traefik (en Dokploy) termina el HTTPS y reenvía la petición al contenedor con `X-Forwarded-Proto` y `X-Forwarded-Host`. `server/production.ts` se la pasa a la API falsa; si la ruta no es suya, sirve el archivo de `dist/` o, en una ruta de la SPA, `index.html`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/peticion-ficha-dark.svg">
  <img src="docs/diagramas/peticion-ficha-light.svg" alt="Diagrama de secuencia: el navegador pide /product/w5q6n, después /api/product/w5q6n y la foto, y cada petición pasa por Traefik y production.ts">
</picture>

La misma función, `handleFakeApiRequest`, responde en desarrollo (plugin de Vite), en los tests (MSW) y en producción (`server/production.ts`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/entornos-api-dark.svg">
  <img src="docs/diagramas/entornos-api-light.svg" alt="Diagrama de arquitectura: el plugin de Vite, MSW y production.ts llaman a la misma API falsa">
</picture>

El buscador trabaja en el navegador. Una planta es exacta si cada palabra escrita es el comienzo de una palabra de su nombre o de su nombre científico. Si no hay exactas, busca sugerencias con la fonética del español y con errores según la longitud de la palabra, y las ofrece como pills «¿Querías decir…?».

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/flujo-buscador-dark.svg">
  <img src="docs/diagramas/flujo-buscador-light.svg" alt="Diagrama de flujo del buscador: normalizar, buscar exactas y, si no hay, sugerencias por fonética y errores, mostradas como pills">
</picture>

Cada push a `main` publica la app: Dokploy construye la imagen (con el build y los tests dentro) y la arranca detrás de Traefik.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/flujo-despliegue-dark.svg">
  <img src="docs/diagramas/flujo-despliegue-light.svg" alt="Diagrama de flujo del despliegue: push a main, construcción de la imagen con tests, arranque del contenedor detrás de Traefik">
</picture>

## Decisiones

| Tema | Elegido | Por qué | Descartado |
|---|---|---|---|
| Base | React + TypeScript con Vite | Estándar, tipado de extremo a extremo y arranque inmediato | Next.js (trae SSR, que el enunciado excluye) |
| API falsa | Un módulo propio sin dependencias, con `Request`/`Response` estándar, montado en Vite y en MSW | Un solo contrato para desarrollo, tests y producción, con peticiones HTTP reales | Servicios externos tipo mockapi (no se controlan errores ni latencia) |
| Datos | Capa de API tipada que valida el contrato y lanza errores con nombre, y hooks propios con caché de sesión | Para dos lecturas no compensa una librería de datos | TanStack Query (ver límites) |
| Tests | Vitest, Testing Library, MSW, axe-core y cobertura dentro de `test` | Una sola configuración, compartida con Vite | Jest; Playwright de momento |
| Estilos | CSS Modules con tokens en variables CSS, componentes propios y Tabler Icons | Sin dependencias de estilos y con diseño propio | Tailwind + shadcn (aquí solo aportarían marcado) |
| Tipografía | Onest, alojada en el repo | Una sola familia y sin depender de un CDN de fuentes | La serif que una IA elige por defecto |
| Búsqueda | Función pura: exactas por comienzo de palabra y, si no hay, sugerencias por fonética del español y errores según la longitud de la palabra | Fue la única opción probada que acertó el 100 % de la batería sin falsos positivos | Solo normalizar (36 %); errores sin fonética (falla «yedras») |
| Ficha | Traduce los datos del contrato: 0,5 riegos → «Cada dos semanas», `nitrogen` → «Nitrogenado» | El enunciado declara la API como única fuente de información | Consejos de cuidado escritos en el front |
| Precio | Se lee como precio con IVA incluido | La tienda vende al cliente final | — |
| Publicación | Contenedor Docker en un servidor propio con Dokploy | Las peticiones se ven en los registros, y app y API comparten origen | Hosting estático (no se observan las consultas) |

## Límites y qué haría saltar cada mejora

- Hoy se descarga el catálogo entero y se filtra en el navegador, que con pocos productos es lo más rápido y lo que menos carga al servidor. Con un catálogo grande, la API necesitaría búsqueda (`?q=`) y paginación, y eso cambia el contrato.
- TanStack Query entraría cuando la app escriba datos (un backoffice con precios y stock). La migración solo toca los hooks.
- Radix o UI SDK, con el primer componente que el HTML nativo no cubra (diálogo, combobox, menú). Tailwind + shadcn y Storybook, con un backoffice completo.
- Un CDN de imágenes, con un catálogo grande. Hoy las sirve la propia API falsa.
- Playwright con una prueba de humo tras cada publicación, si los despliegues se vuelven frecuentes.
- Stock y disponibilidad son lo primero que habría que añadir a la API.
- No hay filtros (por fertilizante, precio…) ni varios idiomas: el mockup solo dibuja un buscador y los nombres llegan en un idioma.
- Sin sinónimos en la API, «sansevieria», el nombre antiguo de la lengua de suegra, no encuentra nada. «rosa» devuelve el hibisco porque su nombre científico es *Hibiscus rosa-sinensis*, y el enunciado pide buscar también por nombre científico.

## Visión

El catálogo está pensado como la cara pública de un futuro sistema de gestión, sin construir nada que el enunciado no pida. Las siguientes piezas serían una base taxonómica (familia, interior o exterior, nombres populares) para buscar y filtrar mejor, un backoffice como fuente única de productos, precios y stock, y métricas de búsquedas sin resultados. La carpeta `src/features/` marca dónde entraría cada una.

## Obstáculos y cómo se resolvieron

- Un test pasaba sin probar nada. Por defecto, Vitest devuelve un objeto que inventa cualquier clase de CSS Modules, así que el test de nombres de clase pasaba aunque faltara la configuración. Se activó el procesado real de `.module.css` en los tests y se comprobó que, sin él, el test falla.
- MSW 3 cambió su API (`onUnhandledRequest` pasó a `onUnhandledFrame`). Lo detectó la configuración de TypeScript de los tests.
- «orquidea mariposa blanca», una búsqueda que añadió el autor, no encontraba nada: la regla exigía que coincidieran todas las palabras y el color no está en los datos. La batería se dejó como estaba y se cambió la regla, que ahora pide más de la mitad de las palabras para sugerir.
- Al volver atrás, el foco no regresaba al listado, porque el enrutador marca la primera entrada igual que la carga inicial. Ahora la app recuerda si ya ha mostrado una pantalla en la sesión.
- Se diseñó y aprobó un acordeón de cuidados, pero al escribir sus textos se vio que era información inventada en el front. Se retiró antes de programarlo.

## Uso de IA

Un asistente de IA propuso opciones, escribió código y revisó. Cada decisión la tomó el autor entre opciones valoradas por escalabilidad, coste de mantenimiento, plazo y lo acordado, y varias propuestas se descartaron con motivo: el acordeón de cuidados, `vitest-axe` (abandonado), la tipografía serif por defecto y un desplegable de sugerencias que habría pedido otra dependencia.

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

En producción, el `Dockerfile` compila la app y pasa los tests en una primera etapa. La imagen final solo lleva Node, `dist/` y el servidor con sus imágenes: `server/production.ts` sirve la API y los archivos de la app, y devuelve la app en cualquier otra ruta.

## Créditos y licencia

Fotos de [Unsplash](https://unsplash.com), con su licencia:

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

La tipografía es [Onest](https://github.com/googlefonts/onest), con licencia SIL Open Font License 1.1 (`src/assets/fonts/OFL.txt`). Los iconos son de [Tabler Icons](https://tabler.io/icons), con licencia MIT. El código tiene licencia MIT (`LICENSE`); las fotos y la tipografía conservan las suyas.
