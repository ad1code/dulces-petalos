import { setupServer } from 'msw/node'

// Red simulada para los tests. Los manejadores del contrato llegan con la API
// falsa; cada test añade los suyos con server.use().
export const server = setupServer()
