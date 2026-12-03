import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/portfolio/' : '/',
  plugins: [
    tanstackStart({
      pages: [{ path: '/en' }, { path: '/ar' }],
      prerender: {
        enabled: true,
        concurrency: 1,
      },
    }),
    react(),
    tailwindcss(),
  ],
  build: { chunkSizeWarningLimit: 750 },
  server: { port: 3000 },
})