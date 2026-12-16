import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getAdminSession } from '../api/adminApi.js'
import useAdminSessionTimeout, {
  clearAdminSessionStarted,
  getAdminSessionStarted,
  isAdminSessionExpired,
  markAdminSessionStarted,
} from '../hooks/useAdminSessionTimeout.js'
import { supabase } from '../lib/supabaseClient.js'

// The server decides who the admin is (ADMIN_EMAIL in server/.env). The browser only
// holds the Supabase session and asks GET /api/admin/session whether it is allowed in.
export default function ProtectedRoute({ children }) {
  const [state, setState] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useAdminSessionTimeout({ enabled: state.status === 'allowed', enforce: true })

  useEffect(() => {
    let active = true
    let latestRun = 0
    let approvedToken = null

    async function checkSession() {
      const run = ++latestRun
      const isCurrent = () => active && run === latestRun
      const { data } = await supabase.auth.getSession()
      const session = data.session

      if (!session) {
        clearAdminSessionStarted()
        if (isCurrent()) setState({ status: 'denied' })
        return
      }

      if (isAdminSessionExpired()) {
        clearAdminSessionStarted()
        await supabase.auth.signOut()
        if (isCurrent()) setState({ status: 'denied' })
        return
      }

      // Each new access token is checked once; token refreshes trigger a fresh check.
      if (session.access_token !== approvedToken) {
        try {
          await getAdminSession()
          approvedToken = session.access_token
        } catch (error) {
          const status = error.response?.status
          if (status === 401 || status === 403) {
            clearAdminSessionStarted()
            await supabase.auth.signOut()
            if (isCurrent()) setState({ status: 'denied' })
          } else if (isCurrent()) {
            setState({ status: 'unreachable' })
          }
          return
        }
      }

      if (!getAdminSessionStarted()) markAdminSessionStarted()
      if (isCurrent()) setState({ status: 'allowed' })
    }

    checkSession()

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      // Supabase advises against awaiting its own calls inside this callback, so run the check afterwards.
      setTimeout(checkSession, 0)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [attempt])

  if (state.status === 'loading') {
    return (
      <div className="admin-shell admin-guard-shell">
        <div className="admin-card glass admin-guard-card">
          <span className="admin-loader" aria-hidden="true" />
          Checking admin session...
        </div>
      </div>
    )
  }

  if (state.status === 'unreachable') {
    return (
      <div className="admin-shell admin-guard-shell">
        <div className="admin-card glass admin-guard-card" role="alert">
          <p>The API did not answer, so your admin session could not be checked.</p>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              setState({ status: 'loading' })
              setAttempt((value) => value + 1)
            }}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (state.status !== 'allowed') return <Navigate to="/admin/login" replace />

  return children
}
