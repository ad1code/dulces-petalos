// Única puerta de la app hacia la API. Devuelve datos ya comprobados o lanza un
// error con nombre; una cancelación (AbortSignal) se propaga tal cual para que
// quien canceló pueda ignorarla.

import { ContractError, NetworkError, NotFoundError } from './errors'
import { isProduct, type Product } from './product'

// Relativa: la app y la API comparten origen (decisión 13).
const BASE_URL = '/api'

async function requestJson(path: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { signal, headers: { Accept: 'application/json' } })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new NetworkError('No se pudo conectar con el catálogo', { cause: error })
  }

  if (response.status === 404) throw new NotFoundError(`No existe ${path}`)
  if (!response.ok) throw new NetworkError(`El catálogo respondió con el estado ${response.status}`)

  try {
    return await response.json()
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ContractError('La respuesta no es JSON válido', { cause: error })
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
