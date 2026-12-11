import { IconPlantOff } from '@tabler/icons-react'
import { useState } from 'react'
import styles from './ProductImage.module.css'

type Props = {
  src: string
  /** Nombre de la planta. */
  name: string
  /**
   * En la tarjeta la foto es decorativa (el nombre está al lado): alt vacío y,
   * si falla, solo el texto visible. En el detalle es contenido: alt con el
   * nombre y, si falla, el lector oye «{nombre} (imagen no disponible)».
   */
  decorative?: boolean
  /** Tamaño y forma; el aviso de imagen rota ocupa el mismo hueco. */
  className: string
  loading?: 'lazy' | 'eager'
}

// IMAGE del enunciado, con aviso cuando la foto no carga (URL rota, CDN caído).
export function ProductImage({ src, name, decorative = false, className, loading }: Props) {
  // Se guarda qué URL falló: si cambia la URL, se vuelve a intentar.
  const [failedSrc, setFailedSrc] = useState<string>()

  if (failedSrc === src) {
    return (
      <div
        className={`${className} ${styles.fallback}`}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : `${name} (imagen no disponible)`}
      >
        <IconPlantOff size={40} aria-hidden="true" />
        <span aria-hidden={decorative ? undefined : true}>Imagen no disponible</span>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt={decorative ? '' : name}
      loading={loading}
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  )
}
