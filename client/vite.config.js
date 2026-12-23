import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { site } from './src/content/site.js'

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Fills the page title and description in index.html from src/content/site.js,
// so the dev server and the production build show the same text.
function siteMeta() {
  return {
    name: 'site-meta',
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_TITLE__', escapeHtml(site.title))
        .replaceAll('__SITE_DESCRIPTION__', escapeHtml(site.description))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), siteMeta()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: false,
  },
})
