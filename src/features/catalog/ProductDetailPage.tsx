import { IconDroplet, IconLeaf, IconRuler2 } from '@tabler/icons-react'
import { useParams } from 'react-router'
import { BackToCatalog } from '../../components/BackToCatalog'
import { Header } from '../../components/Header'
import { formatPrice } from '../../lib/formatPrice'
import { careSheet } from './careSheet'
import styles from './ProductDetailPage.module.css'
import { useProduct } from './useProduct'

// Detalle: IMAGE y DESCRIPTION del enunciado como ficha de tienda (decisión 20).
// El front solo traduce los datos; no añade información que no dé la API.
export function ProductDetailPage() {
  const { id = '' } = useParams()
  const product = useProduct(id)

  const crumb =
    product.status === 'success'
      ? product.product.name
      : product.status === 'not-found'
        ? 'Planta no encontrada'
        : 'Detalle'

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
            <h1 className={`${styles.stateTitle} ${styles.isError}`}>No pudimos cargar la planta</h1>
            <p className={styles.stateText}>Parece un problema de conexión. Pulsa para recargar.</p>
            <button className={styles.button} type="button" onClick={product.retry}>
              Recargar
            </button>
          </div>
        )}

        {product.status === 'not-found' && (
          <div className={styles.stateMessage}>
            <h1 className={styles.stateTitle}>Esta planta no está en el catálogo</h1>
            <p className={styles.stateText}>
              Puede que el enlace esté mal escrito o que ya no la tengamos.
            </p>
          </div>
        )}

        {product.status === 'success' && <ProductSheet product={product.product} />}
      </main>
    </>
  )
}

function ProductSheet({ product }: { product: Parameters<typeof careSheet>[0] }) {
  const sheet = careSheet(product)

  return (
    <article className={styles.detail}>
      <img className={styles.image} src={product.imgUrl} alt={product.name} />
      <div className={styles.sheet}>
        <div>
          <h1 className={styles.name}>{product.name}</h1>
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
