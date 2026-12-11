import { IconSearch } from '@tabler/icons-react'
import type { Ref } from 'react'
import styles from './SearchBox.module.css'

type Props = {
  value: string
  onChange: (value: string) => void
  /** Al pulsar «Borrar». La página vacía la búsqueda y devuelve el foco al campo. */
  onClear: () => void
  inputRef: Ref<HTMLInputElement>
}

// SEARCH del enunciado: filtra conforme se escribe, sin botón de buscar.
export function SearchBox({ value, onChange, onClear, inputRef }: Props) {
  return (
    <div className={styles.search} role="search">
      <IconSearch className={styles.icon} size={22} aria-hidden="true" />
      <label className="visually-hidden" htmlFor="catalog-search">
        Buscar por nombre o nombre científico
      </label>
      <input
        ref={inputRef}
        id="catalog-search"
        className={styles.input}
        type="search"
        placeholder="Nombre o nombre científico"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button className={styles.clear} type="button" onClick={onClear}>
          Borrar
        </button>
      )}
    </div>
  )
}
