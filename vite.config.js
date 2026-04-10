import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('leaflet') || id.includes('react-leaflet')) return 'vendor_maps';
          if (id.includes('jspdf')) return 'vendor_pdf';
          if (id.includes('@supabase/supabase-js')) return 'vendor_db';
          if (id.includes('lucide-react')) return 'vendor_ui';
          return undefined;
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
})
