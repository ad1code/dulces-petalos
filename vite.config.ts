import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      // El umbral va donde está la lógica: capa de API, utilidades y hooks.
      include: ['src/api/**/*.ts', 'src/lib/**/*.ts', 'src/**/use*.ts'],
      exclude: ['**/*.test.ts', '**/*.test.tsx'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
})
