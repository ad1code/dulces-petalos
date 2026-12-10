import { describe, expect, it } from 'vitest'
import { formatPrice } from './formatPrice'

// Intl separa la cifra del símbolo con un espacio que no parte línea (U+00A0):
// el precio nunca se corta entre dos líneas.
const NBSP = ' '

describe('formatPrice', () => {
  it.each([
    [21.99, `21,99${NBSP}€`],
    [59, `59,00${NBSP}€`],
    [0.5, `0,50${NBSP}€`],
    [12345.67, `12.345,67${NBSP}€`],
  ])('%s → %s', (price, expected) => {
    expect(formatPrice(price)).toBe(expected)
  })
})
