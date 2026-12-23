// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { emptyProject, formToProject, profileToForm, projectToForm } from './adminForms.js'

describe('project form', () => {
  const row = {
    id: '7',
    title: 'Booking app',
    category: null,
    description: null,
    image_url: null,
    shot_label: null,
    tech_stack: ['React', 'Node.js'],
    live_url: 'https://example.com',
    case_study_url: null,
    github_url: null,
    display_order: 2,
    is_featured: true,
    created_at: '2026-01-01T00:00:00Z',
  }

  it('turns empty database columns into empty text', () => {
    const form = projectToForm(row)
    expect(Object.keys(form)).toEqual(Object.keys(emptyProject))
    expect(form).toMatchObject({ title: 'Booking app', category: '', image_url: '', tech_stack: 'React, Node.js', is_featured: true })
  })

  it('sends values the API accepts and leaves out columns the form does not show', () => {
    const payload = formToProject({ ...projectToForm(row), tech_stack: ' React ,, n8n', display_order: '4' })
    expect(payload.tech_stack).toEqual(['React', 'n8n'])
    expect(payload.display_order).toBe(4)
    expect(Object.values(payload)).not.toContain(null)
    expect(payload).not.toHaveProperty('shot_label')
    expect(payload).not.toHaveProperty('id')
  })
})

describe('profile form', () => {
  it('never holds null, even before a profile exists', () => {
    expect(profileToForm({ full_name: 'Test Person', resume_url: null, id: '1' })).toEqual({
      full_name: 'Test Person', role: '', bio: '', location: '', profile_image_url: '', resume_url: '', email: '',
    })
    expect(profileToForm(null).full_name).toBe('')
  })
})
