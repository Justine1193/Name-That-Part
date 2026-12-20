// vite.config.js — settings for the dev server and the production build.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The "proxy": in development, any request to /api/... is forwarded to the
    // Express server on port 4000. The browser thinks it is the same website,
    // so we can write fetch('/api/boards') with no full URL.
    proxy: { '/api': 'http://localhost:4000' },
  },
})
