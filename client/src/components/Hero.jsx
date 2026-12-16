import { hero } from '../content/site.js'

export default function Hero({ profile }) {
  const note = [profile.location, hero.availability].filter(Boolean).join(' · ')

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap">
        <h1 className="hero-title" id="hero-title">
          {profile.full_name}{' '}
          {profile.role && <span className="hero-role">{profile.role}</span>}
        </h1>
        {profile.bio && <p className="hero-lead">{profile.bio}</p>}
        <div className="hero-actions">
          <a href="#work" className="btn btn-primary">See selected work</a>
          <a href="#contact" className="btn btn-ghost">Get in touch</a>
        </div>
        {note && <p className="hero-note">{note}</p>}
      </div>
    </section>
  )
}
