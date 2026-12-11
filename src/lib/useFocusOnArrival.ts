import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

// La primera pantalla de la sesión no mueve el foco: el lector ya la anuncia al
// cargar la página. A partir de ahí, cada pantalla a la que se llega sí.
let firstScreenShown = false

/** Para los tests: cada uno empieza como una sesión nueva. */
export function resetFocusOnArrival(): void {
  firstScreenShown = false
}

/**
 * Lleva el foco al título de la pantalla al llegar navegando dentro de la app
 * (también al volver atrás), al cambiar de ruta sin desmontar, o cuando
 * `trigger` cambia (p. ej. tras «Recargar»). Sin esto, en una SPA el lector de
 * pantalla no anuncia el cambio de página. El elemento necesita `tabIndex={-1}`;
 * no mueve el scroll.
 */
export function useFocusOnArrival<T extends HTMLElement>(ready: boolean, trigger = 0) {
  const ref = useRef<T>(null)
  const { key } = useLocation()
  const [isFirstScreen] = useState(() => !firstScreenShown)
  const [mountKey] = useState(key)
  const arrived = !isFirstScreen || key !== mountKey || trigger > 0

  useEffect(() => {
    firstScreenShown = true
  }, [])

  useEffect(() => {
    if (ready && arrived) ref.current?.focus({ preventScroll: true })
  }, [ready, arrived, key, trigger])

  return ref
}
