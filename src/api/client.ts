// Única puerta de la app hacia la API. Devuelve datos ya comprobados o lanza un
// error con nombre; una cancelación (AbortSignal) se propaga tal cual para que
// quien canceló pueda ignorarla.

import { ContractError, NetworkError, NotFoundError } from './errors'
import { isProduct, type Product } from './product'

// Relativa: la app y la API comparten origen (decisión 13).
const BASE_URL = '/api'

/** Una petición que no responde en este tiempo se da por fallida: sale «Recargar». */
export const REQUEST_TIMEOUT_MS = 10_000

async function requestJson(path: string, signal?: AbortSignal): Promise<unknown> {
  // Controlador propio: lo cancela quien llama (al salir de la pantalla) o el
  // temporizador. Solo la cancelación de quien llama se propaga como tal.
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)
  const forwardAbort = () => controller.abort()
  if (signal?.aborted) controller.abort()
  else signal?.addEventListener('abort', forwardAbort, { once: true })

  const failure = (error: unknown, otherwise: Error): unknown => {
    if (timedOut) return new NetworkError('El catálogo no respondió a tiempo', { cause: error })
    if (signal?.aborted) return error
    return otherwise
  }

  try {
    let response: Response
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      })
    } catch (error) {
      const offline = new NetworkError('No se pudo conectar con el catálogo', { cause: error })
      throw failure(error, offline)
    }

    if (response.status === 404) throw new NotFoundError(`No existe ${path}`)
    if (!response.ok) {
      throw new NetworkError(`El catálogo respondió con el estado ${response.status}`)
    }

    try {
      return await response.json()
    } catch (error) {
      throw failure(error, new ContractError('La respuesta no es JSON válido', { cause: error }))
    }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', forwardAbort)
  }
}

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const data = await requestJson('/product', signal)
  if (!Array.isArray(data)) throw new ContractError('Se esperaba una lista de productos')

  const invalidIndex = data.findIndex((item) => !isProduct(item))
  if (invalidIndex !== -1) {
    throw new ContractError(`El producto en la posición ${invalidIndex} no cumple el contrato`)
  }
  return data as Product[]
}

export async function getProduct(id: string, signal?: AbortSignal): Promise<Product> {
  const data = await requestJson(`/product/${encodeURIComponent(id)}`, signal)
  if (!isProduct(data)) throw new ContractError('El producto no cumple el contrato')
  return data
}
