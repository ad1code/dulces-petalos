import { Link } from 'react-router'
import { useFocusOnArrival } from '../lib/useFocusOnArrival'
import { usePageTitle } from '../lib/usePageTitle'
import { Header } from './Header'

// Ruta que no existe. El aspecto completo de los estados llega en el hito 4.
export function NotFoundPage() {
  const titleRef = useFocusOnArrival<HTMLHeadingElement>(true)
  usePageTitle('Página no encontrada')

  return (
    <>
      <Header crumbs={[{ label: 'Catálogo', to: '/' }, { label: 'Página no encontrada' }]} />
      <main>
        <h1 ref={titleRef} tabIndex={-1}>
          Página no encontrada
        </h1>
        <p>
          <Link to="/">Volver al catálogo</Link>
        </p>
      </main>
    </>
  )
}
