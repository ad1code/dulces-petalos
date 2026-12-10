import { Link } from 'react-router'
import type { Product } from '../../api/product'
import { formatPrice } from '../../lib/formatPrice'
import styles from './ProductCard.module.css'

type Props = {
  product: Product
}

// ITEM del enunciado: imagen, nombre, nombre científico y precio.
// El enlace va en el nombre (su texto accesible es solo el nombre) y se estira
// con CSS para que toda la tarjeta sea pulsable.
export function ProductCard({ product }: Props) {
  return (
    <article className={styles.card}>
      <img
        className={styles.image}
        src={product.imgUrl}
        alt={product.name}
        loading="lazy"
        decoding="async"
      />
      <h2>
        <Link className={styles.link} to={`/product/${encodeURIComponent(product.id)}`}>
          {product.name}
        </Link>
      </h2>
      <p>
        {/* Nombre científico: latín y en cursiva, como manda la convención botánica. */}
        <i lang="la">{product.binomialName}</i>
      </p>
      <p>{formatPrice(product.price)}</p>
    </article>
  )
}
