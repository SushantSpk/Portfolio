import portrait480 from '../assets/portrait/profile-480.webp'
import portrait960 from '../assets/portrait/profile-960.webp'
import { about } from '../content/site.js'
import { isImageUrl } from '../utils/links.js'

// Old profile rows may still point at the original 1.8 MB PNG (now kept only as the source
// image in src/assets/portrait/); the bundled WebP versions replace it.
const BUNDLED_PHOTO_PATH = '/assets/images/profile.png'
const PHOTO_SIZES = '(max-width: 640px) calc(100vw - 40px), 300px'

export default function About({ profile }) {
  const photoUrl = profile.profile_image_url
  const usesUploadedPhoto = isImageUrl(photoUrl) && photoUrl !== BUNDLED_PHOTO_PATH
  const alt = `Portrait of ${profile.full_name}`

  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap split">
        <h2 className="section-title" id="about-title">About</h2>
        <div className="about-grid">
          <div className="about-text">
            {about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <figure className="about-photo">
            {usesUploadedPhoto ? (
              <img src={photoUrl} alt={alt} width="960" height="960" loading="lazy" decoding="async" />
            ) : (
              <img
                src={portrait960}
                srcSet={`${portrait480} 480w, ${portrait960} 960w`}
                sizes={PHOTO_SIZES}
                alt={alt}
                width="960"
                height="960"
                loading="lazy"
                decoding="async"
              />
            )}
          </figure>
        </div>
      </div>
    </section>
  )
}
