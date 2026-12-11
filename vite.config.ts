import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { fakeApiPlugin } from './server/vitePlugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fakeApiPlugin()],
  css: {
    // Clases en kebab-case en el CSS, leídas en camelCase desde TS (decisión 19).
    modules: { localsConvention: 'camelCaseOnly' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Procesa los CSS Modules en los tests: sin esto Vitest devuelve un objeto
    // que inventa un nombre para cualquier clase y no se puede comprobar nada.
    css: { include: [/\.module\.css$/] },
    coverage: {
      provider: 'v8',
      // El umbral va donde está la lógica: capa de API, utilidades y hooks.
      include: ['src/api/**/*.ts', 'src/lib/**/*.ts', 'src/**/use*.ts', 'src/features/catalog/searchProducts.ts', 'src/features/catalog/careSheet.ts'],
      exclude: ['**/*.test.ts', '**/*.test.tsx'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
})
