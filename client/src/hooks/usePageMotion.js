import { useEffect } from 'react'

// Scroll-driven motion for the public page. Everything here is an enhancement: the pre-rendered
// HTML shows all content, and nothing runs for visitors who ask for reduced motion.

// Same condition as the sticky project cards in styles.css.
const STACK_QUERY = '(min-width: 900px) and (min-height: 700px)'
const clamp01 = (value) => Math.min(1, Math.max(0, value))

// Elements marked data-reveal fade or rise in as they scroll into view. Only elements still
// below the fold are hidden, so nothing that is already on screen flickers.
function revealOnScroll() {
  const items = [...document.querySelectorAll('[data-reveal]:not([data-reveal-state="shown"])')]
  const show = (element) => element.setAttribute('data-reveal-state', 'shown')

  const onEnter = (entries, observer) => {
    let order = 0
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.style.setProperty('--reveal-delay', `${Math.min(order, 4) * 90}ms`)
      order += 1
      show(entry.target)
      observer.unobserve(entry.target)
    }
  }
  // Content waits until it is a little way up the screen. The footer cannot scroll any higher than
  // the bottom edge, so there the wait would never end.
  const content = new IntersectionObserver(onEnter, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
  const pageEnd = new IntersectionObserver(onEnter, { threshold: 0.12 })

  const fold = window.innerHeight * 0.92
  for (const element of items) {
    if (element.getBoundingClientRect().top < fold) {
      show(element)
    } else {
      element.setAttribute('data-reveal-state', 'hidden')
      const observer = element.closest('.footer') ? pageEnd : content
      observer.observe(element)
    }
  }

  // This runs again when fresh content arrives. Elements still waiting keep their hidden state and
  // the next run picks them up, so they still get their entrance.
  return () => {
    content.disconnect()
    pageEnd.disconnect()
  }
}

// Writes scroll progress into CSS variables:
//   --progress on [data-scrub] elements (0 entering the screen, 1 leaving it),
//   --cover on stacked project cards (how far the next card has slid over this one).
function trackScroll() {
  const scrubs = [...document.querySelectorAll('[data-scrub]')]
  const cards = [...document.querySelectorAll('.work-card')]
  const stacked = window.matchMedia(STACK_QUERY)
  let frame = 0

  const update = () => {
    frame = 0
    const viewport = window.innerHeight
    // Read every position first, then write, so the browser lays the page out once per frame.
    const scrubRects = scrubs.map((element) => element.getBoundingClientRect())
    const cardRects = stacked.matches ? cards.map((card) => card.getBoundingClientRect()) : []

    scrubs.forEach((element, index) => {
      const rect = scrubRects[index]
      if (rect.bottom < -viewport || rect.top > viewport * 2) return
      const progress = clamp01((viewport * 0.85 - rect.top) / (rect.height + viewport * 0.4))
      element.style.setProperty('--progress', progress.toFixed(3))
    })
    cards.forEach((card, index) => {
      const next = cardRects[index + 1]
      const cover = next ? clamp01(1 - (next.top - cardRects[index].top) / cardRects[index].height) : 0
      card.style.setProperty('--cover', cover.toFixed(3))
    })
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update)
  }
  update()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  stacked.addEventListener('change', schedule)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    stacked.removeEventListener('change', schedule)
  }
}

// Endless CSS animations (rolling name, moving band) pause while they are off screen.
function pauseOffscreen() {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle('is-paused', !entry.isIntersecting)
  })
  document.querySelectorAll('[data-pause-offscreen]').forEach((element) => observer.observe(element))
  return () => observer.disconnect()
}

// `contentKey` changes when new content arrives, so new elements get the same treatment.
export default function usePageMotion(contentKey) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const cleanups = [revealOnScroll(), trackScroll(), pauseOffscreen()]
    return () => cleanups.forEach((cleanup) => cleanup())
  }, [contentKey])
}
