import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { products } from '../../../server/products.ts'
import { App } from '../../App'
import { formatPrice } from '../../lib/formatPrice'
import { expectNoAxeViolations } from '../../test/expectNoAxeViolations'
import { server } from '../../test/server'

const snakePlant = products.find((product) => product.name === 'Lengua de suegra')!

function renderAt(...entries: string[]) {
  return render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <App />
    </MemoryRouter>,
  )
}

// Testing Library normaliza el texto de la página (U+00A0 → espacio), no el buscado.
const plain = (text: string) => text.replace(/\s/g, ' ')

describe('detalle: ficha de producto', () => {
  it('entrando por URL muestra foto, nombres, precio con IVA y la descripción', async () => {
    renderAt(`/product/${snakePlant.id}`)

    expect(await screen.findByRole('heading', { level: 1, name: 'Lengua de suegra' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Lengua de suegra' })).toHaveAttribute(
      'src',
      expect.stringMatching(/\/images\/lengua-de-suegra\.webp$/),
    )
    expect(screen.getByText('Dracaena trifasciata')).toHaveAttribute('lang', 'la')
    expect(screen.getByText(plain(formatPrice(snakePlant.price)))).toBeInTheDocument()
    expect(screen.getByText('IVA incluido')).toBeInTheDocument()
    expect(
      screen.getByText('Planta de 40 cm que se riega cada dos semanas y pide abono nitrogenado.'),
    ).toBeInTheDocument()
  })

  it('si la foto no carga, el resto de la ficha sigue ahí', async () => {
    renderAt(`/product/${snakePlant.id}`)

    fireEvent.error(await screen.findByRole('img', { name: 'Lengua de suegra' }))

    expect(screen.getByRole('img', { name: 'Lengua de suegra (imagen no disponible)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Lengua de suegra' })).toBeInTheDocument()
    expect(screen.getByText('IVA incluido')).toBeInTheDocument()
  })

  it('las pills dicen qué dato es cada una al lector de pantalla', async () => {
    renderAt(`/product/${snakePlant.id}`)

    await screen.findByRole('heading', { level: 2, name: 'Cuidados' })
    const pills = within(screen.getByRole('main')).getAllByRole('listitem')
    expect(pills.map((pill) => plain(pill.textContent!))).toEqual([
      'Riego: Cada dos semanas',
      'Fertilizante: Nitrogenado',
      'Altura: 40 cm',
    ])
  })

  it('las migas acaban en el nombre de la planta', async () => {
    renderAt(`/product/${snakePlant.id}`)

    const nav = screen.getByRole('navigation', { name: 'Migas de pan' })
    expect(await within(nav).findByText('Lengua de suegra')).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/')
  })

  it('un id que no existe dice que la planta no está en el catálogo', async () => {
    renderAt('/product/no-existe')

    expect(
      await screen.findByRole('heading', { name: 'Esta planta no está en el catálogo' }),
    ).toBeInTheDocument()
  })

  it('si falla la red, «Recargar» vuelve a pedir la planta', async () => {
    server.use(http.get('*/api/product/:id', () => HttpResponse.error(), { once: true }))
    renderAt(`/product/${snakePlant.id}`)

    const alert = await screen.findByRole('alert')
    await userEvent.click(within(alert).getByRole('button', { name: 'Recargar' }))

    expect(await screen.findByRole('heading', { name: 'Lengua de suegra' })).toBeInTheDocument()
  })
})

describe('detalle: respuesta que no cumple el contrato', () => {
  it('muestra el error con «Recargar»', async () => {
    server.use(http.get('*/api/product/:id', () => HttpResponse.json({ id: snakePlant.id })))
    renderAt(`/product/${snakePlant.id}`)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar la planta')
    expect(within(alert).getByRole('button', { name: 'Recargar' })).toBeInTheDocument()
  })
})

describe('detalle: cargando', () => {
  it('enseña un esqueleto oculto al lector y anuncia que carga', async () => {
    renderAt(`/product/${snakePlant.id}`)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando la planta')
    expect(screen.getByTestId('detail-skeleton')).toHaveAttribute('aria-hidden', 'true')

    await screen.findByRole('heading', { level: 1, name: 'Lengua de suegra' })
    expect(screen.queryByTestId('detail-skeleton')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})

describe('detalle: volver al catálogo', () => {
  it('llegando desde la app, vuelve atrás en el historial', async () => {
    renderAt('/una-ruta-anterior', `/product/${snakePlant.id}`)

    await userEvent.click(screen.getAllByRole('link', { name: 'Volver al catálogo' })[0])

    // Volvió a la entrada anterior, no a la home: prueba que usa el historial.
    expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  })

  it('entrando por URL, sin historial de la app, va al listado', async () => {
    renderAt(`/product/${snakePlant.id}`)

    await userEvent.click(screen.getAllByRole('link', { name: 'Volver al catálogo' })[0])

    expect(await screen.findByRole('heading', { level: 1, name: 'Catálogo' })).toBeInTheDocument()
  })
})

describe('detalle: teclado', () => {
  it('desde el título, Tab llega a «Volver al catálogo» de abajo', async () => {
    renderAt(`/product/${snakePlant.id}`)
    const title = await screen.findByRole('heading', { level: 1, name: 'Lengua de suegra' })
    title.focus()

    await userEvent.tab()

    const links = screen.getAllByRole('link', { name: 'Volver al catálogo' })
    expect(links).toHaveLength(2)
    expect(links[1]).toHaveFocus()
  })
})

describe('detalle: accesibilidad', () => {
  it.each([
    ['la ficha', `/product/${snakePlant.id}`, 'Lengua de suegra'],
    ['no encontrada', '/product/no-existe', 'Esta planta no está en el catálogo'],
  ])('%s no tiene problemas detectables', async (_, path, heading) => {
    const { container } = renderAt(path)
    await screen.findByRole('heading', { level: 1, name: heading })

    await expectNoAxeViolations(container)
  })

  it('el error no tiene problemas detectables', async () => {
    server.use(http.get('*/api/product/:id', () => HttpResponse.error()))
    const { container } = renderAt(`/product/${snakePlant.id}`)
    await screen.findByRole('alert')

    await expectNoAxeViolations(container)
  })
})
