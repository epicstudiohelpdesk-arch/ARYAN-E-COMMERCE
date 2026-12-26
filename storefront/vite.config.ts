import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { storeSyncPlugin } from './shared/storeSyncPlugin.mjs'

export default defineConfig({
  plugins: [react(), storeSyncPlugin('storefront')],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
})
