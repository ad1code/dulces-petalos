// Batería de búsquedas del hito 2 (decisión 21), fijada ANTES de escribir el
// buscador. El buscador tiene que pasarla entera; no se cambia para que pase.
//
// - `exact`: lo que muestra la lista, en el orden de la API.
// - `suggestions`: las pills «¿Querías decir…?», de más a menos parecida.
//   Solo aparecen si no hay exactas.
// Los nombres son los del mock (`server/products.ts`).

export type SearchCase = {
  query: string
  exact: string[]
  suggestions: string[]
  why: string
}

const FICUS = ['Bonsái de ficus', 'Ficus lira', 'Ficus elástica']

export const searchBattery: SearchCase[] = [
  // Normalizar: mayúsculas, tildes, guiones, espacios y palabras a medio escribir.
  { query: 'monstera', exact: ['Monstera'], suggestions: [], why: 'nombre tal cual' },
  { query: 'MONSTERA', exact: ['Monstera'], suggestions: [], why: 'mayúsculas' },
  { query: 'orquidea', exact: ['Orquídea mariposa'], suggestions: [], why: 'sin tilde' },
  { query: 'bonsai', exact: ['Bonsái de ficus'], suggestions: [], why: 'sin tilde' },
  { query: 'rosa sinensis', exact: ['Hibisco'], suggestions: [], why: 'sin guion' },
  {
    query: '  lengua   de suegra ',
    exact: ['Lengua de suegra'],
    suggestions: [],
    why: 'espacios de más',
  },
  { query: 'dracaena', exact: ['Lengua de suegra'], suggestions: [], why: 'por nombre científico' },
  { query: 'lav', exact: ['Lavanda'], suggestions: [], why: 'a medio escribir' },
  { query: 'fi', exact: FICUS, suggestions: [], why: 'comienzo de palabra: no Espatifilo' },

  // Faltas reales de las reseñas (evidencia directa del PRD).
  { query: 'ibiscus', exact: [], suggestions: ['Hibisco'], why: 'h muda' },
  { query: 'yedras', exact: [], suggestions: ['Hiedra'], why: 'y por hi y plural' },
  { query: 'bontsai', exact: [], suggestions: ['Bonsái de ficus'], why: 'letra de más' },
  {
    query: 'estephania erecta',
    exact: [],
    suggestions: [],
    why: 'no está en el catálogo: no se inventa nada',
  },

  // Faltas habituales.
  { query: 'monstrea', exact: [], suggestions: ['Monstera'], why: 'letras cambiadas' },
  { query: 'mostera', exact: [], suggestions: ['Monstera'], why: 'letra de menos' },
  { query: 'orkidea', exact: [], suggestions: ['Orquídea mariposa'], why: 'k por qu' },
  { query: 'orquidia', exact: [], suggestions: ['Orquídea mariposa'], why: 'letra cambiada' },
  { query: 'potos', exact: [], suggestions: ['Poto'], why: 'plural' },
  { query: 'potus', exact: [], suggestions: ['Poto'], why: 'nombre popular' },
  { query: 'aloe bera', exact: [], suggestions: ['Aloe vera'], why: 'b por v' },
  { query: 'lavana', exact: [], suggestions: ['Lavanda'], why: 'letra de menos' },
  { query: 'espatifillo', exact: [], suggestions: ['Espatifilo'], why: 'll por l' },
  { query: 'ficus lirata', exact: [], suggestions: ['Ficus lira'], why: 'i por y en el científico' },
  { query: 'bonsay', exact: [], suggestions: ['Bonsái de ficus'], why: 'y por i' },

  // No debe salir nada.
  { query: 'cactus', exact: [], suggestions: [], why: 'no hay cactus' },
  { query: 'pino', exact: [], suggestions: [], why: 'palabra corta sin parecido' },
  { query: 'palmera', exact: [], suggestions: [], why: 'no hay palmeras' },
  { query: 'menta', exact: [], suggestions: [], why: 'no hay menta' },
  { query: 'lila', exact: [], suggestions: [], why: '4 letras: sin errores, no «Ficus lira»' },

  // Búsquedas añadidas por el autor sin ver el prototipo.
  { query: 'espatifilio', exact: [], suggestions: ['Espatifilo'], why: 'letra de más' },
  {
    query: 'orquidea mariposa blanca',
    exact: [],
    suggestions: ['Orquídea mariposa'],
    why: 'palabra que no está en los datos (el color)',
  },
  {
    query: 'sansiveria',
    exact: [],
    suggestions: [],
    why: 'nombre antiguo mal escrito: sin sinónimos en la API',
  },

  // Límites conocidos (README): lo que pide el enunciado, aunque sorprenda.
  { query: 'rosa', exact: ['Hibisco'], suggestions: [], why: 'Hibiscus rosa-sinensis' },
  { query: 'sansevieria', exact: [], suggestions: [], why: 'nombre antiguo: sin sinónimos en la API' },
]
