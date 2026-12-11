import { useState } from 'react'
import { useDebouncedValue } from '../../lib/useDebouncedValue'
import styles from './HomePage.module.css'
import { ProductGrid } from './ProductGrid'
import { SearchBox } from './SearchBox'
import { searchProducts, type SearchResult } from './searchProducts'
import { useProducts } from './useProducts'

// Retardo tras la última tecla para avisar al lector de pantalla (decisión 21).
// La lista no espera: filtra al instante, como pide el enunciado.
export const SETTLE_DELAY_MS = 300

function plants(count: number): string {
  return count === 1 ? '1 planta' : `${count} plantas`
}

function describeResult({ exact }: SearchResult, query: string): string {
  const text = query.trim()
  if (!text) return plants(exact.length)
  if (exact.length === 0) return `Sin resultados para «${text}»`
  return `${plants(exact.length)} para «${text}»`
}

// Cargando en versión mínima: los esqueletos son del hito 4.
export function HomePage() {
  const products = useProducts()
  const [query, setQuery] = useState('')
  const settledQuery = useDebouncedValue(query, SETTLE_DELAY_MS)

  const isSuccess = products.status === 'success'
  const result = isSuccess ? searchProducts(products.products, query) : undefined
  // Una sola región de estado, siempre montada: así el lector anuncia sus cambios.
  const announcement =
    products.status === 'loading'
      ? 'Cargando productos…'
      : isSuccess
        ? describeResult(searchProducts(products.products, settledQuery), settledQuery)
        : ''

  return (
    <main className={styles.page}>
      <div className={styles.toolbar}>
        <h1 className={styles.title}>Catálogo</h1>
        <SearchBox value={query} onChange={setQuery} />
      </div>
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
      {products.status === 'loading' && <p aria-hidden="true">Cargando productos…</p>}
      {products.status === 'error' && (
        <div className={styles.stateMessage} role="alert">
          <h2 className={`${styles.stateTitle} ${styles.isError}`}>No pudimos cargar el catálogo</h2>
          <p className={styles.stateText}>Parece un problema de conexión. Pulsa para recargar.</p>
          <button className={styles.button} type="button" onClick={products.retry}>
            Recargar
          </button>
        </div>
      )}
      {result && result.exact.length > 0 && <ProductGrid products={result.exact} />}
      {result && result.exact.length === 0 && (
        <div className={styles.stateMessage}>
          <h2 className={styles.stateTitle}>No encontramos «{query.trim()}»</h2>
          <p className={styles.stateText}>
            Revisa cómo está escrito o prueba con el nombre científico.
          </p>
        </div>
      )}
    </main>
  )
}
