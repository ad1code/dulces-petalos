import { useRef, useState } from 'react'
import { Header } from '../../components/Header'
import type { Product } from '../../api/product'
import { useDebouncedValue } from '../../lib/useDebouncedValue'
import { useFocusOnArrival } from '../../lib/useFocusOnArrival'
import { usePageTitle } from '../../lib/usePageTitle'
import { Corrections } from './Corrections'
import styles from './HomePage.module.css'
import { ProductGrid } from './ProductGrid'
import { SearchBox } from './SearchBox'
import { searchProducts, type SearchResult } from './searchProducts'
import { useProducts } from './useProducts'

// Retardo tras la última tecla para las pills de corrección y el aviso al lector
// de pantalla (decisión 21). La lista no espera: filtra al instante.
export const SETTLE_DELAY_MS = 300

function plants(count: number): string {
  return count === 1 ? '1 planta' : `${count} plantas`
}

function describeResult({ exact, suggestions }: SearchResult, query: string): string {
  const text = query.trim()
  if (!text) return plants(exact.length)
  if (exact.length === 0 && suggestions.length > 0) {
    return `Sin resultados para «${text}». ¿Querías decir: ${suggestions.map((p) => p.name).join(', ')}?`
  }
  if (exact.length === 0) return `Sin resultados para «${text}»`
  return `${plants(exact.length)} para «${text}»`
}

// Cargando en versión mínima: los esqueletos son del hito 4.
export function HomePage() {
  const products = useProducts()
  const [query, setQuery] = useState('')
  const settledQuery = useDebouncedValue(query, SETTLE_DELAY_MS)
  const inputRef = useRef<HTMLInputElement>(null)
  const titleRef = useFocusOnArrival<HTMLHeadingElement>(true)
  usePageTitle('Catálogo')

  const isSuccess = products.status === 'success'
  const result = isSuccess ? searchProducts(products.products, query) : undefined
  const settled = isSuccess ? searchProducts(products.products, settledQuery) : undefined
  // Las pills solo salen cuando se ha dejado de escribir, para que no salten con cada tecla.
  const corrections = settledQuery === query ? (settled?.suggestions ?? []) : []
  // Una sola región de estado, siempre montada: así el lector anuncia sus cambios.
  const announcement =
    products.status === 'loading'
      ? 'Cargando productos…'
      : settled
        ? describeResult(settled, settledQuery)
        : ''

  // «Recargar» desaparece al pedir de nuevo: el foco va al título.
  function handleRetry() {
    products.retry()
    titleRef.current?.focus({ preventScroll: true })
  }

  // El botón pulsado desaparece al cambiar la búsqueda: el foco vuelve al campo.
  function changeQueryAndFocus(value: string) {
    setQuery(value)
    inputRef.current?.focus()
  }

  return (
    <>
      <Header crumbs={[{ label: 'Catálogo' }]} />
      <main className={styles.page}>
        <div className={styles.toolbar}>
          <h1 ref={titleRef} className={styles.title} tabIndex={-1}>
            Catálogo
          </h1>
          <div className={styles.searchArea}>
            <SearchBox
              value={query}
              onChange={setQuery}
              onClear={() => changeQueryAndFocus('')}
              inputRef={inputRef}
            />
            {corrections.length > 0 && (
              <Corrections
                suggestions={corrections}
                onPick={(product: Product) => changeQueryAndFocus(product.name)}
              />
            )}
          </div>
        </div>
        <p className="visually-hidden" role="status">
          {announcement}
        </p>
        {products.status === 'loading' && <p aria-hidden="true">Cargando productos…</p>}
        {products.status === 'error' && (
          <div className={styles.stateMessage} role="alert">
            <h2 className={`${styles.stateTitle} ${styles.isError}`}>No pudimos cargar el catálogo</h2>
            <p className={styles.stateText}>Parece un problema de conexión. Pulsa para recargar.</p>
            <button className={styles.button} type="button" onClick={handleRetry}>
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
    </>
  )
}
