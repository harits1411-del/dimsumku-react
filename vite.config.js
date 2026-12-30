import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Di Windows, file yang diganti dari luar VS Code kadang tidak terdeteksi.
    // usePolling membuat Vite mengecek file berkala, jadi browser ikut ter-refresh.
    watch: { usePolling: true, interval: 300 },
  },
})
