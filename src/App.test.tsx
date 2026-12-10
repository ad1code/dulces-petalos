import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'
import { expectNoAxeViolations } from './test/expectNoAxeViolations'

describe('App', () => {
  it('muestra el nombre de la tienda', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Dulces Pétalos' })).toBeInTheDocument()
  })

  it('no tiene problemas de accesibilidad detectables', async () => {
    const { container } = render(<App />)

    await expectNoAxeViolations(container)
  })
})
