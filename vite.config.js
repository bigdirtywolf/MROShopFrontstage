import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 8000,
    proxy: {
      '/frontend': {
        // target: 'http://192.168.0.117:3000',
        target: 'http://192.168.197.1:3000',
        changeOrigin: true,
      },
      '/common': {
        // target: 'http://192.168.0.117:3000',
        target: 'http://192.168.197.1:3000',
        changeOrigin: true,
      },
    },
  },
})