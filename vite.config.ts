import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Link previews need a full address for the image. Vercel provides the domain at build time.
  const domain = loadEnv(mode, process.cwd(), 'VERCEL_').VERCEL_PROJECT_PRODUCTION_URL
  return {
    plugins: [
      react(),
      tailwindcss(),
      { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', domain ? `https://${domain}` : '') },
    ],
  }
})
