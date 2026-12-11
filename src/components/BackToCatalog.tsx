import { IconArrowLeft } from '@tabler/icons-react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
// Enlace con aspecto de botón: usa los mismos estilos que <Button>.
import buttonStyles from './Button.module.css'

// «Volver al catálogo». Si se llegó desde la app, vuelve atrás en el historial
// (conserva el scroll del listado). Si se entró por un enlace o recargando, no
// hay a dónde volver dentro de la app: va a la home. Es un enlace de verdad, así
// que también funciona abrirlo en otra pestaña.
export function BackToCatalog() {
  const location = useLocation()
  const navigate = useNavigate()
  // React Router marca con 'default' la primera entrada de la sesión.
  const cameFromApp = location.key !== 'default'

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const isPlainClick = !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0
    if (cameFromApp && isPlainClick) {
      event.preventDefault()
      navigate(-1)
    }
  }

  return (
    <Link className={buttonStyles.button} to="/" onClick={handleClick}>
      <IconArrowLeft size={18} aria-hidden="true" />
      Volver al catálogo
    </Link>
  )
}
