import { about } from '../content/site.js'
import { profilePhoto } from '../utils/photo.js'
import Experience from './Experience.jsx'
import SplitText from './SplitText.jsx'

const PHOTO_SIZES = '(max-width: 900px) min(440px, calc(100vw - 40px)), 40vw'

export default function About({ profile }) {
  const photo = profilePhoto(profile)
  const [statement = '', ...paragraphs] = about.paragraphs
  const words = statement.split(/\s+/).filter(Boolean)

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="section-head">
          <h2 className="section-title" id="about-title" aria-label="About me" data-reveal="split">
            <SplitText text="About me" />
          </h2>
        </div>
        <div className="about-grid">
          <figure className="about-photo" data-reveal="up" data-scrub>
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes={photo.srcSet ? PHOTO_SIZES : undefined}
              alt={`Portrait of ${profile.full_name}`}
              width="960"
              height="960"
              loading="lazy"
              decoding="async"
            />
            {profile.location && <figcaption className="label">{profile.location}</figcaption>}
          </figure>
          <div className="about-body">
            {words.length > 0 && (
              // Each word brightens as the statement scrolls through the screen (see usePageMotion).
              <p className="statement" data-scrub style={{ '--n': words.length }}>
                {words.map((word, index) => (
                  <span className="scrub-word" style={{ '--w': index }} key={index}>{word} </span>
                ))}
              </p>
            )}
            {paragraphs.length > 0 && (
              <div className="about-text">
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            )}
            <Experience resumeUrl={profile.resume_url} />
          </div>
        </div>
      </div>
    </section>
  )
}
