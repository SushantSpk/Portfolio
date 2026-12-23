// Public API calls use fetch so the public bundle doesn't ship axios (admin calls still use it).
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options)
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    // Same shape as an axios error, so callers can keep reading err.response.data.error.
    const error = new Error(data?.error || `Request failed with status ${response.status}`)
    error.response = { status: response.status, data }
    throw error
  }

  return data
}

export function getProfile() {
  return request('/api/profile')
}

export function getProjects() {
  return request('/api/projects')
}

export function sendContactMessage(payload) {
  return request('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
