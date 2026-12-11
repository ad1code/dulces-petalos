import { IconDroplet, IconLeaf, IconRuler2 } from '@tabler/icons-react'
import { useState, type Ref } from 'react'
import type { Product } from '../../api/product'
import { useParams } from 'react-router'
import { BackToCatalog } from '../../components/BackToCatalog'
import { Header } from '../../components/Header'
import { formatPrice } from '../../lib/formatPrice'
import { useFocusOnArrival } from '../../lib/useFocusOnArrival'
import { usePageTitle } from '../../lib/usePageTitle'
import { careSheet } from './careSheet'
import styles from './ProductDetailPage.module.css'
import { useProduct } from './useProduct'

// Detalle: IMAGE y DESCRIPTION del enunciado como ficha de tienda (decisión 20).
// El front solo traduce los datos; no añade información que no dé la API.
export function ProductDetailPage() {
  const { id = '' } = useParams()
  const product = useProduct(id)
  const [retries, setRetries] = useState(0)
  // El h1 cambia según el estado; el foco va al que haya cuando deja de cargar.
  const titleRef = useFocusOnArrival<HTMLHeadingElement>(product.status !== 'loading', retries)

  const crumb =
    product.status === 'success'
      ? product.product.name
      : product.status === 'not-found'
        ? 'Planta no encontrada'
        : 'Detalle'
  usePageTitle(crumb)

  function handleRetry() {
    setRetries((count) => count + 1)
    product.retry()
  }

  return (
    <>
      <Header crumbs={[{ label: 'Catálogo', to: '/' }, { label: crumb }]} />
      <main className={styles.page}>
        <div className={styles.toolbar}>
          <BackToCatalog className={styles.button} />
        </div>

        {product.status === 'loading' && <p role="status">Cargando la planta…</p>}

        {product.status === 'error' && (
          <div className={styles.stateMessage} role="alert">
            <h1 ref={titleRef} className={`${styles.stateTitle} ${styles.isError}`} tabIndex={-1}>
              No pudimos cargar la planta
            </h1>
            <p className={styles.stateText}>Parece un problema de conexión. Pulsa para recargar.</p>
            <button className={styles.button} type="button" onClick={handleRetry}>
              Recargar
            </button>
          </div>
        )}

        {product.status === 'not-found' && (
          <div className={styles.stateMessage}>
            <h1 ref={titleRef} className={styles.stateTitle} tabIndex={-1}>
              Esta planta no está en el catálogo
            </h1>
            <p className={styles.stateText}>
              Puede que el enlace esté mal escrito o que ya no la tengamos.
            </p>
          </div>
        )}

        {product.status === 'success' && <ProductSheet product={product.product} titleRef={titleRef} />}
      </main>
    </>
  )
}

type SheetProps = {
  product: Product
  titleRef: Ref<HTMLHeadingElement>
}

function ProductSheet({ product, titleRef }: SheetProps) {
  const sheet = careSheet(product)

  return (
    <article className={styles.detail}>
      <img className={styles.image} src={product.imgUrl} alt={product.name} />
      <div className={styles.sheet}>
        <div>
          <h1 ref={titleRef} className={styles.name} tabIndex={-1}>
            {product.name}
          </h1>
          <p className={styles.scientificName}>
            <i lang="la">{product.binomialName}</i>
          </p>
        </div>
        <p className={styles.price}>
          <span className={styles.priceTag}>{formatPrice(product.price)}</span>
          <span className={styles.vat}>IVA incluido</span>
        </p>
        <p className={styles.summary}>{sheet.summary}</p>
        <h2 className="visually-hidden">Cuidados</h2>
        <ul className={styles.pills} role="list">
          <li className={styles.pill}>
            <IconDroplet size={16} aria-hidden="true" />
            <span className="visually-hidden">Riego: </span>
            {sheet.watering}
          </li>
          <li className={styles.pill}>
            <IconLeaf size={16} aria-hidden="true" />
            <span className="visually-hidden">Fertilizante: </span>
            {sheet.fertilizer}
          </li>
          <li className={styles.pill}>
            <IconRuler2 size={16} aria-hidden="true" />
            <span className="visually-hidden">Altura: </span>
            {sheet.height}
          </li>
        </ul>
      </div>
    </article>
  )
}
