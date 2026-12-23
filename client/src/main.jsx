import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { trackPour } from './utils/pour.js'
import './fonts.css'
import './styles.css'

// Content the home page was pre-rendered with (written by scripts/prerender.mjs).
function readInitialData() {
  const element = document.getElementById('initial-data')
  if (!element) return undefined
  try {
    return JSON.parse(element.textContent)
  } catch {
    return undefined
  }
}

trackPour()

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App initialData={readInitialData()} />
    </BrowserRouter>
  </StrictMode>
)

if (container.firstElementChild && window.location.pathname === '/') {
  // The HTML is already on screen; React attaches to it instead of rendering it again.
  hydrateRoot(container, app)
} else {
  container.replaceChildren()
  createRoot(container).render(app)
}
