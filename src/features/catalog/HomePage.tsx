import styles from './HomePage.module.css'
import { ProductGrid } from './ProductGrid'
import { useProducts } from './useProducts'

// Cargando en versión mínima: los esqueletos y los anuncios son del hito 4.
export function HomePage() {
  const products = useProducts()

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Catálogo</h1>
      {products.status === 'loading' && <p role="status">Cargando productos…</p>}
      {products.status === 'error' && (
        <div className={styles.stateMessage} role="alert">
          <h2 className={styles.stateTitle}>No pudimos cargar el catálogo</h2>
          <p className={styles.stateText}>Parece un problema de conexión. Pulsa para recargar.</p>
          <button className={styles.button} type="button" onClick={products.retry}>
            Recargar
          </button>
        </div>
      )}
      {products.status === 'success' && <ProductGrid products={products.products} />}
    </main>
  )
}
