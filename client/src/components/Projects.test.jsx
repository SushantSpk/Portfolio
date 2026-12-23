import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Projects from './Projects.jsx'

const projects = [
  {
    id: '2',
    title: 'Second project',
    category: 'AI',
    description: 'Shown second.',
    tech_stack: ['n8n', 'Python'],
    display_order: 2,
    live_url: 'https://example.com',
    case_study_url: '#contact',
    github_url: '',
    image_url: 'javascript:alert(1)',
  },
  {
    id: '1',
    title: 'First project',
    category: 'Operations',
    description: 'Shown first.',
    tech_stack: 'React, Node.js',
    display_order: 1,
    image_url: '/screenshots/first.webp',
  },
]

describe('Projects', () => {
  it('lists projects in display order with their tags', () => {
    render(<Projects projects={projects} />)
    const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(titles).toEqual(['First project', 'Second project'])
    expect(screen.getByText('Node.js')).toBeTruthy()
  })

  it('links only to real pages, in a new tab', () => {
    render(<Projects projects={projects} />)
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('https://example.com')
    expect(links[0].getAttribute('target')).toBe('_blank')
    expect(links[0].getAttribute('rel')).toContain('noopener')
    expect(links[0].textContent).toContain('Second project')
  })

  it('shows screenshots only from safe addresses', () => {
    render(<Projects projects={projects} />)
    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(1)
    expect(images[0].getAttribute('src')).toBe('/screenshots/first.webp')
  })
})
