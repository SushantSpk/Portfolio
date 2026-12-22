import { useEffect, useMemo, useRef, useState } from 'react'
import { createProject, deleteProject, updateProject, uploadAsset } from '../api/adminApi.js'
import { getProjects } from '../api/portfolioApi.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { Field, Notice, Segmented, UploadButton } from '../components/AdminUi.jsx'
import { ProjectCard } from '../components/Projects.jsx'
import { emptyProject, formToProject, projectToForm } from '../utils/adminForms.js'
import { isImageUrl } from '../utils/links.js'
import { sortProjects } from '../utils/projects.js'

const filters = {
  all: () => true,
  featured: (project) => Boolean(project.is_featured),
  'no-image': (project) => !isImageUrl(project.image_url),
}

export default function AdminProjects() {
  const [projects, setProjects] = useState([])
  const [draft, setDraft] = useState(emptyProject)
  const [editingId, setEditingId] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [listError, setListError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const formRef = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => {
    let active = true

    async function loadInitialProjects() {
      try {
        const data = await getProjects()
        if (active) setProjects(data)
      } catch {
        if (active) setListError('Your projects could not be loaded. Check that the server is running, then reload the page.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInitialProjects()

    return () => {
      active = false
    }
  }, [])

  const filterOptions = useMemo(() => [
    ['all', 'All', projects.length],
    ['featured', 'Featured', projects.filter(filters.featured).length],
    ['no-image', 'No screenshot', projects.filter(filters['no-image']).length],
  ], [projects])

  // Same order and numbering as on the site.
  const visible = useMemo(() => {
    const search = query.trim().toLowerCase()

    return sortProjects(projects)
      .map((project, index) => ({ project, number: index + 1 }))
      .filter(({ project }) => filters[filter](project))
      .filter(({ project }) => {
        if (!search) return true
        return [project.title, project.category, project.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search))
      })
  }, [filter, projects, query])

  // The card visitors would see if the form were saved now, in its place among the others.
  const preview = useMemo(() => {
    const project = {
      ...draft,
      id: editingId || 'new',
      title: draft.title || 'Project title',
      description: draft.description || 'What it does and who it is for.',
    }
    const ordered = sortProjects([...projects.filter((item) => item.id !== editingId), project])
    return { project, index: ordered.indexOf(project), total: ordered.length }
  }, [draft, editingId, projects])

  function openForm(nextDraft, nextId, message = '') {
    setDraft(nextDraft)
    setEditingId(nextId)
    setStatus(message)
    setError('')
    formRef.current?.scrollIntoView({ block: 'start' })
    titleRef.current?.focus({ preventScroll: true })
  }

  const startNew = () => openForm(emptyProject, null)
  const edit = (project) => openForm(projectToForm(project), project.id)
  const duplicate = (project) => openForm(
    {
      ...projectToForm(project),
      title: `${project.title} copy`,
      is_featured: false,
      display_order: Number(project.display_order || 0) + 1,
    },
    null,
    `This is a copy of "${project.title}". It is not saved yet.`,
  )

  function updateField(event) {
    const { name, value, type, checked } = event.target
    setDraft((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  // Used after a change that already went through, so a failed refresh does not look like a failed save.
  async function reloadAfterChange() {
    try {
      setProjects(await getProjects())
      setListError('')
    } catch {
      setListError('The list could not be refreshed. Reload the page to see the latest.')
    }
  }

  async function uploadImage(file) {
    setUploading(true)
    setStatus('')
    setError('')

    try {
      const uploaded = await uploadAsset(file, 'projects')
      setDraft((current) => ({ ...current, image_url: uploaded.publicUrl }))
      setStatus('Screenshot uploaded. Save the project to publish it.')
    } catch (uploadError) {
      setError(uploadError.response?.data?.error || 'The screenshot could not be uploaded.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setStatus('')

    try {
      const payload = formToProject(draft)
      if (editingId) await updateProject(editingId, payload)
      else await createProject(payload)

      setStatus(editingId ? `Saved "${payload.title}".` : `Added "${payload.title}".`)
      setDraft(emptyProject)
      setEditingId(null)
      await reloadAfterChange()
    } catch (saveError) {
      setError(saveError.response?.data?.error || 'The project could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(project) {
    if (!window.confirm(`Delete "${project.title}" from your portfolio? This cannot be undone.`)) return

    setError('')
    setStatus('')
    setSaving(true)

    try {
      await deleteProject(project.id)
      if (editingId === project.id) {
        setEditingId(null)
        setDraft(emptyProject)
      }
      setStatus(`Deleted "${project.title}".`)
      await reloadAfterChange()
    } catch (deleteError) {
      setError(deleteError.response?.data?.error || 'The project could not be deleted.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout
      title="Projects"
      actions={<button className="btn btn-primary btn-sm" type="button" onClick={startNew}>New project</button>}
    >
      <div className="editor">
        <section className="panel" aria-label="Your projects">
          <div className="admin-tools">
            <input
              className="admin-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
            />
            <Segmented label="Show projects" options={filterOptions} value={filter} onChange={setFilter} />
          </div>

          {listError && <Notice tone="error">{listError}</Notice>}
          <ul className="project-list">
            {visible.map(({ project, number }) => (
              <li className={`project-row${editingId === project.id ? ' is-active' : ''}`} key={project.id}>
                <span className="project-thumb" data-empty={!isImageUrl(project.image_url) || undefined}>
                  {isImageUrl(project.image_url)
                    ? <img src={project.image_url} alt="" loading="lazy" />
                    : String(number).padStart(2, '0')}
                </span>
                <div className="project-row-text">
                  <strong>{project.title}</strong>
                  <span>
                    {project.category || 'No category'}
                    {project.is_featured && <em>Featured</em>}
                  </span>
                </div>
                <div className="project-row-actions">
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => edit(project)}>
                    Edit<span className="sr-only"> {project.title}</span>
                  </button>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => duplicate(project)}>
                    Copy<span className="sr-only"> {project.title}</span>
                  </button>
                  <button className="btn btn-ghost btn-sm btn-danger" type="button" onClick={() => remove(project)} disabled={saving}>
                    Delete<span className="sr-only"> {project.title}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {loading && <p className="admin-empty">Loading projects...</p>}
          {!loading && !listError && visible.length === 0 && (
            <p className="admin-empty">
              {projects.length === 0 ? 'No projects yet. Add your first one with the form.' : 'No projects match.'}
            </p>
          )}
        </section>

        <div className="editor-side">
          <form className="panel admin-form" onSubmit={handleSubmit} ref={formRef} aria-labelledby="project-form-title">
            <div className="panel-head">
              <h2 id="project-form-title">{editingId ? 'Edit project' : 'New project'}</h2>
              {editingId && <button className="btn btn-ghost btn-sm" type="button" onClick={startNew}>Cancel</button>}
            </div>

            <div className="admin-field-row">
              <Field label="Title"><input name="title" value={draft.title} onChange={updateField} ref={titleRef} required minLength={2} maxLength={140} /></Field>
              <Field label="Category"><input name="category" value={draft.category} onChange={updateField} maxLength={80} placeholder="Operations, AI, Platform" /></Field>
            </div>
            <Field label="Description"><textarea name="description" value={draft.description} onChange={updateField} rows="4" maxLength={1200} /></Field>
            <Field label="Built with" hint="Separate tools with commas."><input name="tech_stack" value={draft.tech_stack} onChange={updateField} placeholder="React, Node.js, PostgreSQL" /></Field>

            <fieldset className="admin-group">
              <legend>Screenshot</legend>
              <div className="admin-image-row">
                <UploadButton onFile={uploadImage} disabled={uploading}>{uploading ? 'Uploading...' : draft.image_url ? 'Replace' : 'Upload'}</UploadButton>
                {draft.image_url && (
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setDraft((current) => ({ ...current, image_url: '' }))}>Remove</button>
                )}
              </div>
              <p className="admin-hint">JPG, PNG or WebP, up to 5 MB. It is resized and converted for you.</p>
              <details className="admin-more">
                <summary>Use an image address instead</summary>
                <Field label="Image address"><input name="image_url" value={draft.image_url} onChange={updateField} placeholder="https://" /></Field>
              </details>
            </fieldset>

            <fieldset className="admin-group">
              <legend>Links</legend>
              <div className="admin-field-row">
                <Field label="Live site"><input name="live_url" value={draft.live_url} onChange={updateField} inputMode="url" placeholder="https://" /></Field>
                <Field label="Case study"><input name="case_study_url" value={draft.case_study_url} onChange={updateField} inputMode="url" placeholder="https://" /></Field>
              </div>
              <Field label="Source code" hint="Only full https:// links appear on your site.">
                <input name="github_url" value={draft.github_url} onChange={updateField} inputMode="url" placeholder="https://github.com/" />
              </Field>
            </fieldset>

            <fieldset className="admin-group">
              <legend>Position</legend>
              <div className="admin-field-row">
                <Field label="Order" hint="Lower numbers come first."><input name="display_order" type="number" min="0" max="999" value={draft.display_order} onChange={updateField} /></Field>
                <label className="admin-check">
                  <input name="is_featured" type="checkbox" checked={draft.is_featured} onChange={updateField} />
                  Show first (featured)
                </label>
              </div>
            </fieldset>

            <div className="admin-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving || uploading}>
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add project'}
              </button>
            </div>
            {status && <Notice>{status}</Notice>}
            {error && <Notice tone="error">{error}</Notice>}
          </form>

          <section className="admin-preview" aria-labelledby="project-preview-title">
            <h2 className="label" id="project-preview-title">On your site</h2>
            <ProjectCard project={preview.project} index={preview.index} total={preview.total} />
          </section>
        </div>
      </div>
    </AdminLayout>
  )
}
