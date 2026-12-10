import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { expectNoAxeViolations } from './test/expectNoAxeViolations'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('rutas de la SPA', () => {
  it('la raíz muestra el catálogo', () => {
    renderAt('/')

    expect(screen.getByRole('heading', { name: 'Catálogo' })).toBeInTheDocument()
  })

  it('/product/:id muestra el detalle', () => {
    renderAt('/product/abc')

    expect(screen.getByRole('heading', { name: 'Detalle del producto' })).toBeInTheDocument()
  })

  it('una ruta desconocida muestra «página no encontrada» con enlace al catálogo', () => {
    renderAt('/otra')

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/')
  })

  it.each(['/', '/product/abc', '/otra'])('%s no tiene problemas de accesibilidad detectables', async (path) => {
    const { container } = renderAt(path)

    await expectNoAxeViolations(container)
  })
})
