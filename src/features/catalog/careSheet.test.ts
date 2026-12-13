import { describe, expect, it } from 'vitest'
import type { Product } from '../../api/product'
import { careSheet, heightText, wateringText } from './careSheet'

const snakePlant: Product = {
  id: 'w5q6n',
  name: 'Lengua de suegra',
  binomialName: 'Dracaena trifasciata',
  price: 12.99,
  imgUrl: '/images/lengua-de-suegra.webp',
  wateringsPerWeek: 0.5,
  fertilizerType: 'nitrogen',
  heightInCm: 40,
}

// Los espacios que no se parten (entre número y unidad) se comparan como espacios.
const plain = (text: string) => text.replace(/ /g, ' ')

describe('wateringText: riegos por semana en palabras', () => {
  it.each([
    [0, 'Sin riego regular'],
    [0.5, 'Cada dos semanas'],
    [1, 'Una vez por semana'],
    [1.5, 'Tres veces cada dos semanas'],
    [2, 'Dos veces por semana'],
    [3, 'Tres veces por semana'],
    [0.25, 'Cada cuatro semanas'],
    [2.5, 'Cinco veces cada dos semanas'],
    [0.7, 'Más o menos una vez por semana'],
    [0.3, 'Más o menos cada tres semanas'],
    [1.3, 'Más o menos una vez por semana'],
    [14, '14 veces por semana'],
  ])('%s → «%s»', (perWeek, expected) => {
    expect(wateringText(perWeek)).toBe(expected)
  })
})

describe('careSheet: la ficha solo traduce los datos del contrato', () => {
  it('traduce riego, fertilizante y altura', () => {
    const sheet = careSheet(snakePlant)

    expect(sheet.watering).toBe('Cada dos semanas')
    expect(sheet.fertilizer).toBe('Nitrogenado')
    expect(plain(sheet.height)).toBe('40 cm')
  })

  it('el fertilizante usa las palabras del enunciado', () => {
    expect(careSheet({ ...snakePlant, fertilizerType: 'phosphorus' }).fertilizer).toBe('Fosforado')
  })

  it('la descripción corta es una frase hecha solo con los tres datos', () => {
    expect(plain(careSheet(snakePlant).summary)).toBe(
      'Planta de 40 cm que se riega cada dos semanas, con fertilizante nitrogenado.',
    )
    expect(plain(careSheet({ ...snakePlant, wateringsPerWeek: 1.5, heightInCm: 30 }).summary)).toBe(
      'Planta de 30 cm que se riega tres veces cada dos semanas, con fertilizante nitrogenado.',
    )
  })

  it('sin riego regular la frase sigue siendo correcta', () => {
    expect(plain(careSheet({ ...snakePlant, wateringsPerWeek: 0 }).summary)).toBe(
      'Planta de 40 cm que no necesita riego regular, con fertilizante nitrogenado.',
    )
  })

  it('la altura usa el formato español y no parte la unidad', () => {
    expect(heightText(40)).toBe('40 cm')
    expect(plain(heightText(32.5))).toBe('32,5 cm')
  })
})
