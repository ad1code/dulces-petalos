// Servidor de producción (decisión 11): el mismo doble de la API que en
// desarrollo, los archivos de dist/ y la app en cualquier otra ruta, para que
// recargar /product/:id no dé 404. Sin dependencias: node:http y nada más.
// Node ejecuta este archivo TypeScript directamente, sin compilarlo.

import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleFakeApiRequest } from './fakeApi.ts'

const ALLOWED_METHODS = 'GET, HEAD'

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

// Vite pone un hash en el nombre de lo que genera en /assets/: si el contenido
// cambia, cambia el nombre, así que el navegador puede guardarlo un año.
// El resto (index.html, robots.txt) se revalida en cada visita para que un
// despliegue nuevo se vea al momento.
const IMMUTABLE = 'public, max-age=31536000, immutable'
const REVALIDATE = 'no-cache'

type Handler = (request: Request) => Promise<Response>

/** Ruta del archivo dentro de distDir, o undefined si no existe o se sale de ella. */
async function findFile(root: string, pathname: string): Promise<string | undefined> {
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return undefined
  }
  // URL ya resuelve «../», pero no «..%2f»: se comprueba de nuevo tras decodificar.
  if (decoded.includes('\0')) return undefined
  const path = resolve(root, `.${decoded}`)
  if (!path.startsWith(root + sep)) return undefined

  try {
    return (await stat(path)).isFile() ? path : undefined
  } catch {
    return undefined
  }
}

async function serveFile(path: string, cacheControl: string): Promise<Response> {
  const body = await readFile(path)
  return new Response(body, {
    headers: {
      'Content-Type': CONTENT_TYPES[extname(path)] ?? 'application/octet-stream',
      'Cache-Control': cacheControl,
    },
  })
}

function withoutBody(response: Response): Response {
  return new Response(null, { status: response.status, headers: response.headers })
}

/** Responde a una petición estándar: API falsa, archivo de dist/ o la app. */
export function createHandler(distDir: string): Handler {
  const root = resolve(distDir)
  const indexHtml = resolve(root, 'index.html')

  async function handleGet(request: Request): Promise<Response> {
    const apiResponse = await handleFakeApiRequest(request)
    if (apiResponse !== undefined) return apiResponse

    const { pathname } = new URL(request.url)
    const file = await findFile(root, pathname)
    if (file !== undefined) {
      return serveFile(file, pathname.startsWith('/assets/') ? IMMUTABLE : REVALIDATE)
    }

    // Una ruta con extensión pide un archivo: si falta, 404. Devolver la app
    // en su lugar haría que un .js perdido llegase como HTML.
    if (extname(pathname) !== '') return new Response('Not found', { status: 404 })

    // Cualquier otra ruta es de la SPA: el enrutado lo resuelve el navegador.
    return serveFile(indexHtml, REVALIDATE)
  }

  return async function handle(request) {
    if (request.method === 'HEAD') {
      return withoutBody(await handleGet(new Request(request.url)))
    }
    if (request.method !== 'GET') return methodNotAllowed()
    return handleGet(request)
  }
}

function methodNotAllowed(): Response {
  return new Response('Method not allowed', { status: 405, headers: { Allow: ALLOWED_METHODS } })
}

function firstHeader(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  // Con varios proxies llega «https, http»: el primero es el que vio el navegador.
  return raw?.split(',')[0]?.trim() || undefined
}

/**
 * Detrás del proxy de Dokploy (Traefik) Node recibe http y el host interno.
 * El protocolo y el host públicos llegan en X-Forwarded-Proto y X-Forwarded-Host;
 * sin ellos, imgUrl saldría con http:// y el navegador bloquearía las fotos en
 * una web https. Traefik sustituye esas cabeceras si las manda el cliente.
 */
function toRequest(req: IncomingMessage): Request {
  const forwardedProto = firstHeader(req.headers['x-forwarded-proto'])
  const protocol = forwardedProto === 'https' ? 'https' : 'http'
  const host = firstHeader(req.headers['x-forwarded-host']) ?? req.headers.host ?? 'localhost'
  return new Request(`${protocol}://${host}${req.url ?? '/'}`, { method: req.method })
}

async function send(res: ServerResponse, response: Response) {
  res.writeHead(response.status, Object.fromEntries(response.headers))
  res.end(response.body === null ? undefined : Buffer.from(await response.arrayBuffer()))
}

export function createProductionServer(distDir: string): Server {
  const handle = createHandler(distDir)

  async function respond(req: IncomingMessage): Promise<Response> {
    // El método se mira antes de construir la Request: con CONNECT o TRACE,
    // el constructor lanza un error en lugar de dejar responder 405.
    if (req.method !== 'GET' && req.method !== 'HEAD') return methodNotAllowed()

    let request: Request
    try {
      request = toRequest(req)
    } catch {
      // El host o la ruta no forman una URL válida.
      return new Response('Bad request', { status: 400 })
    }

    try {
      return await handle(request)
    } catch (error) {
      // Un fallo leyendo disco: se registra y se responde sin tumbar el proceso.
      console.error(error)
      return new Response('Internal server error', { status: 500 })
    }
  }

  return createServer(async (req, res) => {
    const startedAt = performance.now()
    const response = await respond(req)
    await send(res, response)
    // Una línea por petición en la salida estándar: son los registros que
    // muestra Dokploy, donde se observan las consultas a la API (decisión 11).
    const ms = Math.round(performance.now() - startedAt)
    console.log(`${req.method} ${req.url} ${response.status} ${ms}ms`)
  })
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3000)
  const server = createProductionServer(fileURLToPath(new URL('../dist/', import.meta.url)))
  server.listen(port, () => console.log(`Dulces Pétalos en el puerto ${port}`))

  // Docker para el contenedor con SIGTERM; Node, como proceso 1, no lo atiende
  // por defecto y Docker esperaría 10 segundos antes de matarlo.
  process.on('SIGTERM', () => server.close(() => process.exit(0)))
}
