import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'

const repoName =
  process.env.GITHUB_REPOSITORY?.split('/')[1] || path.basename(process.cwd())

const cnamePath = path.resolve(process.cwd(), 'public/CNAME')
const hasCustomDomain =
  fs.existsSync(cnamePath) && fs.readFileSync(cnamePath, 'utf-8').trim().length > 0

export default defineConfig({
  base: hasCustomDomain ? '/' : process.env.GITHUB_ACTIONS ? `/${repoName}/` : '/',
  plugins: [
    tanstackStart({
      prerender: {
        enabled: true,
        // Crawl the locale links, but never turn the static CV PDF into a page.
        filter: (page) => !page.path.endsWith('.pdf'),
      },
    }),
    react(),
    tailwindcss(),
  ],
  build: { chunkSizeWarningLimit: 750 },
  server: { port: 3000 },
})
