import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('/node_modules/')) return undefined;
          if (id.includes('/node_modules/@supabase/')) return 'supabase-vendor';
          if (
            id.includes('/node_modules/react') ||
            id.includes('/node_modules/scheduler') ||
            id.includes('/node_modules/@remix-run/')
          ) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
})
