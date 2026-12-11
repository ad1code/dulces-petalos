import { useEffect } from 'react'

const SITE = 'Dulces Pétalos'

/** Título de la pestaña por pantalla: es lo primero que anuncia un lector al cambiar de página. */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · ${SITE}`
  }, [title])
}
