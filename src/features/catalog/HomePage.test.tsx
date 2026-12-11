import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
    // Esqueletos con la forma final, ocultos al lector (ya lo dice la región de estado).
    const skeleton = screen.getByTestId('grid-skeleton')
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    expect(skeleton.querySelectorAll('li')).toHaveLength(8)
    const list = await screen.findByRole('list', { name: 'Plantas' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(mockProducts.length)
    expect(screen.queryByTestId('grid-skeleton')).not.toBeInTheDocument()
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

  it('si una foto no carga, la tarjeta lo dice y sigue teniendo nombre, precio y enlace', async () => {
    renderHome()
    const [first] = mockProducts
    const card = (await screen.findByRole('heading', { name: first.name })).closest('li')!

    fireEvent.error(card.querySelector('img')!)

    expect(within(card).getByText('Imagen no disponible')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: first.name })).toBeInTheDocument()
    expect(within(card).getByText(formatPrice(first.price).replace(/\s/g, ' '))).toBeInTheDocument()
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

    expect(await screen.findByRole('heading', { level: 1, name: first.name })).toBeInTheDocument()
  })

  it('si falla la red, «Recargar» vuelve a pedir y muestra la lista', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error(), { once: true }))
    renderHome()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar el catálogo')

    await userEvent.click(within(alert).getByRole('button', { name: 'Recargar' }))

    expect(await screen.findByRole('list', { name: 'Plantas' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('si la API devuelve datos con otra forma, muestra el error con «Recargar»', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.json([{ id: 1, nombre: 'Rosa' }])))
    renderHome()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar el catálogo')
    expect(within(alert).getByRole('button', { name: 'Recargar' })).toBeInTheDocument()
  })

  it('el listado no tiene problemas de accesibilidad detectables', async () => {
    const { container } = renderHome()
    await screen.findByRole('list', { name: 'Plantas' })

    await expectNoAxeViolations(container)
  })

  it('el error no tiene problemas de accesibilidad detectables', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error()))
    const { container } = renderHome()
    await screen.findByRole('alert')

    await expectNoAxeViolations(container)
  })
})

describe('home: buscador', () => {
  async function renderLoaded() {
    const view = renderHome()
    await screen.findByRole('list', { name: 'Plantas' })
    const input = within(screen.getByRole('search')).getByRole('searchbox', {
      name: 'Buscar por nombre o nombre científico',
    })
    return { ...view, input }
  }

  it('filtra la lista al escribir, sin pulsar Intro', async () => {
    const { input } = await renderLoaded()

    await userEvent.type(input, 'ficus')

    const items = within(screen.getByRole('list', { name: 'Plantas' })).getAllByRole('listitem')
    expect(items.map((item) => within(item).getByRole('heading').textContent)).toEqual([
      'Bonsái de ficus',
      'Ficus lira',
      'Ficus elástica',
    ])
  })

  it('sin coincidencias exactas lo dice y no enseña aproximadas como resultados', async () => {
    const { input } = await renderLoaded()

    await userEvent.type(input, 'yedras')

    expect(screen.queryByRole('list', { name: 'Plantas' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No encontramos «yedras»' })).toBeInTheDocument()
  })

  it('«Borrar» vacía la búsqueda, vuelve a enseñar todo y deja el foco en el campo', async () => {
    const { input } = await renderLoaded()
    await userEvent.type(input, 'yedras')

    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }))

    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Borrar' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Plantas' })).getAllByRole('listitem')).toHaveLength(
      mockProducts.length,
    )
  })

  it('el lector de pantalla oye el número de resultados cuando se deja de escribir', async () => {
    const { input } = await renderLoaded()
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(`${mockProducts.length} plantas`)

    await userEvent.type(input, 'ficus')
    expect(status).toHaveTextContent(`${mockProducts.length} plantas`)

    await waitFor(() => expect(status).toHaveTextContent('3 plantas para «ficus»'))
  })

  it('el lector de pantalla oye cuando no hay resultados', async () => {
    const { input } = await renderLoaded()

    await userEvent.type(input, 'cactus')

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Sin resultados para «cactus»'),
    )
  })

  it('el listado filtrado y la búsqueda vacía no tienen problemas de accesibilidad detectables', async () => {
    const { container, input } = await renderLoaded()

    await userEvent.type(input, 'ficus')
    await expectNoAxeViolations(container)

    await userEvent.clear(input)
    await userEvent.type(input, 'cactus')
    await expectNoAxeViolations(container)
  })

  it('si no hay exactas, ofrece pills de corrección al dejar de escribir', async () => {
    const { input } = await renderLoaded()

    await userEvent.type(input, 'yedras')
    expect(screen.queryByRole('button', { name: 'Hiedra' })).not.toBeInTheDocument()

    const pills = await screen.findByRole('list', { name: '¿Querías decir…?' })
    const labels = within(pills).getAllByRole('button').map((pill) => pill.textContent)
    expect(labels).toEqual(['Hiedra'])
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'Sin resultados para «yedras». ¿Querías decir: Hiedra?',
      ),
    )
  })

  it('pulsar una pill corrige la búsqueda, enseña la planta y devuelve el foco al campo', async () => {
    const { input } = await renderLoaded()
    await userEvent.type(input, 'bontsai')

    await userEvent.click(await screen.findByRole('button', { name: 'Bonsái de ficus' }))

    expect(input).toHaveValue('Bonsái de ficus')
    expect(input).toHaveFocus()
    expect(screen.queryByRole('list', { name: '¿Querías decir…?' })).not.toBeInTheDocument()
    const list = screen.getByRole('list', { name: 'Plantas' })
    expect(within(list).getByRole('heading', { name: 'Bonsái de ficus' })).toBeInTheDocument()
  })

  it('con coincidencias exactas no hay pills', async () => {
    const { input } = await renderLoaded()

    await userEvent.type(input, 'ficus')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('3 plantas'))

    expect(screen.queryByRole('list', { name: '¿Querías decir…?' })).not.toBeInTheDocument()
  })

  it('las pills no tienen problemas de accesibilidad detectables', async () => {
    const { container, input } = await renderLoaded()
    await userEvent.type(input, 'yedras')
    await screen.findByRole('list', { name: '¿Querías decir…?' })

    await expectNoAxeViolations(container)
  })
})
