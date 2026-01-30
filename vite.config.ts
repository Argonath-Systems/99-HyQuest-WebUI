import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/99-HyQuest-WebUI/' : '/',
  build: {
    // Enable code splitting for better caching
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // React core libraries
          if (id.includes('node_modules/react/') || 
              id.includes('node_modules/react-dom/') || 
              id.includes('node_modules/react-router')) {
            return 'vendor-react';
          }
          // Mantine UI components
          if (id.includes('node_modules/@mantine/')) {
            return 'vendor-mantine';
          }
          // ReactFlow for graph editor
          if (id.includes('node_modules/@xyflow/')) {
            return 'vendor-xyflow';
          }
          // Other large dependencies
          if (id.includes('node_modules/axios')) {
            return 'vendor-http';
          }
        }
      }
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 600
  }
})
