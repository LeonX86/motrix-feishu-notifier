import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      'motrix:plugin-api': fileURLToPath(
        new URL('./tests/mocks/plugin-api.ts', import.meta.url)
      ),
    },
  },
  test: {
    environment: 'node',
  },
})