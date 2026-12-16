import { experience } from '../content/site.js'
import { isExternalUrl } from '../utils/links.js'
import { ArrowUpRightIcon } from './Icons.jsx'

export default function Experience({ resumeUrl }) {
  if (experience.length === 0) return null
  const hasResume = isExternalUrl(resumeUrl)

  return (
    <section className="section" id="experience" aria-labelledby="experience-title">
      <div className="wrap split">
        <div className="split-head">
          <h2 className="section-title" id="experience-title">Experience</h2>
          {hasResume && (
            <a className="text-link" href={resumeUrl} target="_blank" rel="noopener noreferrer">
              View résumé
              <span className="sr-only"> (opens in a new tab)</span>
              <ArrowUpRightIcon />
            </a>
          )}
        </div>
        <ol className="timeline">
          {experience.map((item) => (
            <li className="timeline-item" key={`${item.period}-${item.role}`}>
              <p className="timeline-period">{item.period}</p>
              <div>
                <h3>{item.role}</h3>
                {item.organization && <p className="timeline-org">{item.organization}</p>}
                {item.summary && <p className="timeline-summary">{item.summary}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
