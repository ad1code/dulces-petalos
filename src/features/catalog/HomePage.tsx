import { ProductGrid } from './ProductGrid'
import { useProducts } from './useProducts'

// Cargando y error en versión mínima: el tratamiento completo es del hito 4.
export function HomePage() {
  const products = useProducts()

  return (
    <main>
      <h1>Catálogo</h1>
      {products.status === 'loading' && <p role="status">Cargando productos…</p>}
      {products.status === 'error' && (
        <div role="alert">
          <p>No se pudieron cargar los productos.</p>
          <button type="button" onClick={products.retry}>
            Reintentar
          </button>
        </div>
      )}
      {products.status === 'success' && <ProductGrid products={products.products} />}
    </main>
  )
}
