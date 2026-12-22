import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site.js'
import { initialsOf, isExternalUrl } from '../utils/links.js'
import { ArrowUpRightIcon, CloseIcon, MenuIcon } from './Icons.jsx'
import RollLabel from './RollLabel.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const links = [
  ['work', 'Work'],
  ['about', 'About'],
  ['services', 'Services'],
  ['contact', 'Contact'],
]

const DESKTOP_QUERY = '(min-width: 901px)'

export default function Navbar({ profile }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('')
  const pillRef = useRef(null)
  const indicatorRef = useRef(null)
  const menuButtonRef = useRef(null)
  const firstMenuLinkRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the link of the section that crosses the middle of the screen.
  useEffect(() => {
    const targets = ['top', ...links.map(([id]) => id)].map((id) => document.getElementById(id)).filter(Boolean)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id === 'top' ? '' : entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  // Slide the pill behind the active link.
  useEffect(() => {
    const indicator = indicatorRef.current
    const link = active ? pillRef.current?.querySelector(`a[href="#${active}"]`) : null
    if (!indicator) return
    if (!link) {
      indicator.classList.remove('is-visible')
      return
    }
    indicator.style.setProperty('--x', `${link.offsetLeft}px`)
    indicator.style.setProperty('--w', `${link.offsetWidth}px`)
    indicator.classList.add('is-visible')
  }, [active])

  // While the full-screen menu is open: lock page scroll, keep focus inside it, close on Escape.
  useEffect(() => {
    if (!menuOpen) return undefined
    const behind = [document.getElementById('main'), document.querySelector('.footer')].filter(Boolean)
    behind.forEach((element) => { element.inert = true })
    document.documentElement.classList.add('menu-open')
    firstMenuLinkRef.current?.focus()

    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onResize)
    return () => {
      behind.forEach((element) => { element.inert = false })
      document.documentElement.classList.remove('menu-open')
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onResize)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="wrap nav-inner">
        <a href="#top" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">{initialsOf(profile.full_name)}</span>
          <span className="brand-name">{profile.full_name}</span>
        </a>
        <nav className="nav-pill" aria-label="Sections" ref={pillRef}>
          <span className="nav-indicator" ref={indicatorRef} aria-hidden="true" />
          {links.map(([id, label]) => (
            <a href={`#${id}`} key={id} aria-current={active === id ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <a href="#contact" className="btn btn-primary nav-cta">
            <RollLabel>Let&apos;s talk</RollLabel>
            <ArrowUpRightIcon />
          </a>
          <button
            ref={menuButtonRef}
            className="icon-btn nav-burger"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div className={`menu${menuOpen ? ' is-open' : ''}`} id="site-menu" inert={!menuOpen}>
        <nav className="menu-links" aria-label="Sections">
          {links.map(([id, label], index) => (
            <a
              href={`#${id}`}
              key={id}
              className="menu-link"
              style={{ '--i': index }}
              onClick={closeMenu}
              ref={index === 0 ? firstMenuLinkRef : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a href="#contact" className="btn btn-primary" onClick={closeMenu}>
            <RollLabel>Let&apos;s talk</RollLabel>
            <ArrowUpRightIcon />
          </a>
          {isExternalUrl(site.social.linkedin) && (
            <a className="text-link" href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
