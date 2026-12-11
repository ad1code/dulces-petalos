import { IconSearch } from '@tabler/icons-react'
import { useRef } from 'react'
import styles from './SearchBox.module.css'

type Props = {
  value: string
  onChange: (value: string) => void
}

// SEARCH del enunciado. «Borrar» devuelve el foco al campo: el botón desaparece
// al vaciarlo y, si no, el foco se perdería.
export function SearchBox({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleClear() {
    onChange('')
    inputRef.current?.focus()
  }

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
        <button className={styles.clear} type="button" onClick={handleClear}>
          Borrar
        </button>
      )}
    </div>
  )
}
