import { IconPlant } from '@tabler/icons-react'
import { Link } from 'react-router'
import styles from './Header.module.css'

export type Crumb = {
  label: string
  /** Sin destino, es la página actual: se marca y no enlaza a sí misma. */
  to?: string
}

type Props = {
  crumbs: Crumb[]
}

// HEADER del enunciado: logotipo que enlaza a la home y migas de pan. Cada
// pantalla lo pinta fuera de <main>, así queda como cabecera de la página.
export function Header({ crumbs }: Props) {
  return (
    <header className={styles.header}>
      <Link className={styles.logo} to="/">
        <IconPlant className={styles.logoIcon} size={28} aria-hidden="true" />
        Dulces Pétalos
      </Link>
      <nav aria-label="Migas de pan">
        <ol className={styles.crumbs}>
          {crumbs.map((crumb) => (
            <li key={crumb.label} className={styles.crumb}>
              {crumb.to ? (
                <Link className={styles.crumbLink} to={crumb.to}>
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </header>
  )
}
