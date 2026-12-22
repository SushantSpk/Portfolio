import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getAdminSession } from '../api/adminApi.js'
import { Field, Notice } from '../components/AdminUi.jsx'
import HeroName from '../components/HeroName.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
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
      setError('The sign-in service could not be reached. Check your connection and try again.')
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
          ? 'This account is not allowed to access the admin.'
          : 'Your password was accepted, but the server could not confirm admin access. Check that it is running.',
      )
      setLoading(false)
      return
    }

    markAdminSessionStarted()
    navigate('/admin')
  }

  return (
    <main className="admin-login" aria-labelledby="admin-login-title">
      <div className="admin-login-bar">
        <Link className="btn btn-ghost btn-sm" to="/">Back to site</Link>
        <ThemeToggle />
      </div>

      <HeroName id="admin-login-title" text="Sign in" />

      <form className="panel admin-form admin-login-form" onSubmit={handleSubmit}>
        {location.state?.reason === 'expired' && !error && (
          <Notice tone="warning">You were signed out after an hour. Sign in again to continue.</Notice>
        )}
        <Field label="Email">
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
        </Field>
        <Field label="Password">
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
        </Field>
        <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        {error && <Notice tone="error">{error}</Notice>}
      </form>
    </main>
  )
}
