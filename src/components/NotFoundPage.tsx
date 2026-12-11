import { IconArrowLeft } from '@tabler/icons-react'
import { Link } from 'react-router'
import { useFocusOnArrival } from '../lib/useFocusOnArrival'
import { usePageTitle } from '../lib/usePageTitle'
import buttonStyles from './Button.module.css'
import { Header } from './Header'
import styles from './NotFoundPage.module.css'
import { StateMessage } from './StateMessage'

// Ruta que no existe. «Volver al catálogo» va siempre a la home: volver atrás
// desde una dirección mal escrita podría sacar de la web.
export function NotFoundPage() {
  const titleRef = useFocusOnArrival<HTMLHeadingElement>(true)
  usePageTitle('Página no encontrada')

  return (
    <>
      <Header crumbs={[{ label: 'Catálogo', to: '/' }, { label: 'Página no encontrada' }]} />
      <main className={styles.page}>
        <StateMessage
          title="Página no encontrada"
          headingLevel={1}
          headingRef={titleRef}
          action={
            <Link className={buttonStyles.button} to="/">
              <IconArrowLeft size={18} aria-hidden="true" />
              Volver al catálogo
            </Link>
          }
        >
          Puede que la dirección esté mal escrita o que la página ya no exista.
        </StateMessage>
      </main>
    </>
  )
}
