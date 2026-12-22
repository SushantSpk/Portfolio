import { experience, hero } from '../content/site.js'
import { isExternalUrl } from '../utils/links.js'
import HeroName from './HeroName.jsx'
import HeroWheel from './HeroWheel.jsx'
import { ArrowDownIcon, ArrowUpRightIcon, PlusIcon } from './Icons.jsx'
import RollLabel from './RollLabel.jsx'

// The newest experience entry, when it is still running ("Present").
const current = experience.find((item) => /present/i.test(item.period))

export default function Hero({ profile, projects }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title" data-pause-offscreen>
      <div className="wrap hero-inner">
        <div className="hero-head label">
          <p>Hi, I&apos;m</p>
          <div className="hero-head-end">
            {profile.location && <p>{profile.location}</p>}
            {hero.availability && (
              <p className="status">
                <span className="status-dot" aria-hidden="true" />
                {hero.availability}
              </p>
            )}
          </div>
        </div>

        <HeroName id="hero-title" text={profile.full_name} />

        <div className="hero-meta label">
          <p>{profile.role}</p>
          <PlusIcon />
          {current ? (
            <p>
              {current.role} at{' '}
              {isExternalUrl(current.url) ? (
                <a className="text-link" href={current.url} target="_blank" rel="noopener noreferrer">
                  {current.organization}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                current.organization
              )}
            </p>
          ) : (
            <p />
          )}
        </div>

        <div className="hero-foot">
          {profile.bio ? <p className="hero-lead">{profile.bio}</p> : <span />}
          <div className="hero-actions">
            <a href="#work" className="btn btn-primary">
              <RollLabel>See my work</RollLabel>
              <ArrowDownIcon />
            </a>
            <a href="#contact" className="btn btn-ghost">
              <RollLabel>Let&apos;s talk</RollLabel>
              <ArrowUpRightIcon />
            </a>
          </div>
          <HeroWheel profile={profile} projects={projects} />
          <a href="#work" className="hero-badge" aria-label="Scroll to selected work">
            <svg className="badge-ring" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
              <defs>
                <path id="badge-circle" d="M 60,60 m -45,0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0" />
              </defs>
              <text>
                <textPath href="#badge-circle" textLength="282" lengthAdjust="spacing">
                  SCROLL TO EXPLORE · SELECTED WORK ·
                </textPath>
              </text>
            </svg>
            <span className="badge-arrow" aria-hidden="true"><ArrowDownIcon /></span>
          </a>
        </div>
      </div>
    </section>
  )
}
