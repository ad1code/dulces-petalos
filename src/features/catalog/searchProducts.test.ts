import { describe, expect, it } from 'vitest'
import { products as records } from '../../../server/products.ts'
import type { Product } from '../../api/product'
import { searchBattery } from '../../test/fixtures/searchBattery'
import {
  editDistance,
  phoneticKey,
  scoreMatch,
  searchProducts,
  tolerance,
  toWords,
} from './searchProducts'

const catalog: Product[] = records.map((record) => ({
  id: record.id,
  name: record.name,
  binomialName: record.binomialName,
  price: record.price,
  imgUrl: `/images/${record.imageFile}`,
  wateringsPerWeek: record.wateringsPerWeek,
  fertilizerType: record.fertilizerType,
  heightInCm: record.heightInCm,
}))

const names = (list: Product[]) => list.map((product) => product.name)

describe('searchProducts: batería fijada antes del código', () => {
  it.each(searchBattery)('«$query» ($why)', ({ query, exact, suggestions }) => {
    const result = searchProducts(catalog, query)

    expect(names(result.exact)).toEqual(exact)
    expect(names(result.suggestions)).toEqual(suggestions)
  })
})

describe('searchProducts: reglas', () => {
  it('sin texto devuelve el catálogo entero y ninguna sugerencia', () => {
    expect(searchProducts(catalog, '   ')).toEqual({ exact: catalog, suggestions: [] })
  })

  it('mezcla nombre común y científico en la misma búsqueda', () => {
    expect(names(searchProducts(catalog, 'lengua trifasciata').exact)).toEqual(['Lengua de suegra'])
  })

  it('el orden de las palabras da igual', () => {
    expect(names(searchProducts(catalog, 'mariposa orquidea').exact)).toEqual(['Orquídea mariposa'])
  })

  it('nunca da más de tres sugerencias', () => {
    const many: Product[] = Array.from({ length: 5 }, (_, i) => ({ ...catalog[0], id: `x${i}` }))

    expect(searchProducts(many, 'monstrea').suggestions).toHaveLength(3)
  })

  it('ordena las sugerencias por menos errores', () => {
    const [monstera] = catalog
    const farther = { ...monstera, id: 'lejos', name: 'Monstruo', binomialName: 'Ejemplo raro' }

    expect(names(searchProducts([farther, monstera], 'monstrea').suggestions)).toEqual([
      'Monstera',
      'Monstruo',
    ])
  })
})

describe('piezas del buscador', () => {
  it('scoreMatch cuenta las palabras que encajan y sus errores', () => {
    const orchid = ['orquidea', 'mariposa', 'phalaenopsis', 'amabilis']

    expect(scoreMatch(['orquidea', 'mariposa', 'blanca'], orchid)).toEqual({ matched: 2, errors: 0 })
    expect(scoreMatch(['orkidea'], orchid)).toEqual({ matched: 1, errors: 0 })
    expect(scoreMatch(['orquidia'], orchid)).toEqual({ matched: 1, errors: 1 })
    expect(scoreMatch(['cactus'], orchid)).toEqual({ matched: 0, errors: 0 })
  })

  it('toWords quita tildes, mayúsculas, guiones y espacios', () => {
    expect(toWords('  Bonsái-De   FICUS ')).toEqual(['bonsai', 'de', 'ficus'])
  })

  it.each([
    ['hiedra', 'yedras'],
    ['hibiscus', 'ibiscus'],
    ['vera', 'bera'],
    ['orquidea', 'orkidea'],
    ['lavanda', 'labanda'],
    ['poto', 'potos'],
  ])('«%s» y «%s» suenan igual', (a, b) => {
    expect(phoneticKey(a)).toBe(phoneticKey(b))
  })

  it.each([
    ['monstera', 'monstera', 0],
    ['monstera', 'monstrea', 1],
    ['bonsai', 'bontsai', 1],
    ['lira', 'lila', 1],
    ['', 'abc', 3],
  ])('distancia de «%s» a «%s» es %d', (a, b, expected) => {
    expect(editDistance(a, b)).toBe(expected)
  })

  it.each([
    [4, 0],
    [5, 1],
    [7, 1],
    [8, 2],
  ])('una palabra de %d letras admite %d errores', (length, expected) => {
    expect(tolerance(length)).toBe(expected)
  })
})
