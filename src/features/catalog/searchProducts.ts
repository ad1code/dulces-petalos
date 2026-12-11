import type { Product } from '../../api/product'

// Buscador del catálogo (decisión 21). Función pura: recibe los productos y lo
// escrito, y devuelve dos listas que nunca se mezclan.
//
// - exact: cada palabra escrita es el comienzo de una palabra del nombre común
//   o del científico (mezclados). Sin errores. Orden de la API.
// - suggestions: solo si no hay exactas. Más de la mitad de las palabras
//   escritas encajan, con tolerancia a faltas por fonética del español y por
//   letras de más, de menos o cambiadas. Las más parecidas primero; máximo 3.

export type SearchResult = {
  exact: Product[]
  suggestions: Product[]
}

const MAX_SUGGESTIONS = 3

/** Minúsculas, sin tildes y partido en palabras (guiones y signos separan). */
export function toWords(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/**
 * Clave fonética del español: dos palabras que suenan igual dan la misma clave.
 * h muda; y, ll e i; b y v; qu, k y c dura; z y c suave; g suave y j; letras
 * dobles; y el plural en palabras de más de 4 letras.
 */
export function phoneticKey(word: string): string {
  let key = word
    .replace(/(?<!c)h/g, '')
    .replace(/ll/g, 'y')
    .replace(/y/g, 'i')
    .replace(/v/g, 'b')
    .replace(/w/g, 'u')
    .replace(/qu/g, 'k')
    .replace(/c(?=[ei])/g, 's')
    .replace(/z/g, 's')
    .replace(/c/g, 'k')
    .replace(/g(?=[ei])/g, 'j')
    .replace(/(.)\1/g, '$1')
  if (key.length > 4) key = key.replace(/(es|s)$/, '')
  return key
}

/** Letras que hay que poner, quitar, cambiar o intercambiar para pasar de a a b. */
export function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1)
      }
    }
  }
  return rows[a.length][b.length]
}

/** Errores admitidos según las letras de la palabra escrita. */
export function tolerance(length: number): number {
  if (length <= 4) return 0
  if (length <= 7) return 1
  return 2
}

function productWords(product: Product): string[] {
  return [...toWords(product.name), ...toWords(product.binomialName)]
}

function isPrefixOfAny(typed: string, words: string[]): boolean {
  return words.some((word) => word.startsWith(typed))
}

/**
 * Cuántas palabras escritas encajan con las de una planta y con cuántos errores.
 * Una palabra encaja si es el comienzo de una palabra de la planta o si su clave
 * fonética está a una distancia dentro de su tolerancia.
 */
export function scoreMatch(typed: string[], words: string[]): { matched: number; errors: number } {
  const keys = words.map(phoneticKey)
  let matched = 0
  let errors = 0
  for (const word of typed) {
    if (isPrefixOfAny(word, words)) {
      matched++
      continue
    }
    const key = phoneticKey(word)
    const closest = Math.min(...keys.map((candidate) => editDistance(key, candidate)))
    if (closest <= tolerance(word.length)) {
      matched++
      errors += closest
    }
  }
  return { matched, errors }
}

export function searchProducts(products: Product[], query: string): SearchResult {
  const typed = toWords(query)
  if (typed.length === 0) return { exact: products, suggestions: [] }

  const indexed = products.map((product) => ({ product, words: productWords(product) }))

  const exact = indexed
    .filter(({ words }) => typed.every((word) => isPrefixOfAny(word, words)))
    .map(({ product }) => product)
  if (exact.length > 0) return { exact, suggestions: [] }

  const suggestions = indexed
    .map(({ product, words }) => ({ product, ...scoreMatch(typed, words) }))
    // Más de la mitad de las palabras (con una sola palabra, esa tiene que encajar).
    .filter(({ matched }) => matched * 2 > typed.length)
    .sort((a, b) => b.matched - a.matched || a.errors - b.errors)
    .slice(0, MAX_SUGGESTIONS)
    .map(({ product }) => product)

  return { exact: [], suggestions }
}
