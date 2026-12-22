import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  worker: { format: 'es' },
  server: { port: 5180 },
  preview: { port: 5180 },
  build: { chunkSizeWarningLimit: 2200 },
})
