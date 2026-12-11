// Un producto por id con sus estados. Siempre pide `/api/product/:id`
// (decisión 14): entrar por URL o recargar funciona igual que llegar desde la
// lista. El 404 es un estado propio, no un error: de él sale «no encontrado».

import { useCallback, useEffect, useState } from 'react'
import { getProduct } from '../../api/client'
import { NotFoundError } from '../../api/errors'
import type { Product } from '../../api/product'

export type ProductState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; error: Error }
  | { status: 'success'; product: Product }

type Settled = { id: string; attempt: number; state: ProductState }

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

export function useProduct(id: string): ProductState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled>()

  useEffect(() => {
    const controller = new AbortController()
    const settle = (state: ProductState) => setSettled({ id, attempt, state })

    getProduct(id, controller.signal).then(
      (product) => settle({ status: 'success', product }),
      (error: unknown) => {
        // Una cancelación no es un error: la pantalla ya no está o cambió de id.
        if (controller.signal.aborted) return
        settle(
          error instanceof NotFoundError
            ? { status: 'not-found' }
            : { status: 'error', error: toError(error) },
        )
      },
    )
    return () => controller.abort()
  }, [id, attempt])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  // Lo resuelto para otro id u otro intento ya no vale: mientras llega, cargando.
  const isCurrent = settled?.id === id && settled.attempt === attempt
  return { ...(isCurrent ? settled.state : { status: 'loading' }), retry }
}
