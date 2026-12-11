import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { products as mockProducts } from '../../../server/products.ts'
import { App } from '../../App'
import { formatPrice } from '../../lib/formatPrice'
import { server } from '../../test/server'
import { expectNoAxeViolations } from '../../test/expectNoAxeViolations'

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )
}

describe('home: listado de productos', () => {
  it('muestra cargando y después todos los productos de la API', async () => {
    renderHome()

    expect(screen.getByRole('status')).toHaveTextContent('Cargando productos')
    const list = await screen.findByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(mockProducts.length)
  })

  it('cada tarjeta tiene imagen, nombre, nombre científico y precio en formato español', async () => {
    renderHome()
    const [first] = mockProducts

    const card = (await screen.findByRole('heading', { name: first.name })).closest('li')!

    // La foto es decorativa en la tarjeta (alt vacío): el nombre ya está al lado.
    expect(card.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringMatching(new RegExp(`/images/${first.imageFile}$`)),
    )
    expect(card.querySelector('img')).toHaveAttribute('alt', '')
    expect(within(card).getByText(first.binomialName)).toHaveAttribute('lang', 'la')
    // Testing Library normaliza el texto de la página (el espacio U+00A0 pasa a
    // espacio normal), pero no la cadena buscada: se normaliza igual aquí.
    expect(within(card).getByText(formatPrice(first.price).replace(/\s/g, ' '))).toBeInTheDocument()
  })

  it('cada tarjeta expone un solo enlace y el lector oye el nombre antes que el precio', async () => {
    renderHome()
    const [first] = mockProducts

    const card = (await screen.findByRole('heading', { name: first.name })).closest('li')!

    expect(within(card).getAllByRole('link')).toHaveLength(1)
    expect(within(card).queryByRole('img')).not.toBeInTheDocument()
    const text = card.textContent!
    expect(text.indexOf(first.name)).toBeLessThan(text.indexOf(formatPrice(first.price)))
  })

  it('el nombre enlaza al detalle por el id', async () => {
    renderHome()
    const [first] = mockProducts

    const link = await screen.findByRole('link', { name: first.name })

    expect(link).toHaveAttribute('href', `/product/${first.id}`)
  })

  it('pulsar un producto navega a su detalle', async () => {
    renderHome()
    const [first] = mockProducts

    await userEvent.click(await screen.findByRole('link', { name: first.name }))

    expect(await screen.findByRole('heading', { name: 'Detalle del producto' })).toBeInTheDocument()
  })

  it('si falla la red, «Recargar» vuelve a pedir y muestra la lista', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error(), { once: true }))
    renderHome()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar el catálogo')

    await userEvent.click(within(alert).getByRole('button', { name: 'Recargar' }))

    expect(await screen.findByRole('list')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('el listado no tiene problemas de accesibilidad detectables', async () => {
    const { container } = renderHome()
    await screen.findByRole('list')

    await expectNoAxeViolations(container)
  })

  it('el error no tiene problemas de accesibilidad detectables', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error()))
    const { container } = renderHome()
    await screen.findByRole('alert')

    await expectNoAxeViolations(container)
  })
})
