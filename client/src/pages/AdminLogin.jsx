import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getAdminSession } from '../api/adminApi.js'
import { markAdminSessionStarted } from '../hooks/useAdminSessionTimeout.js'
import { supabase } from '../lib/supabaseClient.js'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (authError) {
        setError(authError.message)
        setLoading(false)
        return
      }
    } catch {
      setError('Could not reach Supabase Auth. Please check your connection and environment setup.')
      setLoading(false)
      return
    }

    // Signing in only proves the password. The API decides whether this account is the admin.
    try {
      await getAdminSession()
    } catch (err) {
      const status = err.response?.status
      await supabase.auth.signOut()
      setError(
        status === 401 || status === 403
          ? 'This account is not allowed to access the admin dashboard.'
          : 'Signed in, but the API could not confirm admin access. Check that the server is running.',
      )
      setLoading(false)
      return
    }

    markAdminSessionStarted()
    navigate('/admin')
  }

  return (
    <main className="admin-shell login-shell">
      <section className="login-panel glass" aria-labelledby="admin-login-title">
        <div className="login-orb" />
        <div className="login-copy">
          <span className="admin-kicker">Secure admin access</span>
          <h1 id="admin-login-title">Portfolio Command Center</h1>
          <p>Manage profile details, projects, uploads, and messages from one protected CMS workspace.</p>
          <div className="login-security">
            <span>Supabase Auth</span>
            <span>Server-checked access</span>
            <span>60 min session</span>
          </div>
        </div>
        <form className="admin-form login-form" onSubmit={handleSubmit}>
          <div>
            <span className="eyebrow">Admin Login</span>
            <h2>Welcome back</h2>
          </div>
          {location.state?.reason === 'expired' && (
            <p className="admin-alert warning" aria-live="polite">Your protected admin session expired. Please sign in again.</p>
          )}
          <label className="admin-field">
            <span>Email</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
          </label>
          <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Verifying access...' : 'Enter CMS'}</button>
          {error && <p className="form-error show" aria-live="polite">{error}</p>}
        </form>
      </section>
    </main>
  )
}
