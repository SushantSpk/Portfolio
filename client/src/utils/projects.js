import { isExternalUrl } from './links.js'

// Featured project first, then the order set in the admin dashboard.
export function sortProjects(projects) {
  return [...projects].sort((a, b) => {
    if (Boolean(a.is_featured) !== Boolean(b.is_featured)) return a.is_featured ? -1 : 1
    return (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
  })
}

// The database stores a text array; older rows or hand-edited data may hold a comma-separated string.
export function projectTags(techStack) {
  const tags = Array.isArray(techStack) ? techStack : String(techStack ?? '').split(',')
  return tags.map((tag) => String(tag).trim()).filter(Boolean)
}

// Only links that lead somewhere real; "#contact"-style placeholders are dropped.
export function projectLinks(project) {
  return [
    ['Live site', project.live_url],
    ['Case study', project.case_study_url],
    ['Source code', project.github_url],
  ].filter(([, url]) => isExternalUrl(url))
}
