import { useState } from 'react'
import { sendContactMessage } from '../api/portfolioApi.js'
import { contact, site } from '../content/site.js'
import { isExternalUrl } from '../utils/links.js'
import { EmailIcon, GitHubIcon, LinkedInIcon } from './Icons.jsx'

const initialForm = {
  name: '',
  email: '',
  company: '',
  message: '',
  website: '',
}

export default function Contact({ profile }) {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('sending')
    setError('')

    try {
      await sendContactMessage(form)
      setForm(initialForm)
      setStatus('sent')
    } catch (err) {
      setStatus('idle')
      setError(err.response?.data?.error || 'Your message could not be sent right now. Please email me instead.')
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="wrap split">
        <div className="split-head">
          <h2 className="section-title" id="contact-title">{contact.heading}</h2>
          <p className="contact-intro">{contact.intro}</p>
          <ul className="contact-links">
            {profile.email && (
              <li><a href={`mailto:${profile.email}`}><EmailIcon />{profile.email}</a></li>
            )}
            {isExternalUrl(site.social.linkedin) && (
              <li><a href={site.social.linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon />LinkedIn</a></li>
            )}
            {isExternalUrl(site.social.github) && (
              <li><a href={site.social.github} target="_blank" rel="noopener noreferrer"><GitHubIcon />GitHub</a></li>
            )}
          </ul>
        </div>

        <div className="contact-form-wrap">
          <form className="form" onSubmit={handleSubmit} hidden={status === 'sent'} aria-describedby="contact-feedback">
            <div className="form-row">
              <div className="field">
                <label htmlFor="cn">Name</label>
                <input id="cn" name="name" type="text" autoComplete="name" value={form.name} onChange={updateField} required minLength={2} maxLength={80} />
              </div>
              <div className="field">
                <label htmlFor="ce">Email</label>
                <input id="ce" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required maxLength={120} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="cc">Company <span className="opt">(optional)</span></label>
              <input id="cc" name="company" type="text" autoComplete="organization" value={form.company} onChange={updateField} maxLength={120} />
            </div>
            <div className="field">
              <label htmlFor="cm">What do you need help with?</label>
              <textarea id="cm" name="message" value={form.message} onChange={updateField} required minLength={10} maxLength={3000} />
            </div>
            {/* Spam trap: hidden from people and screen readers; the server silently drops messages that fill it. */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="cw">Website</label>
              <input id="cw" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={updateField} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send message'}
            </button>
          </form>
          <div id="contact-feedback" aria-live="polite">
            {error && <p className="form-error show">{error}</p>}
            {status === 'sent' && (
              <p className="form-success">Thanks, your message was sent. I&apos;ll reply to the address you gave.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
