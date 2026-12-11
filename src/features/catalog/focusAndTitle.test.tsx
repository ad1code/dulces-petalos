import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { products } from '../../../server/products.ts'
import { App } from '../../App'
import { server } from '../../test/server'

const [first] = products

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('título de la pestaña por pantalla', () => {
  it.each([
    ['/', 'Catálogo · Dulces Pétalos'],
    [`/product/${first.id}`, `${first.name} · Dulces Pétalos`],
    ['/product/no-existe', 'Planta no encontrada · Dulces Pétalos'],
    ['/otra', 'Página no encontrada · Dulces Pétalos'],
  ])('%s → «%s»', async (path, title) => {
    renderAt(path)

    await waitFor(() => expect(document.title).toBe(title))
  })
})

describe('foco al cambiar de pantalla', () => {
  it('en la primera carga no se mueve el foco', async () => {
    renderAt(`/product/${first.id}`)

    await screen.findByRole('heading', { level: 1, name: first.name })
    expect(document.body).toHaveFocus()
  })

  it('al llegar al detalle desde el listado, el foco va al nombre de la planta', async () => {
    renderAt('/')

    await userEvent.click(await screen.findByRole('link', { name: first.name }))

    const title = await screen.findByRole('heading', { level: 1, name: first.name })
    await waitFor(() => expect(title).toHaveFocus())
  })

  it('al volver al listado, el foco va a «Catálogo»', async () => {
    renderAt('/')
    await userEvent.click(await screen.findByRole('link', { name: first.name }))
    await screen.findByRole('heading', { level: 1, name: first.name })

    await userEvent.click(screen.getAllByRole('link', { name: 'Volver al catálogo' })[0])

    const title = await screen.findByRole('heading', { level: 1, name: 'Catálogo' })
    await waitFor(() => expect(title).toHaveFocus())
  })

  it('tras «Recargar» en el listado, el foco va a «Catálogo»', async () => {
    server.use(http.get('*/api/product', () => HttpResponse.error(), { once: true }))
    renderAt('/')

    const alert = await screen.findByRole('alert')
    await userEvent.click(within(alert).getByRole('button', { name: 'Recargar' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Catálogo' })).toHaveFocus()
  })

  it('tras «Recargar» en el detalle, el foco va al nombre de la planta cuando llega', async () => {
    server.use(http.get('*/api/product/:id', () => HttpResponse.error(), { once: true }))
    renderAt(`/product/${first.id}`)

    const alert = await screen.findByRole('alert')
    await userEvent.click(within(alert).getByRole('button', { name: 'Recargar' }))

    const title = await screen.findByRole('heading', { level: 1, name: first.name })
    await waitFor(() => expect(title).toHaveFocus())
  })
})
