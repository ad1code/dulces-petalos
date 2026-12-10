// Datos del doble de la API. Plantas comunes de floristería con sus nombres
// reales: el buscador se prueba contra datos que no se han elegido a su medida.
// Los ids son opacos: no salen del nombre y no cambian si se renombra la planta.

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
    price: 34.95,
    imageFile: 'monstera.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 80,
  },
  {
    id: 'x7p2d',
    name: 'Hibisco',
    binomialName: 'Hibiscus rosa-sinensis',
    price: 19.95,
    imageFile: 'hibisco.webp',
    wateringsPerWeek: 3,
    fertilizerType: 'phosphorus',
    heightInCm: 60,
  },
  {
    id: 'b4n8r',
    name: 'Hiedra',
    binomialName: 'Hedera helix',
    price: 8.5,
    imageFile: 'hiedra.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'nitrogen',
    heightInCm: 30,
  },
  {
    id: 't6w1c',
    name: 'Bonsái de ficus',
    binomialName: 'Ficus microcarpa',
    price: 39.9,
    imageFile: 'bonsai-ficus.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'nitrogen',
    heightInCm: 35,
  },
  {
    id: 'h2j5v',
    name: 'Ficus lira',
    binomialName: 'Ficus lyrata',
    price: 59,
    imageFile: 'ficus-lira.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 120,
  },
  {
    id: 'm8s3f',
    name: 'Ficus elástica',
    binomialName: 'Ficus elastica',
    price: 29.95,
    imageFile: 'ficus-elastica.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 90,
  },
  {
    id: 'r1z7g',
    name: 'Espatifilo',
    binomialName: 'Spathiphyllum wallisii',
    price: 16.95,
    imageFile: 'espatifilo.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'phosphorus',
    heightInCm: 45,
  },
  {
    id: 'd9c4k',
    name: 'Orquídea mariposa',
    binomialName: 'Phalaenopsis amabilis',
    price: 24.9,
    imageFile: 'orquidea-mariposa.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'phosphorus',
    heightInCm: 50,
  },
  {
    id: 'w5q6n',
    name: 'Lengua de suegra',
    binomialName: 'Dracaena trifasciata',
    price: 22.5,
    imageFile: 'lengua-de-suegra.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 70,
  },
  {
    id: 'f2v8p',
    name: 'Lavanda',
    binomialName: 'Lavandula angustifolia',
    price: 9.95,
    imageFile: 'lavanda.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'phosphorus',
    heightInCm: 40,
  },
  {
    id: 'n7h3s',
    name: 'Aloe vera',
    binomialName: 'Aloe vera',
    price: 12.95,
    imageFile: 'aloe-vera.webp',
    wateringsPerWeek: 1,
    fertilizerType: 'nitrogen',
    heightInCm: 40,
  },
  {
    id: 'c4x9t',
    name: 'Poto',
    binomialName: 'Epipremnum aureum',
    price: 11.5,
    imageFile: 'poto.webp',
    wateringsPerWeek: 2,
    fertilizerType: 'nitrogen',
    heightInCm: 25,
  },
]
