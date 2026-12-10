// Datos del doble de la API. Plantas comunes de floristería con sus nombres
// reales: el buscador se prueba contra datos que no se han elegido a su medida.
// Los ids son opacos: no salen del nombre y no cambian si se renombra la planta.
// Precio y altura: los del tamaño más vendido en tiendas españolas (dic. 2026).
// Riegos por semana: los de primavera y verano. Fertilizante: fósforo si la
// planta se compra por la flor (o es suculenta), nitrógeno si es de hoja.

export type FertilizerType = 'nitrogen' | 'phosphorus'

export interface ProductRecord {
  id: string
  name: string
  binomialName: string
  price: number
  imageFile: string
  wateringsPerWeek: number
  fertilizerType: FertilizerType
  heightInCm: number
}

export const products: readonly ProductRecord[] = [
  {
    id: 'k3m9q',
    name: 'Monstera',
    binomialName: 'Monstera deliciosa',
    price: 21.99,
    imageFile: 'monstera.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 60,
  },
  {
    id: 'x7p2d',
    name: 'Hibisco',
    binomialName: 'Hibiscus rosa-sinensis',
    price: 20.99,
    imageFile: 'hibisco.webp',
    wateringsPerWeek: 3,
    fertilizerType: 'phosphorus',
    heightInCm: 50,
  },
  {
    id: 'b4n8r',
    name: 'Hiedra',
    binomialName: 'Hedera helix',
    price: 3.99,
    imageFile: 'hiedra.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'nitrogen',
    heightInCm: 30,
  },
  {
    id: 't6w1c',
    name: 'Bonsái de ficus',
    binomialName: 'Ficus microcarpa',
    price: 14.99,
    imageFile: 'bonsai-ficus.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'nitrogen',
    heightInCm: 30,
  },
  {
    id: 'h2j5v',
    name: 'Ficus lira',
    binomialName: 'Ficus lyrata',
    price: 34.99,
    imageFile: 'ficus-lira.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 80,
  },
  {
    id: 'm8s3f',
    name: 'Ficus elástica',
    binomialName: 'Ficus elastica',
    price: 11.99,
    imageFile: 'ficus-elastica.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 60,
  },
  {
    id: 'r1z7g',
    name: 'Espatifilo',
    binomialName: 'Spathiphyllum wallisii',
    price: 17.99,
    imageFile: 'espatifilo.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'phosphorus',
    heightInCm: 60,
  },
  {
    id: 'd9c4k',
    name: 'Orquídea mariposa',
    binomialName: 'Phalaenopsis amabilis',
    price: 14.99,
    imageFile: 'orquidea-mariposa.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'phosphorus',
    heightInCm: 60,
  },
  {
    id: 'w5q6n',
    name: 'Lengua de suegra',
    binomialName: 'Dracaena trifasciata',
    price: 12.99,
    imageFile: 'lengua-de-suegra.webp',
    wateringsPerWeek: 0.5,
    fertilizerType: 'nitrogen',
    heightInCm: 40,
  },
  {
    id: 'f2v8p',
    name: 'Lavanda',
    binomialName: 'Lavandula angustifolia',
    price: 4.99,
    imageFile: 'lavanda.webp',
    wateringsPerWeek: 1.5,
    fertilizerType: 'phosphorus',
    heightInCm: 30,
  },
  {
    id: 'n7h3s',
    name: 'Aloe vera',
    binomialName: 'Aloe vera',
    price: 5.99,
    imageFile: 'aloe-vera.webp',
    wateringsPerWeek: 0.5,
    fertilizerType: 'phosphorus',
    heightInCm: 35,
  },
  {
    id: 'c4x9t',
    name: 'Poto',
    binomialName: 'Epipremnum aureum',
    price: 7.49,
    imageFile: 'poto.webp',
    wateringsPerWeek: 1.5,
    fertilizerType: 'nitrogen',
    heightInCm: 25,
  },
]
