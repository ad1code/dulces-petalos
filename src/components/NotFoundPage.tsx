import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main>
      <h1>Página no encontrada</h1>
      <p>
        <Link to="/">Volver al catálogo</Link>
      </p>
    </main>
  )
}
