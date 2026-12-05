import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // base relativo: funciona em qualquer subpasta (GitHub Pages, Netlify, Vercel)
  base: './',
  plugins: [react(), tailwindcss()],
})
