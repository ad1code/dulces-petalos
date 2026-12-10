// Errores con nombre de la capa de API. Las pantallas solo conocen estos tipos,
// nunca detalles de fetch ni códigos HTTP.

/** El recurso pedido no existe (404). */
export class NotFoundError extends Error {
  readonly name = 'NotFoundError'
}

/** No se pudo hablar con la API: sin conexión o el servidor falló. Se puede reintentar. */
export class NetworkError extends Error {
  readonly name = 'NetworkError'
}

/** La API respondió algo que no cumple el contrato del enunciado. */
export class ContractError extends Error {
  readonly name = 'ContractError'
}
