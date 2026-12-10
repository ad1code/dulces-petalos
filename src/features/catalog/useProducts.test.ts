import { act, renderHook, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { handleFakeApiRequest } from '../../../server/fakeApi.ts'
import { NetworkError } from '../../api/errors'
import { server } from '../../test/server'
import { useProducts } from './useProducts'

/** Cuenta las peticiones a la lista sin cambiar lo que responde el doble. */
function countListRequests() {
  const counter = { calls: 0 }
  server.use(
    http.get('*/api/product', ({ request }) => {
      counter.calls += 1
      return handleFakeApiRequest(request)
    }),
  )
  return counter
}

describe('useProducts', () => {
  it('pasa por cargando y llega a los productos', async () => {
    const { result } = renderHook(() => useProducts())

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current).toMatchObject({ products: expect.any(Array) })
  })

  it('un fallo de red deja el estado de error', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error()))

    const { result } = renderHook(() => useProducts())

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current).toMatchObject({ error: expect.any(NetworkError) })
  })

  it('retry vuelve a pedir y se recupera del error', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error(), { once: true }))
    const { result } = renderHook(() => useProducts())
    await waitFor(() => expect(result.current.status).toBe('error'))

    act(() => result.current.retry())

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
  })

  it('volver a montar usa la caché de sesión y no repite la petición', async () => {
    const counter = countListRequests()
    const first = renderHook(() => useProducts())
    await waitFor(() => expect(first.result.current.status).toBe('success'))
    first.unmount()

    const second = renderHook(() => useProducts())

    expect(second.result.current.status).toBe('success')
    expect(counter.calls).toBe(1)
  })

  it('retry vacía la caché y vuelve a pedir aunque hubiera datos', async () => {
    const counter = countListRequests()
    const { result } = renderHook(() => useProducts())
    await waitFor(() => expect(result.current.status).toBe('success'))

    act(() => result.current.retry())

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(counter.calls).toBe(2)
  })

  it('desmontar a mitad cancela sin guardar nada ni dejar error', async () => {
    let requestArrived!: () => void
    const arrived = new Promise<void>((resolve) => (requestArrived = resolve))
    let requestAborted = false
    server.use(
      http.get(
        '*/api/product',
        async ({ request }) => {
          request.signal.addEventListener('abort', () => (requestAborted = true))
          requestArrived()
          await delay('infinite')
          return HttpResponse.json([])
        },
        { once: true },
      ),
    )
    const first = renderHook(() => useProducts())
    await arrived
    expect(first.result.current.status).toBe('loading')

    first.unmount()

    await waitFor(() => expect(requestAborted).toBe(true))
    // Nada quedó en caché: el siguiente montaje vuelve a pedir y llega a datos.
    const second = renderHook(() => useProducts())
    expect(second.result.current.status).toBe('loading')
    await waitFor(() => expect(second.result.current.status).toBe('success'))
  })
})
