// Doble del contrato del enunciado: GET /api/product y GET /api/product/:id.
// Sirve también las imágenes a las que apunta imgUrl (decisión 18).
// No crece: sin búsqueda, sin escritura, sin paginación (decisión 13).
// Trabaja con Request/Response estándar para que el mismo código sirva al
// servidor de Vite en desarrollo, a Node en producción y a los tests.

import { readFile } from 'node:fs/promises'
import { products, type ProductRecord } from './products.ts'

const IMAGES_DIR = new URL('./images/', import.meta.url)
const KNOWN_IMAGES = new Set(products.map((product) => product.imageFile))

function toContract(product: ProductRecord, origin: string) {
  const { imageFile, ...fields } = product
  return { ...fields, imgUrl: `${origin}/images/${imageFile}` }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

function decodeSegment(segment: string): string | undefined {
  try {
    return decodeURIComponent(segment)
  } catch {
    return undefined
  }
}

async function serveImage(file: string | undefined): Promise<Response> {
  // Solo se sirven las imágenes que usa el catálogo: nada de rutas arbitrarias.
  if (file === undefined || !KNOWN_IMAGES.has(file)) {
    return new Response('Not found', { status: 404 })
  }
  const body = await readFile(new URL(file, IMAGES_DIR))
  return new Response(body, { headers: { 'Content-Type': 'image/webp' } })
}

/** Devuelve la respuesta del doble, o undefined si la ruta no es suya. */
export async function handleFakeApiRequest(request: Request): Promise<Response | undefined> {
  const url = new URL(request.url)
  const isApi = url.pathname === '/api/product' || url.pathname.startsWith('/api/product/')
  const isImage = url.pathname.startsWith('/images/')

  if (!isApi && !isImage) return undefined

  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } })
  }

  if (isImage) return serveImage(decodeSegment(url.pathname.slice('/images/'.length)))

  if (url.pathname === '/api/product') {
    return json(products.map((product) => toContract(product, url.origin)))
  }

  const id = decodeSegment(url.pathname.slice('/api/product/'.length))
  const product = products.find((candidate) => candidate.id === id)
  if (product === undefined) return json({ message: 'Product not found' }, 404)
  return json(toContract(product, url.origin))
}
