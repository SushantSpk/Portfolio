import { useRef } from 'react'
import { site } from '../content/site.js'
import useStretchingName from '../hooks/useStretchingName.js'
import { isExternalUrl } from '../utils/links.js'
import SplitText from './SplitText.jsx'

export default function Footer({ profile }) {
  const name = String(profile.full_name ?? '')
  const markRef = useRef(null)
  useStretchingName(markRef, name)

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          {/* The year comes from the visitor's clock, so it may differ from the pre-rendered HTML. */}
          <p suppressHydrationWarning>&copy; {new Date().getFullYear()} {name}</p>
          <ul className="footer-links">
            {isExternalUrl(site.social.github) && (
              <li><a href={site.social.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            )}
            {isExternalUrl(site.social.linkedin) && (
              <li><a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            )}
            {profile.email && <li><a href={`mailto:${profile.email}`}>Email</a></li>}
            <li><a href="#top">Back to top</a></li>
          </ul>
        </div>
        {/* Large sign-off; decorative, the name is already in the line above. */}
        <p className="footer-mark" ref={markRef} aria-hidden="true" data-reveal="split" style={{ '--chars': Math.max([...name].length, 8) }}>
          <SplitText text={name} />
        </p>
      </div>
    </footer>
  )
}
