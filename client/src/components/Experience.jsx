import { experience } from '../content/site.js'
import { isExternalUrl } from '../utils/links.js'
import { ArrowUpRightIcon } from './Icons.jsx'

// Shown inside the About section. Hidden when the list in site.js is empty.
export default function Experience({ resumeUrl }) {
  if (experience.length === 0) return null
  const hasResume = isExternalUrl(resumeUrl)

  return (
    <div className="experience" id="experience">
      <div className="section-head experience-head">
        <h3 className="sub-title label">Experience</h3>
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
          <li className="timeline-item" key={`${item.period}-${item.role}`} data-reveal="up">
            <p className="timeline-period">{item.period}</p>
            <div>
              <h4>{item.role}</h4>
              {item.organization && (
                <p className="timeline-org">
                  {isExternalUrl(item.url) ? (
                    <a className="text-link" href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.organization}
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ArrowUpRightIcon />
                    </a>
                  ) : (
                    item.organization
                  )}
                </p>
              )}
              {item.summary && <p className="timeline-summary">{item.summary}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
