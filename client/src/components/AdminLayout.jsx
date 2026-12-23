import { Link, NavLink, useNavigate } from 'react-router-dom'
import { fallbackProfile } from '../data/fallbackData.js'
import useAdminSessionTimeout, { clearAdminSessionStarted } from '../hooks/useAdminSessionTimeout.js'
import { supabase } from '../lib/supabaseClient.js'
import { initialsOf } from '../utils/links.js'
import { ArrowUpRightIcon, DashboardIcon, EmailIcon, ProfileIcon, ProjectsIcon, SignOutIcon } from './Icons.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const navItems = [
  ['/admin', 'Dashboard', DashboardIcon],
  ['/admin/projects', 'Projects', ProjectsIcon],
  ['/admin/messages', 'Messages', EmailIcon],
  ['/admin/profile', 'Profile', ProfileIcon],
]

// Frame around every admin page. `actions` sits next to the page title.
export default function AdminLayout({ title, actions, children }) {
  const navigate = useNavigate()
  const session = useAdminSessionTimeout({ enforce: false })

  async function signOut() {
    clearAdminSessionStarted()
    await supabase.auth.signOut()
    navigate('/admin/login')
  }

  return (
    <div className="admin">
      <header className="admin-side">
        <Link className="admin-brand" to="/admin">
          <span className="brand-mark" aria-hidden="true">{initialsOf(fallbackProfile.full_name)}</span>
          Portfolio admin
        </Link>

        <nav className="admin-nav" aria-label="Admin pages">
          {navItems.map(([to, label, Icon]) => (
            <NavLink to={to} end={to === '/admin'} key={to}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-side-foot">
          <p className={`admin-session${session.expiringSoon ? ' is-expiring' : ''}`}>
            {session.expiringSoon ? 'Signing out in' : 'Signed in for another'} {session.label}
          </p>
          <div className="admin-side-actions">
            <Link className="btn btn-ghost btn-sm" to="/">
              View site
              <ArrowUpRightIcon />
            </Link>
            <ThemeToggle />
            <button className="icon-btn" type="button" onClick={signOut} aria-label="Sign out" title="Sign out">
              <SignOutIcon />
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-head">
          <h1>{title}</h1>
          {actions && <div className="admin-head-actions">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  )
}
