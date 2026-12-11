import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { products } from '../../../server/products.ts'
import { NetworkError } from '../../api/errors'
import { server } from '../../test/server'
import { useProduct } from './useProduct'

const [first, second] = products

describe('useProduct', () => {
  it('pasa por cargando y llega al producto pedido por id', async () => {
    const { result } = renderHook(() => useProduct(first.id))

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current).toMatchObject({ product: { id: first.id, name: first.name } })
  })

  it('un id que no existe deja el estado «no encontrado», no un error', async () => {
    const { result } = renderHook(() => useProduct('no-existe'))

    await waitFor(() => expect(result.current.status).toBe('not-found'))
  })

  it('un fallo de red deja el estado de error y retry se recupera', async () => {
    server.use(http.get('*/api/product/:id', () => HttpResponse.error(), { once: true }))
    const { result } = renderHook(() => useProduct(first.id))

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current).toMatchObject({ error: expect.any(NetworkError) })

    act(() => result.current.retry())
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
  })

  it('al cambiar de id vuelve a cargando y no enseña el producto anterior', async () => {
    const { result, rerender } = renderHook(({ id }) => useProduct(id), {
      initialProps: { id: first.id },
    })
    await waitFor(() => expect(result.current.status).toBe('success'))

    rerender({ id: second.id })

    expect(result.current.status).toBe('loading')
    await waitFor(() =>
      expect(result.current).toMatchObject({ status: 'success', product: { id: second.id } }),
    )
  })

  it('al desmontar cancela la petición', async () => {
    let signal: AbortSignal | undefined
    server.use(
      http.get('*/api/product/:id', ({ request }) => {
        signal = request.signal
        return new Promise(() => {})
      }),
    )
    const { unmount } = renderHook(() => useProduct(first.id))
    await waitFor(() => expect(signal).toBeDefined())

    unmount()

    expect(signal!.aborted).toBe(true)
  })
})
