import { defineConfig } from 'vitest/config'

// Tests are plain unit tests and do not need the TanStack Start Vite plugin.
// Keeping them on a minimal config also avoids loading the router plugin.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
