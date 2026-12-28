import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: {
        // Sito pubblico
        main: resolve(__dirname, 'index.html'),
        // Area riservata agenti: entry separato, nessun impatto sul sito pubblico
        areaAgenti: resolve(__dirname, 'area-agenti/index.html'),
        // Minisito della proprietà: entry separato, senza login
        immobile: resolve(__dirname, 'immobile/index.html'),
        // Sondaggio del cliente (Customer Care): link personale, senza login
        sondaggio: resolve(__dirname, 'sondaggio/index.html'),
        // Area del costruttore (HUB Development): entry separato, accesso con codice via email
        areaCostruttore: resolve(__dirname, 'area-costruttore/index.html'),
      },
    },
  },
})
