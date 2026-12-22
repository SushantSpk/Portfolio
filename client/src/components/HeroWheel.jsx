import { useEffect, useRef } from 'react'
import { disciplines } from '../content/site.js'
import { isImageUrl } from '../utils/links.js'
import { profilePhoto } from '../utils/photo.js'
import { sortProjects } from '../utils/projects.js'
import { PlusIcon } from './Icons.jsx'

// Card colours in turn, starting with the accent on the first card after the portrait.
const TONES = ['accent', 'ink', 'accent-2']
const MAX_CARDS = 14
// Each card's turn: it rests for HOLD_MS, then the wheel swings one step in SWING_MS.
const HOLD_MS = 1600
const SWING_MS = 1100
const SWING_EASING = 'cubic-bezier(0.6, -0.12, 0.25, 1.22)'
const START_DELAY_MS = 2600

// Length of the longest word, used to size card text so it never breaks mid-word.
const longestWord = (text) => Math.max(...String(text).split(/\s+/).map((word) => [...word].length), 3)

// The portrait first, then projects and disciplines in turn.
function buildCards(projects) {
  const work = sortProjects(projects).slice(0, 6).map((project, index) => ({
    type: 'project',
    key: `project-${project.id || project.title}`,
    number: String(index + 1).padStart(2, '0'),
    project,
  }))
  const skills = disciplines.map((label) => ({ type: 'discipline', key: `discipline-${label}`, label }))
  const cards = [{ type: 'photo', key: 'photo' }]
  for (let index = 0; index < Math.max(work.length, skills.length); index += 1) {
    if (work[index]) cards.push(work[index])
    if (skills[index]) cards.push(skills[index])
  }
  return cards.slice(0, MAX_CARDS)
}

// Keyframes for a full turn made of `count` steps: rest, then swing (with a little overshoot).
function swingFrames(count) {
  const step = 360 / count
  const share = HOLD_MS / (HOLD_MS + SWING_MS)
  const frames = []
  for (let index = 0; index < count; index += 1) {
    const angle = `${-index * step}deg`
    frames.push({ offset: index / count, rotate: angle, easing: 'linear' })
    frames.push({ offset: (index + share) / count, rotate: angle, easing: SWING_EASING })
  }
  frames.push({ offset: 1, rotate: '-360deg' })
  return frames
}

// Decorative: the same projects and services are listed in full further down the page.
export default function HeroWheel({ profile, projects }) {
  const wheelRef = useRef(null)
  const animationRef = useRef(null)
  const cards = buildCards(projects)
  const count = cards.length
  const step = 360 / count
  const photo = profilePhoto(profile)

  useEffect(() => {
    const wheel = wheelRef.current
    if (!wheel?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const animation = wheel.animate(swingFrames(count), {
      duration: count * (HOLD_MS + SWING_MS),
      delay: START_DELAY_MS,
      iterations: Infinity,
    })
    animationRef.current = animation

    // No need to keep turning while the first screen is scrolled away.
    const hero = wheel.closest('.hero')
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) animation.play()
      else animation.pause()
    })
    if (hero) observer.observe(hero)

    return () => {
      observer.disconnect()
      animation.cancel()
      animationRef.current = null
    }
  }, [count])

  // Holding the pointer over a card stops the wheel so it can be looked at.
  const pause = () => animationRef.current?.pause()
  const resume = () => animationRef.current?.play()

  return (
    <div className="hero-stage" aria-hidden="true">
      <div className="wheel-pivot">
        <div className="wheel" ref={wheelRef}>
          {cards.map((card, index) => {
            const angle = index * step > 180 ? index * step - 360 : index * step
            return (
              <div
                className="wheel-card"
                key={card.key}
                style={{ '--a': `${angle.toFixed(2)}deg`, '--k': Math.min(index, count - index) }}
                onPointerEnter={pause}
                onPointerLeave={resume}
              >
                <WheelFace card={card} tone={TONES[(index + 2) % TONES.length]} photo={photo} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Main text sits at the outer end of each card; the inner end is partly covered by the
// neighbouring cards and the round button.
function WheelFace({ card, tone, photo }) {
  if (card.type === 'photo') {
    return (
      <div className="wheel-face wheel-face--photo">
        {/* Low priority: the name and text above matter more on the first screen. */}
        <img src={photo.small} alt="" width="480" height="480" loading="lazy" fetchPriority="low" decoding="async" />
      </div>
    )
  }

  if (card.type === 'project') {
    const { project, number } = card
    const image = isImageUrl(project.image_url) ? project.image_url : ''
    return (
      <div className={`wheel-face${image ? ' wheel-face--image' : ''}`} data-tone={tone}>
        {image && <img src={image} alt="" loading="lazy" decoding="async" />}
        <span className="wheel-title">{project.title}</span>
        <span className="wheel-meta label">
          <span>{number}</span>
          {project.category && <span>{project.category}</span>}
        </span>
      </div>
    )
  }

  return (
    <div className="wheel-face" data-tone={tone}>
      <span className="wheel-word" style={{ '--len': longestWord(card.label) }}>{card.label}</span>
      <span className="wheel-meta">
        <PlusIcon />
      </span>
    </div>
  )
}
