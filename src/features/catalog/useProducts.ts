// Lista de productos con sus estados (cargando, error, datos), cancelación al
// salir de la pantalla y caché en memoria durante la sesión: volver del detalle
// no repite la petición. La migración a TanStack Query, cuando la app escriba
// datos, solo toca este archivo (decisión 14).

import { useCallback, useEffect, useState } from 'react'
import { getProducts } from '../../api/client'
import type { Product } from '../../api/product'

export type ProductsState =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; products: Product[] }

let cachedProducts: Product[] | undefined

/** Vacía la caché de sesión. La usan `retry` y el setup de los tests. */
export function clearProductsCache(): void {
  cachedProducts = undefined
}

function initialState(): ProductsState {
  return cachedProducts === undefined
    ? { status: 'loading' }
    : { status: 'success', products: cachedProducts }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

export function useProducts(): ProductsState & { retry: () => void } {
  const [state, setState] = useState<ProductsState>(initialState)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (cachedProducts !== undefined) return

    const controller = new AbortController()
    getProducts(controller.signal).then(
      (products) => {
        cachedProducts = products
        setState({ status: 'success', products })
      },
      (error: unknown) => {
        // Una cancelación no es un error: la pantalla ya no está.
        if (controller.signal.aborted) return
        setState({ status: 'error', error: toError(error) })
      },
    )
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    clearProductsCache()
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, retry }
}
