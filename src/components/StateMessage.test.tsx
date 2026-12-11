import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from './Button'
import { StateMessage } from './StateMessage'

describe('StateMessage', () => {
  it('un error se anuncia al aparecer y lleva su acción', () => {
    render(
      <StateMessage title="No pudimos cargar" headingLevel={2} isError action={<Button>Recargar</Button>}>
        Parece un problema de conexión.
      </StateMessage>,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('No pudimos cargar')
    expect(screen.getByRole('heading', { level: 2, name: 'No pudimos cargar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recargar' })).toHaveAttribute('type', 'button')
  })

  it('lo que no es error no interrumpe al lector de pantalla', () => {
    render(
      <StateMessage title="Esta planta no está en el catálogo" headingLevel={1}>
        Puede que el enlace esté mal escrito.
      </StateMessage>,
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveAttribute('tabindex')
  })
})
