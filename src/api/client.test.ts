import { delay, http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { server } from '../test/server'
import { getProduct, getProducts, REQUEST_TIMEOUT_MS } from './client'
import { ContractError, NetworkError, NotFoundError } from './errors'

describe('getProducts', () => {
  it('devuelve los productos de la API, ya comprobados', async () => {
    const products = await getProducts()

    expect(products).toHaveLength(12)
    expect(products[0]).toMatchObject({
      id: 'k3m9q',
      name: 'Monstera',
      imgUrl: expect.stringMatching(/^http:\/\/.+\/images\/monstera\.webp$/),
    })
  })

  it('lanza NetworkError si no hay conexión', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error()))

    await expect(getProducts()).rejects.toBeInstanceOf(NetworkError)
  })

  it('lanza NetworkError si el servidor falla', async () => {
    server.use(http.get('*/api/product', () => new HttpResponse(null, { status: 500 })))

    await expect(getProducts()).rejects.toBeInstanceOf(NetworkError)
  })

  it('lanza ContractError si la respuesta no es JSON', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.text('<html>')))

    await expect(getProducts()).rejects.toBeInstanceOf(ContractError)
  })

  it('lanza ContractError si la respuesta no es una lista', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.json({ products: [] })))

    await expect(getProducts()).rejects.toBeInstanceOf(ContractError)
  })

  it('lanza ContractError si algún producto no cumple el contrato', async () => {
    const [first] = await getProducts()
    server.use(
      http.get('*/api/product', () => HttpResponse.json([first, { ...first, fertilizerType: 'potassium' }])),
    )

    await expect(getProducts()).rejects.toThrow('posición 1')
  })

  it('una cancelación se propaga como tal, no como error de red', async () => {
    server.use(
      http.get('*/api/product', async () => {
        await delay('infinite')
        return HttpResponse.json([])
      }),
    )
    const controller = new AbortController()

    const request = getProducts(controller.signal)
    controller.abort()

    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('getProduct', () => {
  it('devuelve el producto pedido', async () => {
    await expect(getProduct('w5q6n')).resolves.toMatchObject({
      id: 'w5q6n',
      name: 'Lengua de suegra',
      wateringsPerWeek: 0.5,
    })
  })

  it('lanza NotFoundError si el id no existe', async () => {
    await expect(getProduct('zzzzz')).rejects.toBeInstanceOf(NotFoundError)
  })

  it('codifica el id para que no rompa la ruta', async () => {
    let requestedPath = ''
    server.use(
      http.get('*/api/product/*', ({ request }) => {
        requestedPath = new URL(request.url).pathname
        return new HttpResponse(null, { status: 404 })
      }),
    )

    await expect(getProduct('a/b c?')).rejects.toBeInstanceOf(NotFoundError)
    expect(requestedPath).toBe('/api/product/a%2Fb%20c%3F')
  })

  it('lanza ContractError si el producto no cumple el contrato', async () => {
    server.use(http.get('*/api/product/*', () => HttpResponse.json({ id: 'k3m9q' })))

    await expect(getProduct('k3m9q')).rejects.toBeInstanceOf(ContractError)
  })
})

describe('petición que no responde', () => {
  afterEach(() => vi.useRealTimers())

  function hang(path: string) {
    server.use(
      http.get(path, async () => {
        await delay('infinite')
        return HttpResponse.json([])
      }),
    )
  }

  it('a los 10 segundos la lista se da por fallida como error de red', async () => {
    hang('*/api/product')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    const request = getProducts()
    const settled = expect(request).rejects.toThrow(
      new NetworkError('El catálogo no respondió a tiempo'),
    )
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS)

    await settled
  })

  it('antes de los 10 segundos sigue esperando', async () => {
    hang('*/api/product/:id')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    let finished = false

    getProduct('k3m9q').catch(() => {}).finally(() => (finished = true))
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1)

    expect(finished).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(finished).toBe(true)
  })

  it('cancelar desde fuera sigue siendo una cancelación, no un error de red', async () => {
    hang('*/api/product')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const controller = new AbortController()

    const request = getProducts(controller.signal)
    controller.abort()

    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
  })
})
