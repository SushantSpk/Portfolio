import { UploadIcon } from './Icons.jsx'

// Small building blocks shared by the admin pages.

export function Field({ label, hint, children }) {
  return (
    <div className="admin-field">
      <label>
        <span className="admin-field-label">{label}</span>
        {children}
      </label>
      {hint && <p className="admin-hint">{hint}</p>}
    </div>
  )
}

// Result of an action or a problem to fix. Screen readers announce it as it appears.
export function Notice({ tone = 'ok', children }) {
  return (
    <p className={`admin-notice admin-notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

// A row of options where one is active. Each option is [value, label, optional count].
export function Segmented({ label, options, value, onChange, disabled = false }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([id, text, count]) => (
        <button type="button" key={id} aria-pressed={value === id} disabled={disabled} onClick={() => onChange(id)}>
          {text}
          {count !== undefined && <span className="segmented-count">{count}</span>}
        </button>
      ))}
    </div>
  )
}

// File picker that looks like the other buttons. The accepted types match server/middleware/upload.js.
export function UploadButton({ children, onFile, disabled = false }) {
  function handleChange(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // so picking the same file again still counts as a change
    if (file) onFile(file)
  }

  return (
    <label className={`btn btn-ghost btn-sm admin-upload${disabled ? ' is-disabled' : ''}`}>
      <UploadIcon />
      {children}
      <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChange} disabled={disabled} />
    </label>
  )
}
