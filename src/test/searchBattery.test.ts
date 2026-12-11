import { describe, expect, it } from 'vitest'
import { products } from '../../server/products.ts'
import { searchBattery } from './fixtures/searchBattery'

// La batería se fija antes que el buscador. Este test solo garantiza que es
// válida: que cada planta esperada existe en el mock y que no hay casos repetidos.
describe('batería de búsquedas', () => {
  const names = new Set(products.map((product) => product.name))

  it.each(searchBattery)('«$query» solo espera plantas del catálogo', ({ exact, suggestions }) => {
    for (const name of [...exact, ...suggestions]) expect(names).toContain(name)
  })

  it('no repite búsquedas', () => {
    const queries = searchBattery.map(({ query }) => query)
    expect(new Set(queries).size).toBe(queries.length)
  })

  it('una búsqueda con exactas no lleva pills de corrección', () => {
    for (const { exact, suggestions } of searchBattery) {
      if (exact.length > 0) expect(suggestions).toEqual([])
    }
  })
})
