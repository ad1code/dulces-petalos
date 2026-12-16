# Plan: Hito 5 · Publicado

**Source PRD**: `.claude/prds/dulces-petalos.prd.md`
**Selected Milestone**: 5 · Publicado
**Complexity**: Medium
**Estado**: completado el 11-12-2026. Commits: `1ffccb4` (servidor de producción y su test), `50c0bbe` (`Dockerfile` y `.dockerignore`), `5af13fe` (capturas en el README). El enlace del README (`a677ec4`) lo hizo la sesión del hito 6.

## Summary
Publicar la app y la API falsa en Dokploy, en `https://flores.adicodev.com`, con las consultas observables en el navegador y en los registros del contenedor (decisión 11). En desarrollo todo lo servía Vite; en producción hacía falta un programa dentro del contenedor que respondiera a la API, sirviera `dist/` y devolviera la app en cualquier ruta de la SPA.

## Patterns to Mirror
| Category | Source | Pattern |
|---|---|---|
| API falsa | `server/fakeApi.ts` | `Request`/`Response` estándar; `undefined` si la ruta no es suya |
| Tests de servidor | `server/fakeApi.test.ts` | `// @vitest-environment node`, sin MSW para el servidor real |

## Decisiones (confirmadas por Alberto)

| # | Tema | Elegido | Por qué | Alternativa descartada |
|---|---|---|---|---|
| m30 | Arranque en producción | `server/production.ts` con `node:http`, sin dependencias; Node 26 ejecuta el TypeScript | Mismo doble que en desarrollo y tests, imagen sin paquetes, testeable | `vite preview` (no es para producción, arrastra dependencias de desarrollo, también obligaba a tocar código); Express o Hono; nginx + Node |
| m31 | Script en `package.json` | Ninguno: el contenedor arranca con `node server/production.ts` | Sin npm en medio llega la señal de parada de Docker; un script solo daba comodidad | `serve` |
| m32 | Imagen | Dos etapas sobre `node:26.13.1-alpine3.24`; build y tests en la primera; la final sin `node_modules`, usuario `node`, `HEALTHCHECK` con `HEAD` | Lo que falla no se publica; `HEAD` se distingue de las consultas en los registros | `slim`; chequeo con `GET` |
| m33 | Dominio | `flores.adicodev.com`, registro A en Cloudflare en gris | Let's Encrypt por HTTP-01 sin 526; sin caché de Cloudflare las imágenes llegan a los registros | Nube naranja |
| m34 | App en Dokploy | Proyecto «Dulces Pétalos», origen GitHub con la app ya instalada, `Dockerfile`, puerto 3000, HTTPS, despliegue automático en cada push | Igual que ReceTony en el mismo VPS; creada por la API | Repo por URL pública sin webhook |
| m35 | Capturas | En `docs/capturas/` y en el README, no en `_privado/evidencias/` | Decisión de Alberto: quien evalúa ve la app sin abrirla | Solo como evidencia privada |

## Trampas resueltas
- **Proxy:** Traefik entrega `http` y el host interno; `imgUrl` se construye con `X-Forwarded-Proto` y `X-Forwarded-Host` (primer valor). Con test.
- **Fuera de `dist/`:** `URL` resuelve `../` pero no `..%2f`; se comprueba tras decodificar. Con test.
- **Archivo con extensión que no existe:** 404, no la app (un `.js` perdido no llega como HTML).
- **`CONNECT`/`TRACE`:** el constructor de `Request` lanza; el método se comprueba antes (405).
- **MSW en el setup global** interceptaba el `fetch` del test del servidor real; se apaga en ese archivo. Alternativa más limpia anotada: separar en Vitest los tests del servidor.
- **Node como proceso 1** no atiende SIGTERM: se cierra el servidor al recibirlo (`docker stop` sale con 0).

## Validation
- `npm test`: 265 tests, cobertura 99,5 %; `tsc -b` y `oxlint` sin errores.
- Local: `docker build` y `docker run`: rutas, API, 404, imagen, `imgUrl` reenviado, 405, usuario `node`, `healthy`, parada limpia.
- Producción (Chrome DevTools y API de Dokploy): HTTPS y redirección desde http; consola limpia; todo al mismo origen; recargar `/product/w5q6n` muestra la ficha; id inventado → «Planta no encontrada» y 404 de la API; cada consulta del navegador aparece en los registros del contenedor. Evidencia en `_privado/evidencias/produccion-registros.txt`.
