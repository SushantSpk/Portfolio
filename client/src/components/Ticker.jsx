import { disciplines } from '../content/site.js'

// Moving band of disciplines under the first screen. Decorative: the services section lists the
// same work in full, so CSS draws the text from data-text and it is not repeated in the page.
// Two identical halves make the loop seamless.
export default function Ticker() {
  if (disciplines.length === 0) return null
  const text = [...disciplines, ...disciplines].map((label) => `${label} • `).join('')

  return (
    <div className="ticker-wrap" aria-hidden="true" data-pause-offscreen>
      <div className="ticker">
        <div className="ticker-track">
          <span data-text={text} />
          <span data-text={text} />
        </div>
      </div>
    </div>
  )
}
