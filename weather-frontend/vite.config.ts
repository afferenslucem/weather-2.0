import { reactRouter } from '@react-router/dev/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  if (mode === 'test') return { plugins: [react()] }

  if (command === 'serve') {
    const { WEATHER_BACKEND_URL } = loadEnv(mode, process.cwd(), 'WEATHER_BACKEND_')
    if (WEATHER_BACKEND_URL !== undefined) process.env.WEATHER_BACKEND_URL ??= WEATHER_BACKEND_URL
  }

  return {
    plugins: [reactRouter()],
    optimizeDeps: { include: ['@react-pixel-ui/react', '@tanstack/react-query', 'axios', 'react-hook-form'] },
  }
})
