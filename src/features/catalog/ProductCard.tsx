import { Link } from 'react-router'
import type { Product } from '../../api/product'
import { formatPrice } from '../../lib/formatPrice'
import styles from './ProductCard.module.css'
import { ProductImage } from './ProductImage'

type Props = {
  product: Product
}

// ITEM del enunciado: imagen, nombre, nombre científico y precio.
// El enlace va en el nombre (su texto accesible es solo el nombre) y se estira
// con CSS para que toda la tarjeta sea pulsable. La foto lleva alt vacío: el
// nombre está al lado y el lector de pantalla no lo repite. El precio va
// después en el DOM para que se lea tras el nombre; el CSS lo cuelga sobre la foto.
export function ProductCard({ product }: Props) {
  return (
    <div className={styles.card}>
      <ProductImage
        className={styles.image}
        src={product.imgUrl}
        name={product.name}
        decorative
        loading="lazy"
      />
      <div className={styles.body}>
        <h2 className={styles.name}>
          <Link className={styles.link} to={`/product/${encodeURIComponent(product.id)}`}>
            {product.name}
          </Link>
        </h2>
        <p className={styles.scientificName}>
          {/* Nombre científico: latín y en cursiva, como manda la convención botánica. */}
          <i lang="la">{product.binomialName}</i>
        </p>
      </div>
      <p className={styles.priceTag}>{formatPrice(product.price)}</p>
    </div>
  )
}
