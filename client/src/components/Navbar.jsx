import { useEffect, useRef, useState } from 'react'
import { initialsOf } from '../utils/links.js'
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from './Icons.jsx'

const links = [
  ['#work', 'Work'],
  ['#about', 'About'],
  ['#experience', 'Experience'],
  ['#skills', 'Skills'],
  ['#services', 'Services'],
]

// Must match the key read by the inline script in index.html.
const THEME_STORAGE_KEY = 'ss-theme'

function toggleTheme() {
  const root = document.documentElement
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'
  root.setAttribute('data-theme', next)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next)
  } catch {
    // Private browsing can block storage; the theme still applies for this visit.
  }
}

export default function Navbar({ profile }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const close = () => setMenuOpen(false)
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    const onPointer = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header ref={navRef} className={`nav${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-open' : ''}`}>
      <div className="wrap nav-inner">
        <a href="#top" className="brand">
          <span className="brand-mark" aria-hidden="true">{initialsOf(profile.full_name)}</span>
          <span className="brand-name">{profile.full_name}</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          {links.map(([href, label]) => (
            <a href={href} key={href}>{label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="icon-btn theme-toggle" type="button" onClick={toggleTheme} aria-label="Switch between light and dark theme">
            <MoonIcon className="i-moon" />
            <SunIcon className="i-sun" />
          </button>
          <a href="#contact" className="btn btn-primary nav-cta">Get in touch</a>
          <button
            className="icon-btn nav-burger"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <nav className="mobile-menu" id="mobile-menu" aria-label="Sections" hidden={!menuOpen}>
        {links.map(([href, label]) => (
          <a href={href} key={href} onClick={closeMenu}>{label}</a>
        ))}
        <a href="#contact" className="btn btn-primary" onClick={closeMenu}>Get in touch</a>
      </nav>
    </header>
  )
}
