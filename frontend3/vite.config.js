import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Route pages are already code-split via React.lazy (see
    // src/routes/AppRoutes.jsx). This splits the remaining shared
    // bundle further: vendor libraries change far less often than
    // app code, so keeping them in their own chunk means a user who
    // already visited once only re-downloads app code on a new
    // deploy, not react/framer-motion/etc every time.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('react-router-dom') || id.includes('/react/') || id.includes('/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('react-icons')) return 'icons';
          return 'vendor';
        },
      },
    },
  },
})
