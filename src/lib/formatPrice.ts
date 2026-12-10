const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

/** Precio en euros con formato español: «21,99 €» (IVA incluido, decisión 10). */
export function formatPrice(price: number): string {
  return euros.format(price)
}
