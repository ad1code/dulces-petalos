import axe from 'axe-core'
import { expect } from 'vitest'

// jsdom no maqueta, así que el contraste no se puede medir aquí:
// se comprueba en un navegador real.
const options: axe.RunOptions = {
  rules: { 'color-contrast': { enabled: false } },
}

export async function expectNoAxeViolations(container: Element): Promise<void> {
  const { violations } = await axe.run(container, options)
  expect(violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
}
