// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { projectLinks, projectTags, sortProjects } from './projects.js'

describe('sortProjects', () => {
  it('puts the featured project first, then follows the display order', () => {
    const projects = [
      { id: 'c', display_order: 3 },
      { id: 'b', display_order: 2, is_featured: true },
      { id: 'a', display_order: 1 },
    ]
    expect(sortProjects(projects).map((project) => project.id)).toEqual(['b', 'a', 'c'])
    expect(projects.map((project) => project.id)).toEqual(['c', 'b', 'a'])
  })
})

describe('projectTags', () => {
  it('accepts a list or comma-separated text and drops blanks', () => {
    expect(projectTags(['React', ' Node.js ', ''])).toEqual(['React', 'Node.js'])
    expect(projectTags('React, Node.js,,')).toEqual(['React', 'Node.js'])
    expect(projectTags(null)).toEqual([])
  })
})

describe('projectLinks', () => {
  it('keeps real links and drops placeholders', () => {
    const project = { live_url: 'https://example.com', case_study_url: '#contact', github_url: '' }
    expect(projectLinks(project)).toEqual([['Live site', 'https://example.com']])
  })
})
