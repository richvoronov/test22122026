import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { port: 5180, strictPort: true, proxy: { '/api': 'http://localhost:5080' } },
  build: { outDir: '../src/Expim.Web/wwwroot', emptyOutDir: true },
})
