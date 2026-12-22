import RollingText from './RollingText.jsx'

// Two lines of giant rolling letters over an upright accent block: the first word starts solid,
// the rest starts outlined. Used for the name on the home page and in the admin.
export default function HeroName({ text, id, as: Tag = 'h1' }) {
  const [first = '', ...rest] = String(text ?? '').trim().split(/\s+/)
  const last = rest.join(' ')
  const longestLine = Math.max([...first].length, [...last].length, 4)
  const lines = (
    <>
      <span className="hero-line"><RollingText text={first} /></span>
      {last && <span className="hero-line"><RollingText text={last} delay={0.35} inverse /></span>}
    </>
  )

  return (
    <Tag className="hero-name" id={id} style={{ '--chars': longestLine }}>
      <span className="sr-only">{text}</span>
      <span className="hero-panel" aria-hidden="true" />
      <span className="hero-lines" aria-hidden="true">{lines}</span>
      {/* The same letters again, clipped to the block, so they change colour where they cross it. */}
      <span className="hero-lines hero-lines--panel" aria-hidden="true">{lines}</span>
    </Tag>
  )
}
