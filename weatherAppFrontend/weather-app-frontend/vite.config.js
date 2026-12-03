import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],

    server: {
      host: 'localhost',

      proxy: {
        '/api/activity-advisor': {
          target: 'https://api.openai.com',
          changeOrigin: true,
          secure: true,

          rewrite: () => '/v1/chat/completions',

          headers: {
            Authorization: `Bearer ${env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
        },
      },
    },
  }
})