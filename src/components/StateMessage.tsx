import type { ReactNode, Ref } from 'react'
import styles from './StateMessage.module.css'

type Props = {
  title: ReactNode
  /** h1 si el mensaje es la pantalla entera; h2 si va dentro de una. */
  headingLevel: 1 | 2
  headingRef?: Ref<HTMLHeadingElement>
  /** El error se anuncia en cuanto aparece (`role="alert"`) y su título va en rojo. */
  isError?: boolean
  children: ReactNode
  action?: ReactNode
}

// Mensaje de estado: error, sin resultados, no encontrado.
export function StateMessage({ title, headingLevel, headingRef, isError, children, action }: Props) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <div
      className={isError ? `${styles.stateMessage} ${styles.isError}` : styles.stateMessage}
      role={isError ? 'alert' : undefined}
    >
      <Heading ref={headingRef} className={styles.title} tabIndex={headingRef ? -1 : undefined}>
        {title}
      </Heading>
      <p className={styles.text}>{children}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
