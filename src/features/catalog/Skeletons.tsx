import cardStyles from './ProductCard.module.css'
import detailStyles from './ProductDetailPage.module.css'
import gridStyles from './ProductGrid.module.css'
import styles from './Skeletons.module.css'

// Esqueletos de carga. Son decorativos (aria-hidden): lo que se está cargando
// lo anuncia la región de estado de cada pantalla.

const CARDS = 8
const block = (extra: string) => `${styles.block} ${extra}`

export function ProductGridSkeleton() {
  return (
    <ul className={gridStyles.productGrid} aria-hidden="true" data-testid="grid-skeleton">
      {Array.from({ length: CARDS }, (_, index) => (
        <li key={index}>
          <div className={cardStyles.card}>
            <div className={block(styles.cardImage)} />
            <div className={block(styles.line)} style={{ width: '60%' }} />
            <div className={block(styles.line)} style={{ width: '40%' }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className={detailStyles.detail} aria-hidden="true" data-testid="detail-skeleton">
      <div className={block(styles.detailImage)} />
      <div className={detailStyles.sheet}>
        <div className={block(styles.title)} style={{ width: '75%' }} />
        <div className={block(styles.line)} style={{ width: '45%' }} />
        <div className={block(styles.title)} style={{ width: '30%' }} />
        <div className={block(styles.line)} style={{ width: '95%' }} />
        <div className={block(styles.line)} style={{ width: '70%' }} />
      </div>
    </div>
  )
}
