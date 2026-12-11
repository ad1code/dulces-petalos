import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../../test/expectNoAxeViolations'
import { ProductImage } from './ProductImage'

describe('ProductImage', () => {
  it('en el detalle, si la foto falla, el lector oye el nombre y que no está disponible', async () => {
    const { container } = render(<ProductImage className="x" src="/rota.webp" name="Poto" />)

    fireEvent.error(screen.getByRole('img', { name: 'Poto' }))

    expect(screen.getByRole('img', { name: 'Poto (imagen no disponible)' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('en la tarjeta, si la foto falla, queda el texto visible y nada más para el lector', async () => {
    const { container } = render(
      <ProductImage className="x" src="/rota.webp" name="Poto" decorative />,
    )

    fireEvent.error(container.querySelector('img')!)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Imagen no disponible')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('si cambia la URL, vuelve a intentarlo', () => {
    const { rerender } = render(<ProductImage className="x" src="/rota.webp" name="Poto" />)
    fireEvent.error(screen.getByRole('img'))

    rerender(<ProductImage className="x" src="/buena.webp" name="Poto" />)

    expect(screen.getByRole('img', { name: 'Poto' })).toHaveAttribute('src', '/buena.webp')
  })

  it('el aviso ocupa el mismo hueco que la foto', () => {
    const { container } = render(<ProductImage className="hueco" src="/rota.webp" name="Poto" />)

    fireEvent.error(screen.getByRole('img'))

    expect(container.firstElementChild).toHaveClass('hueco')
  })
})
