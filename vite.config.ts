
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(() => ({
  plugins: [
    react(),
    tailwindcss(),
  ],

  base: process.env.GITHUB_PAGES === 'true' ? '/25-pequenos-motivos/' : '/',

  build: {
    outDir: 'dist',
    sourcemap: false,
    assetsDir: 'assets',
  },
}))
