import { MoonIcon, SunIcon } from './Icons.jsx'

// Must match the key read by the inline script in index.html.
const THEME_STORAGE_KEY = 'ss-theme'

// Switches between light and dark. Where the browser supports view transitions, the new
// theme spreads out in a circle from the button that was pressed.
function switchTheme(event) {
  const root = document.documentElement
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'
  const apply = () => {
    root.setAttribute('data-theme', next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Private browsing can block storage; the theme still applies for this visit.
    }
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    apply()
    return
  }
  const box = event.currentTarget.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  root.style.setProperty('--vt-x', `${x}px`)
  root.style.setProperty('--vt-y', `${y}px`)
  root.style.setProperty('--vt-r', `${radius}px`)
  document.startViewTransition(apply)
}

export default function ThemeToggle() {
  return (
    <button className="icon-btn theme-toggle" type="button" onClick={switchTheme} aria-label="Switch between light and dark theme">
      <MoonIcon className="i-moon" />
      <SunIcon className="i-sun" />
    </button>
  )
}
