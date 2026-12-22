import { projectTags } from './projects.js'

export const emptyProject = {
  title: '',
  category: '',
  description: '',
  image_url: '',
  tech_stack: '',
  live_url: '',
  case_study_url: '',
  github_url: '',
  display_order: 0,
  is_featured: false,
}

const profileFields = ['full_name', 'role', 'bio', 'location', 'profile_image_url', 'resume_url', 'email']

// Database rows can hold null in optional columns. The API rejects null on the way back in,
// so forms always work with empty text instead. Columns the form does not show are left out,
// which makes the API keep their current value.
export function projectToForm(project) {
  const form = Object.fromEntries(
    Object.entries(emptyProject).map(([key, empty]) => [key, project[key] ?? empty]),
  )
  return { ...form, tech_stack: projectTags(project.tech_stack).join(', ') }
}

export function formToProject(form) {
  return {
    ...form,
    tech_stack: projectTags(form.tech_stack),
    display_order: Number(form.display_order) || 0,
  }
}

export function profileToForm(profile) {
  return Object.fromEntries(profileFields.map((key) => [key, profile?.[key] ?? '']))
}
