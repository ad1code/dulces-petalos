import type { Product } from '../../api/product'

// Ficha del detalle (decisión 20): traduce los datos del contrato a español
// claro. Solo traduce (formato, unidades, palabras del enunciado); no añade
// información que no venga de la API.

export type CareSheet = {
  summary: string
  watering: string
  fertilizer: string
  height: string
}

const NUMBERS = [
  'cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
]

function inWords(count: number): string {
  return NUMBERS[count] ?? String(count)
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function timesPerWeek(count: number): string {
  return count === 1 ? 'una vez por semana' : `${inWords(count)} veces por semana`
}

function everyWeeks(weeks: number): string {
  return weeks === 1 ? 'una vez por semana' : `cada ${inWords(weeks)} semanas`
}

/**
 * Riegos por semana en palabras.
 * 0,5 → «Cada dos semanas»; 1,5 → «Tres veces cada dos semanas».
 */
export function wateringText(perWeek: number): string {
  if (perWeek <= 0) return 'Sin riego regular'
  if (Number.isInteger(perWeek)) return capitalize(timesPerWeek(perWeek))
  if (perWeek < 1) {
    const weeks = 1 / perWeek
    const exact = Number.isInteger(weeks)
    return capitalize(`${exact ? '' : 'más o menos '}${everyWeeks(Math.round(weeks))}`)
  }
  if (Number.isInteger(perWeek * 2)) {
    return capitalize(`${inWords(perWeek * 2)} veces cada dos semanas`)
  }
  return capitalize(`más o menos ${timesPerWeek(Math.round(perWeek))}`)
}

/** Las palabras literales del enunciado. */
export const FERTILIZER_TEXT: Record<Product['fertilizerType'], string> = {
  nitrogen: 'Nitrogenado',
  phosphorus: 'Fosforado',
}

const centimeters = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

export function heightText(heightInCm: number): string {
  return `${centimeters.format(heightInCm)} cm`
}

export function careSheet(product: Product): CareSheet {
  const watering = wateringText(product.wateringsPerWeek)
  const fertilizer = FERTILIZER_TEXT[product.fertilizerType]
  const height = heightText(product.heightInCm)
  const waters =
    product.wateringsPerWeek <= 0
      ? 'no necesita riego regular'
      : `se riega ${watering.toLowerCase()}`

  return {
    // Solo los tres datos con palabras de enlace; «fertilizante» es la palabra del
    // enunciado y no se afirma nada que el contrato no diga (decisión 20).
    summary: `Planta de ${height} que ${waters}, con fertilizante ${fertilizer.toLowerCase()}.`,
    watering,
    fertilizer,
    height,
  }
}
