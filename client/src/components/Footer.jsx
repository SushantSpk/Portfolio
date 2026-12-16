import { site } from '../content/site.js'
import { isExternalUrl } from '../utils/links.js'

export default function Footer({ profile }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        {/* The year comes from the visitor's clock, so it may differ from the pre-rendered HTML. */}
        <p suppressHydrationWarning>&copy; {new Date().getFullYear()} {profile.full_name}</p>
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
    </footer>
  )
}
