import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { WEATHER_BACKEND_URL } = loadEnv(mode, process.cwd(), 'WEATHER_BACKEND_')

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/cities': WEATHER_BACKEND_URL || 'http://127.0.0.1:43000',
        '/weather': WEATHER_BACKEND_URL || 'http://127.0.0.1:43000',
      },
    },
  }
})
