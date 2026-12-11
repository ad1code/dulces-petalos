import type { Product } from '../../api/product'
import styles from './Corrections.module.css'

type Props = {
  suggestions: Product[]
  onPick: (product: Product) => void
}

// Pills «¿Querías decir…?» (decisión 21). Son una pregunta, no resultados: por
// eso van aparte de la lista y al pulsarlas corrigen la búsqueda. Botones
// normales (Tab e Intro), no un desplegable.
export function Corrections({ suggestions, onPick }: Props) {
  return (
    <div className={styles.corrections}>
      <p className={styles.label} id="corrections-label">
        ¿Querías decir…?
      </p>
      <ul className={styles.list} role="list" aria-labelledby="corrections-label">
        {suggestions.map((product) => (
          <li key={product.id}>
            <button className={styles.pill} type="button" onClick={() => onPick(product)}>
              {product.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
