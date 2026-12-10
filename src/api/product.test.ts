import { describe, expect, it } from 'vitest'
import { isProduct } from './product'

const valid = {
  id: 'k3m9q',
  name: 'Monstera',
  binomialName: 'Monstera deliciosa',
  price: 21.99,
  imgUrl: 'http://localhost/images/monstera.webp',
  wateringsPerWeek: 0.5,
  fertilizerType: 'nitrogen',
  heightInCm: 60,
}

describe('isProduct', () => {
  it('acepta un producto con la forma del contrato', () => {
    expect(isProduct(valid)).toBe(true)
  })

  it('ignora los campos que sobran', () => {
    expect(isProduct({ ...valid, stock: 3 })).toBe(true)
  })

  it.each([
    ['null', null],
    ['una lista', [valid]],
    ['un texto', 'k3m9q'],
  ])('rechaza %s', (_case, value) => {
    expect(isProduct(value)).toBe(false)
  })

  it.each([
    ['sin id', { ...valid, id: undefined }],
    ['con el id numérico (se trata como texto, decisión 10)', { ...valid, id: 7 }],
    ['con el id vacío', { ...valid, id: '  ' }],
    ['sin nombre', { ...valid, name: undefined }],
    ['sin nombre científico', { ...valid, binomialName: '' }],
    ['con el precio en texto', { ...valid, price: '21.99' }],
    ['con el precio negativo', { ...valid, price: -1 }],
    ['con el precio NaN', { ...valid, price: Number.NaN }],
    ['sin imagen', { ...valid, imgUrl: undefined }],
    ['con riegos infinitos', { ...valid, wateringsPerWeek: Number.POSITIVE_INFINITY }],
    ['con un fertilizante desconocido', { ...valid, fertilizerType: 'potassium' }],
    ['con el fertilizante en español', { ...valid, fertilizerType: 'nitrogenado' }],
    ['sin altura', { ...valid, heightInCm: undefined }],
  ])('rechaza un producto %s', (_case, value) => {
    expect(isProduct(value)).toBe(false)
  })
})
