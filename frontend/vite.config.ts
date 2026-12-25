import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [
    vue({
      template: {
        compilerOptions: {
          // 识别自定义 Web Component（封装的 React 19 微组件）
          isCustomElement: (tag) => tag.startsWith('react-'),
        },
      },
    }),
    react({
      include: /\.(jsx|tsx)$/,
    }),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
})
