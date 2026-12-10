// Monta el doble de la API en el servidor de Vite (desarrollo y `vite preview`):
// un solo comando, mismo origen que la app, sin CORS.

import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { handleFakeApiRequest } from './fakeApi.ts'

type Next = (error?: unknown) => void

async function middleware(req: IncomingMessage, res: ServerResponse, next: Next) {
  try {
    const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url ?? '/'}`, {
      method: req.method,
    })
    const response = await handleFakeApiRequest(request)
    if (response === undefined) return next()

    res.statusCode = response.status
    response.headers.forEach((value, key) => res.setHeader(key, value))
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch (error) {
    next(error)
  }
}

export function fakeApiPlugin(): Plugin {
  return {
    name: 'dulces-petalos-fake-api',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}
