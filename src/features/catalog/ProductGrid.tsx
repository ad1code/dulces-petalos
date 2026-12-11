import type { Product } from '../../api/product'
import { ProductCard } from './ProductCard'
import styles from './ProductGrid.module.css'

type Props = {
  products: Product[]
}

export function ProductGrid({ products }: Props) {
  return (
    // role="list": Safari quita la semántica de lista cuando se oculta la viñeta.
    <ul className={styles.productGrid} role="list" aria-label="Plantas">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}
