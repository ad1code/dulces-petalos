// @vitest-environment node
import { access } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { handleFakeApiRequest } from './fakeApi.ts'
import { products } from './products.ts'

const ORIGIN = 'http://localhost:5173'
const CONTRACT_KEYS = [
  'binomialName',
  'fertilizerType',
  'heightInCm',
  'id',
  'imgUrl',
  'name',
  'price',
  'wateringsPerWeek',
]

type ContractProduct = Record<string, unknown>

async function readJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T
}

async function get(path: string, method = 'GET') {
  const response = await handleFakeApiRequest(new Request(`${ORIGIN}${path}`, { method }))
  if (response === undefined) throw new Error(`La ruta ${path} no es del doble`)
  return response
}

describe('GET /api/product', () => {
  it('devuelve todos los productos con la forma exacta del contrato', async () => {
    const response = await get('/api/product')
    const body = await readJson<ContractProduct[]>(response)

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toMatch(/^application\/json/)
    expect(body).toHaveLength(products.length)
    for (const product of body) {
      expect(Object.keys(product).sort()).toEqual(CONTRACT_KEYS)
      expect(['nitrogen', 'phosphorus']).toContain(product.fertilizerType)
      expect(typeof product.id).toBe('string')
    }
  })

  it('construye imgUrl como URL completa con el dominio de la petición', async () => {
    const [first] = await readJson<ContractProduct[]>(await get('/api/product'))

    expect(first.imgUrl).toBe(`${ORIGIN}/images/${products[0].imageFile}`)
  })
})

describe('GET /api/product/:id', () => {
  it('devuelve el producto con ese id', async () => {
    const response = await get('/api/product/k3m9q')
    const body = await readJson<ContractProduct>(response)

    expect(response.status).toBe(200)
    expect(body).toMatchObject({ id: 'k3m9q', name: 'Monstera' })
    expect(Object.keys(body).sort()).toEqual(CONTRACT_KEYS)
  })

  it.each([
    ['inexistente', '/api/product/zzzzz'],
    ['en mayúsculas', '/api/product/K3M9Q'],
    ['con espacios', '/api/product/%20k3m9q'],
    ['con un escape mal formado', '/api/product/%E0%A4%A'],
    ['vacío', '/api/product/'],
  ])('responde 404 con un id %s', async (_case, path) => {
    const response = await get(path)

    expect(response.status).toBe(404)
    expect(await readJson<unknown>(response)).toEqual({ message: 'Product not found' })
  })
})

describe('límites del doble', () => {
  it('solo acepta GET', async () => {
    const response = await get('/api/product', 'POST')

    expect(response.status).toBe(405)
    expect(response.headers.get('Allow')).toBe('GET')
  })

  it('no responde a rutas que no son suyas', async () => {
    const response = await handleFakeApiRequest(new Request(`${ORIGIN}/product/k3m9q`))

    expect(response).toBeUndefined()
  })
})

describe('imágenes', () => {
  it('sirve las imágenes del catálogo como webp', async () => {
    const response = await get('/images/monstera.webp')

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('image/webp')
    expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(0)
  })

  it.each(['/images/no-existe.webp', '/images/%2e%2e%2fproducts.ts'])(
    'responde 404 a %s',
    async (path) => {
      expect((await get(path)).status).toBe(404)
    },
  )
})

describe('datos del mock', () => {
  it('tienen ids únicos, los dos fertilizantes y una imagen en disco por producto', async () => {
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length)
    expect(new Set(products.map((product) => product.fertilizerType))).toEqual(
      new Set(['nitrogen', 'phosphorus']),
    )
    for (const product of products) {
      await expect(access(new URL(`./images/${product.imageFile}`, import.meta.url))).resolves.toBeUndefined()
    }
  })
})
