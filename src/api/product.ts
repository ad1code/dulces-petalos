// Contrato del enunciado para un producto, como tipo y como comprobación.

export type FertilizerType = 'nitrogen' | 'phosphorus'

export interface Product {
  /** Identificador opaco: se trata como texto y nunca se convierte a número. */
  id: string
  name: string
  binomialName: string
  /** Euros, IVA incluido (decisión 10). */
  price: number
  imgUrl: string
  wateringsPerWeek: number
  fertilizerType: FertilizerType
  heightInCm: number
}

const FERTILIZER_TYPES: readonly unknown[] = ['nitrogen', 'phosphorus'] satisfies FertilizerType[]

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

/**
 * Comprueba que un valor recibido de la API tiene la forma del contrato.
 * Los campos que sobren se ignoran: la app solo depende de los que define.
 */
export function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>

  return (
    isNonEmptyString(candidate.id) &&
    isNonEmptyString(candidate.name) &&
    isNonEmptyString(candidate.binomialName) &&
    isNonNegativeNumber(candidate.price) &&
    isNonEmptyString(candidate.imgUrl) &&
    isNonNegativeNumber(candidate.wateringsPerWeek) &&
    FERTILIZER_TYPES.includes(candidate.fertilizerType) &&
    isNonNegativeNumber(candidate.heightInCm)
  )
}
