import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { clearProductsCache } from '../features/catalog/useProducts'
import { resetFocusOnArrival } from '../lib/useFocusOnArrival'
import { server } from './server'

// Una petición sin manejador hace fallar el test: ningún test toca la red real.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  cleanup()
  server.resetHandlers()
  // La caché de sesión vive en el módulo: sin esto se filtraría entre tests.
  clearProductsCache()
  // Igual con la marca de «primera pantalla» del foco.
  resetFocusOnArrival()
})

afterAll(() => server.close())
