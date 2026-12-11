// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// jsdom no calcula colores, así que axe no puede medir el contraste en los tests.
// Este test lo mide sobre los tokens: si alguien cambia un color y un par baja
// del mínimo de WCAG 2.2 AA, falla.
const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))
  if (!match) throw new Error(`Falta el token de color --${name}`)
  return match[1]
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

const TEXT = 4.5 // 1.4.3: texto normal
const UI = 3 // 1.4.11: bordes de controles y aro de foco

const pairs: [foreground: string, background: string, minimum: number][] = [
  ['color-ink', 'color-background', TEXT],
  ['color-ink', 'color-surface', TEXT],
  ['color-ink', 'color-price-tag', TEXT],
  ['color-ink', 'color-pill', TEXT],
  ['color-muted', 'color-background', TEXT],
  ['color-muted', 'color-surface', TEXT],
  ['color-danger', 'color-background', TEXT],
  ['color-danger', 'color-surface', TEXT],
  ['color-on-accent', 'color-accent', TEXT],
  ['color-accent', 'color-background', UI],
  ['color-accent', 'color-surface', UI],
]

describe('tokens: contraste WCAG 2.2 AA', () => {
  it.each(pairs)('%s sobre %s llega a %d:1', (foreground, background, minimum) => {
    expect(contrast(token(foreground), token(background))).toBeGreaterThanOrEqual(minimum)
  })

  it('la fórmula da 21:1 entre negro y blanco', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })
})
