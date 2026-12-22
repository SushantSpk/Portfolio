import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMessages } from '../api/messageApi.js'
import { getProjects } from '../api/portfolioApi.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { Notice } from '../components/AdminUi.jsx'
import { formatWhen } from '../utils/dates.js'
import { isImageUrl } from '../utils/links.js'

const LATEST_COUNT = 5

export default function AdminDashboard() {
  // null means "not loaded", so a failed request never shows up as a zero.
  const [projects, setProjects] = useState(null)
  const [messages, setMessages] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      const [projectsResult, messagesResult] = await Promise.allSettled([getProjects(), getMessages()])
      if (!active) return
      if (projectsResult.status === 'fulfilled') setProjects(projectsResult.value)
      if (messagesResult.status === 'fulfilled') setMessages(messagesResult.value)
      const failed = [
        projectsResult.status === 'rejected' && 'projects',
        messagesResult.status === 'rejected' && 'messages',
      ].filter(Boolean)
      if (failed.length > 0) setError(`Your ${failed.join(' and ')} could not be loaded. Check that the server is running, then reload the page.`)
      setLoading(false)
    }

    load()

    return () => {
      active = false
    }
  }, [])

  const unread = messages?.filter((message) => message.status === 'unread').length
  const replied = messages?.filter((message) => message.status === 'replied').length
  const withoutScreenshot = projects?.filter((project) => !isImageUrl(project.image_url)).length

  return (
    <AdminLayout title="Dashboard">
      {error && <Notice tone="error">{error}</Notice>}

      <div className="stat-grid">
        <Stat to="/admin/messages" label="Unread messages" value={unread} loading={loading} tone={unread > 0 ? 'accent' : undefined}>
          {unread > 0 ? 'Waiting for you' : 'All caught up'}
        </Stat>
        <Stat to="/admin/messages" label="All messages" value={messages?.length} loading={loading}>
          {replied} replied
        </Stat>
        <Stat to="/admin/projects" label="Projects" value={projects?.length} loading={loading} tone="accent-2">
          {withoutScreenshot > 0 ? `${withoutScreenshot} without a screenshot` : 'All have screenshots'}
        </Stat>
      </div>

      <section className="panel" aria-labelledby="latest-title">
        <div className="panel-head">
          <h2 id="latest-title">Latest messages</h2>
          <Link className="text-link" to="/admin/messages">Open inbox</Link>
        </div>
        {loading && <p className="admin-empty">Loading messages...</p>}
        {messages?.length === 0 && <p className="admin-empty">No messages yet. Anything sent through your contact form appears here.</p>}
        {messages?.length > 0 && (
          <ul className="latest-list">
            {messages.slice(0, LATEST_COUNT).map((message) => (
              <li key={message.id}>
                <Link to="/admin/messages" state={{ messageId: message.id }}>
                  <span className="latest-top">
                    {message.status === 'unread' && <span className="unread-dot"><span className="sr-only">Unread: </span></span>}
                    <strong>{message.name}</strong>
                    {message.company && <span className="latest-company">{message.company}</span>}
                    <time dateTime={message.created_at}>{formatWhen(message.created_at)}</time>
                  </span>
                  <span className="latest-text">{message.message}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminLayout>
  )
}

function Stat({ to, label, value, loading, tone, children }) {
  const ready = value !== undefined && value !== null

  return (
    <Link className="stat" to={to} data-tone={tone}>
      <span className="label">{label}</span>
      <strong>{ready ? value : '–'}</strong>
      <span className="stat-note">{ready ? children : loading ? 'Loading...' : 'Not available'}</span>
    </Link>
  )
}
