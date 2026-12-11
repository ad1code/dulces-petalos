import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/expectNoAxeViolations'
import { Header } from './Header'

function renderHeader(crumbs: Parameters<typeof Header>[0]['crumbs']) {
  return render(
    <MemoryRouter>
      <Header crumbs={crumbs} />
    </MemoryRouter>,
  )
}

describe('Header', () => {
  it('el logotipo enlaza a la home', () => {
    renderHeader([{ label: 'Catálogo' }])

    const banner = screen.getByRole('banner')
    expect(within(banner).getByRole('link', { name: 'Dulces Pétalos' })).toHaveAttribute('href', '/')
  })

  it('la última miga es la página actual y no enlaza a sí misma', () => {
    renderHeader([{ label: 'Catálogo', to: '/' }, { label: 'Lengua de suegra' }])

    const nav = screen.getByRole('navigation', { name: 'Migas de pan' })
    expect(within(nav).getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/')
    expect(within(nav).queryByRole('link', { name: 'Lengua de suegra' })).not.toBeInTheDocument()
    expect(within(nav).getByText('Lengua de suegra')).toHaveAttribute('aria-current', 'page')
  })

  it('en el listado, «Catálogo» es la página actual', () => {
    renderHeader([{ label: 'Catálogo' }])

    const nav = screen.getByRole('navigation', { name: 'Migas de pan' })
    expect(within(nav).queryByRole('link')).not.toBeInTheDocument()
    expect(within(nav).getByText('Catálogo')).toHaveAttribute('aria-current', 'page')
  })

  it('no tiene problemas de accesibilidad detectables', async () => {
    const { container } = renderHeader([{ label: 'Catálogo', to: '/' }, { label: 'Poto' }])

    await expectNoAxeViolations(container)
  })
})
