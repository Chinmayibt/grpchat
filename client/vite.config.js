import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Use the automatic JSX runtime so Babel does not inject raw
      // "react/jsx-dev-runtime" imports that bypass Vite's CJS interop
      // pre-bundling, which caused the vite:import-analysis (x650) warning.
      jsxRuntime: 'automatic',
    }),
  ],
  optimizeDeps: {
    // Explicitly pre-bundle the JSX runtime entries so that Vite's CJS interop
    // layer handles them before import-analysis runs.  Without this, the Babel
    // transform inserted by @vitejs/plugin-react emits bare "react/jsx-dev-runtime"
    // specifiers that are not yet in the optimised-deps manifest, triggering the
    // repeated vite:import-analysis warning (x650) seen in MM-E337649B.
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
    ],
  },
  server: {
    proxy: {
      '/create_room': 'http://localhost:1000',
      '/room': 'http://localhost:1000',
      '/socket.io': {
        target: 'http://localhost:1000',
        ws: true,
      },
    },
  },
  build: {
    outDir: '../templates/react',
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.js'],
    globals: true,
  },
})
