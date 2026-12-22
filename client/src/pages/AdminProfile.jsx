import { useEffect, useState } from 'react'
import { saveProfile, uploadAsset } from '../api/adminApi.js'
import { getProfile } from '../api/portfolioApi.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { Field, Notice, UploadButton } from '../components/AdminUi.jsx'
import HeroName from '../components/HeroName.jsx'
import { profileToForm } from '../utils/adminForms.js'
import { isExternalUrl } from '../utils/links.js'
import { profilePhoto } from '../utils/photo.js'

// Uploads are stored as small WebP files. Photos from before that are the original, heavy files.
const isOldUpload = (url) => isExternalUrl(url) && !/\.webp(\?|$)/i.test(url)

export default function AdminProfile() {
  const [profile, setProfile] = useState(() => profileToForm(null))
  // The form stays locked until the saved profile has loaded, so it can't be overwritten by accident.
  const [loadState, setLoadState] = useState('loading')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const data = await getProfile()
        if (!active) return
        setProfile(profileToForm(data))
        setLoadState('ready')
      } catch {
        if (active) setLoadState('failed')
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  function updateField(event) {
    const { name, value } = event.target
    setStatus('')
    setError('')
    setProfile((current) => ({ ...current, [name]: value }))
  }

  async function uploadImage(file) {
    setUploading(true)
    setStatus('')
    setError('')

    try {
      const uploaded = await uploadAsset(file, 'profile')
      setProfile((current) => ({ ...current, profile_image_url: uploaded.publicUrl }))
      setStatus('Photo uploaded. Save the profile to publish it.')
    } catch (uploadError) {
      setError(uploadError.response?.data?.error || 'The photo could not be uploaded.')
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
      setProfile(profileToForm(await saveProfile(profile)))
      setStatus('Saved. Your site shows the new details the next time it loads.')
    } catch (saveError) {
      setError(saveError.response?.data?.error || 'The profile could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const photo = profilePhoto(profile)

  return (
    <AdminLayout title="Profile">
      {loadState === 'failed' && (
        <Notice tone="error">Your profile could not be loaded. Check that the server is running, then reload the page.</Notice>
      )}

      <div className="editor">
        <form className="panel admin-form" onSubmit={handleSubmit} aria-label="Profile details">
          <fieldset className="admin-fieldset" disabled={loadState !== 'ready'}>
            <div className="admin-photo-row">
              <img src={photo.small} alt="Your current photo" width="96" height="96" />
              <div>
                <div className="admin-image-row">
                  <UploadButton onFile={uploadImage} disabled={uploading || loadState !== 'ready'}>
                    {uploading ? 'Uploading...' : 'Upload photo'}
                  </UploadButton>
                  {profile.profile_image_url && (
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => setProfile((current) => ({ ...current, profile_image_url: '' }))}>
                      Use built-in photo
                    </button>
                  )}
                </div>
                <p className="admin-hint">JPG, PNG or WebP, up to 5 MB. It is resized and converted for you.</p>
              </div>
            </div>
            {isOldUpload(profile.profile_image_url) && (
              <Notice tone="warning">This photo is stored at its original size, which slows your site down. Upload it again to fix that.</Notice>
            )}

            <div className="admin-field-row">
              <Field label="Full name"><input name="full_name" value={profile.full_name} onChange={updateField} required minLength={2} maxLength={120} /></Field>
              <Field label="Role"><input name="role" value={profile.role} onChange={updateField} maxLength={140} /></Field>
            </div>
            <Field label="Bio" hint="Shown under your name on the first screen."><textarea name="bio" value={profile.bio} onChange={updateField} rows="4" maxLength={2000} /></Field>
            <div className="admin-field-row">
              <Field label="Location"><input name="location" value={profile.location} onChange={updateField} maxLength={120} /></Field>
              <Field label="Email" hint="Shown in the contact section."><input name="email" type="email" value={profile.email} onChange={updateField} maxLength={140} /></Field>
            </div>
            <Field label="Résumé link" hint="Leave empty to hide it."><input name="resume_url" value={profile.resume_url} onChange={updateField} inputMode="url" placeholder="https://" /></Field>
            <details className="admin-more">
              <summary>Use a photo address instead</summary>
              <Field label="Photo address"><input name="profile_image_url" value={profile.profile_image_url} onChange={updateField} inputMode="url" placeholder="https://" /></Field>
            </details>

            <div className="admin-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving || uploading}>{saving ? 'Saving...' : 'Save profile'}</button>
            </div>
          </fieldset>
          {status && <Notice>{status}</Notice>}
          {error && <Notice tone="error">{error}</Notice>}
        </form>

        <section className="admin-preview admin-preview--sticky" aria-labelledby="profile-preview-title">
          <h2 className="label" id="profile-preview-title">On your site</h2>
          <div className="mini-hero">
            <HeroName as="p" text={profile.full_name || 'Your name'} />
            <p className="label">{profile.role || 'Your role'}</p>
            <div className="mini-hero-foot">
              <p>{profile.bio || 'Your bio appears here as you type.'}</p>
              <img src={photo.small} alt="" width="96" height="120" />
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
