import { http } from 'msw'
import { setupServer } from 'msw/node'
import { handleFakeApiRequest } from '../../server/fakeApi.ts'

// Red simulada para los tests. Por defecto responde el mismo doble de la API que
// corre en desarrollo y en producción: una sola definición del contrato, sin una
// segunda API falsa que pueda divergir. Cada test sobrescribe lo que necesite
// (errores, latencia, respuestas raras) con server.use().
export const server = setupServer(
  http.all('*/api/product*', async ({ request }) => handleFakeApiRequest(request)),
)
