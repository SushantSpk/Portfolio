// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { fallbackProfile, fallbackProjects, render } from './entry-server.jsx'

describe('pre-rendering', () => {
  it('renders the whole page to HTML outside the browser', () => {
    const html = render({ profile: { ...fallbackProfile, email: '' }, projects: fallbackProjects })
    expect(html).toContain(fallbackProfile.full_name)
    for (const project of fallbackProjects) expect(html).toContain(project.title)
    expect(html).toContain('id="contact"')
  })

  it('leaves the email address out of the HTML when it is blank', () => {
    const html = render({ profile: { ...fallbackProfile, email: '' }, projects: fallbackProjects })
    expect(html).not.toContain('mailto:')
  })
})
