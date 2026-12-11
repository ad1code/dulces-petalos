import { Link } from 'react-router'
import { Header } from './Header'

// Ruta que no existe. El aspecto completo de los estados llega en el hito 4.
export function NotFoundPage() {
  return (
    <>
      <Header crumbs={[{ label: 'Catálogo', to: '/' }, { label: 'Página no encontrada' }]} />
      <main>
        <h1>Página no encontrada</h1>
        <p>
          <Link to="/">Volver al catálogo</Link>
        </p>
      </main>
    </>
  )
}
