import { useEffect, useState } from 'react'
import { sendContactMessage } from '../api/portfolioApi.js'
import { contact, site } from '../content/site.js'
import { isExternalUrl } from '../utils/links.js'
import { ArrowUpRightIcon, CheckIcon, GitHubIcon, LinkedInIcon } from './Icons.jsx'
import SplitText from './SplitText.jsx'

const initialForm = {
  name: '',
  email: '',
  company: '',
  message: '',
  website: '',
}

// The progress ring stays at least this long, so a quick answer does not make the button flicker.
const MIN_SENDING_MS = 900
// How long the button shows its tick before it can be used again.
const SENT_MS = 4000
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function Contact({ profile }) {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('idle')
  const [thanked, setThanked] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status !== 'sent') return undefined
    const timer = setTimeout(() => setStatus('idle'), SENT_MS)
    return () => clearTimeout(timer)
  }, [status])

  async function handleSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    setError('')
    setThanked(false)

    try {
      await Promise.all([sendContactMessage(form), wait(MIN_SENDING_MS)])
      setForm(initialForm)
      setStatus('sent')
      setThanked(true)
    } catch (err) {
      setStatus('idle')
      setError(err.response?.data?.error || 'Your message could not be sent right now. Please email me instead.')
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 className="contact-title" id="contact-title" aria-label={contact.heading} data-reveal="split">
          <SplitText text={contact.heading} />
        </h2>

        <div className="contact-grid">
          <div className="contact-aside" data-reveal="up">
            <p className="contact-intro">{contact.intro}</p>
            {profile.email && (
              <a className="contact-email" href={`mailto:${profile.email}`}>
                {profile.email}
                <ArrowUpRightIcon />
              </a>
            )}
            <ul className="contact-links">
              {isExternalUrl(site.social.linkedin) && (
                <li>
                  <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
                    <LinkedInIcon />LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              )}
              {isExternalUrl(site.social.github) && (
                <li>
                  <a href={site.social.github} target="_blank" rel="noopener noreferrer">
                    <GitHubIcon />GitHub<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="contact-form-wrap" data-reveal="up">
            <form className="form" onSubmit={handleSubmit} aria-describedby="contact-feedback">
              <div className="form-row">
                <div className="field">
                  <label className="label" htmlFor="cn">Name</label>
                  <input id="cn" name="name" type="text" autoComplete="name" value={form.name} onChange={updateField} required minLength={2} maxLength={80} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="ce">Email</label>
                  <input id="ce" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required maxLength={120} />
                </div>
              </div>
              <div className="field">
                <label className="label" htmlFor="cc">Company <span className="opt">(optional)</span></label>
                <input id="cc" name="company" type="text" autoComplete="organization" value={form.company} onChange={updateField} maxLength={120} />
              </div>
              <div className="field">
                <label className="label" htmlFor="cm">What do you need help with?</label>
                <textarea id="cm" name="message" value={form.message} onChange={updateField} required minLength={10} maxLength={3000} />
              </div>
              {/* Spam trap: hidden from people and screen readers; the server silently drops messages that fill it. */}
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="cw">Website</label>
                <input id="cw" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={updateField} />
              </div>
              <SendButton status={status} />
            </form>
            <div id="contact-feedback" aria-live="polite">
              {error && <p className="form-error show">{error}</p>}
              {thanked && (
                <p className="form-success">Thanks, your message was sent. I&apos;ll reply to the address you gave.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Closes into a progress ring while the message is on its way, then opens again with a tick.
// Only the text for the current state is exposed, so the button is always named correctly.
function SendButton({ status }) {
  return (
    <button type="submit" className="btn btn-primary btn-send" data-state={status} aria-disabled={status === 'sending'}>
      <span className="send-text" aria-hidden={status !== 'idle'}>
        Send message
        <ArrowUpRightIcon />
      </span>
      {status === 'sending' && <span className="sr-only">Sending...</span>}
      <svg className="send-ring" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
        <circle cx="28" cy="28" r="24" pathLength="1" />
      </svg>
      <span className="send-done" aria-hidden={status !== 'sent'}>
        <CheckIcon />
        Sent
      </span>
    </button>
  )
}
