import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { storeSyncPlugin } from './shared/storeSyncPlugin.mjs'

export default defineConfig({
  plugins: [react(), storeSyncPlugin('storefront')],
})
