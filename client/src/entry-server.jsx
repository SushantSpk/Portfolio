// Server-side entry used only at build time by scripts/prerender.mjs.
import { renderToString } from 'react-dom/server'
import PortfolioPage from './pages/PortfolioPage.jsx'

export { site } from './content/site.js'
export { fallbackProfile, fallbackProjects } from './data/fallbackData.js'

// Build-time settings, read the same way the browser bundle reads them.
export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
export const siteUrl = import.meta.env.VITE_SITE_URL || ''

export function render(initialData) {
  return renderToString(<PortfolioPage initialData={initialData} />)
}
