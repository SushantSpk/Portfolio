import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getMessages, replyToMessage, updateMessageStatus } from '../api/messageApi.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { Field, Notice, Segmented } from '../components/AdminUi.jsx'
import { formatDateTime, formatWhen } from '../utils/dates.js'

const STATUSES = [
  ['unread', 'Unread'],
  ['read', 'Read'],
  ['replied', 'Replied'],
]
// Below this width the open message sits under the list, so opening one scrolls to it.
const STACKED_QUERY = '(max-width: 1100px)'

export default function AdminMessages() {
  const requestedId = useLocation().state?.messageId
  const [messages, setMessages] = useState([])
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  // One unsent reply per message, so text written for one person can never go to another.
  const [drafts, setDrafts] = useState({})
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [listError, setListError] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [marking, setMarking] = useState(false)
  const detailRef = useRef(null)

  useEffect(() => {
    let active = true

    async function loadInitialMessages() {
      try {
        const data = await getMessages()
        if (!active) return
        setMessages(data)
        setSelected(data.find((message) => message.id === requestedId) || data[0] || null)
      } catch {
        if (active) setListError('Your messages could not be loaded. Check that the server is running, then refresh.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInitialMessages()

    return () => {
      active = false
    }
  }, [requestedId])

  const filterOptions = useMemo(() => [
    ['all', 'All', messages.length],
    ...STATUSES.map(([id, label]) => [id, label, messages.filter((message) => message.status === id).length]),
  ], [messages])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()

    return messages
      .filter((message) => (filter === 'all' ? true : message.status === filter))
      .filter((message) => {
        if (!search) return true
        return [message.name, message.email, message.company, message.message]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search))
      })
  }, [filter, messages, query])

  const reply = selected ? drafts[selected.id] || '' : ''

  function writeReply(value) {
    setDrafts((current) => ({ ...current, [selected.id]: value }))
  }

  async function loadMessages(nextSelectedId = selected?.id) {
    const data = await getMessages()
    setMessages(data)
    setSelected(data.find((message) => message.id === nextSelectedId) || data[0] || null)
  }

  // Used after a change that already went through: a failed refresh must not look like the change
  // itself failed, or a reply could be sent twice.
  async function reloadAfterChange(id) {
    try {
      await loadMessages(id)
    } catch {
      setListError('The list could not be refreshed. Use Refresh to try again.')
    }
  }

  async function refreshMessages() {
    setLoading(true)
    setListError('')

    try {
      await loadMessages()
    } catch (refreshError) {
      setListError(refreshError.response?.data?.error || 'Messages could not be refreshed.')
    } finally {
      setLoading(false)
    }
  }

  function openMessage(message) {
    setSelected(message)
    setStatus('')
    setError('')
    if (window.matchMedia(STACKED_QUERY).matches) detailRef.current?.scrollIntoView({ block: 'start' })
  }

  async function mark(statusValue) {
    if (!selected || selected.status === statusValue) return
    setMarking(true)
    setError('')

    try {
      const updated = await updateMessageStatus(selected.id, statusValue)
      setSelected(updated)
      setStatus(`Marked as ${statusValue}.`)
      await reloadAfterChange(updated.id)
    } catch (markError) {
      setError(markError.response?.data?.error || 'The status could not be changed.')
    } finally {
      setMarking(false)
    }
  }

  async function sendReply(event) {
    event.preventDefault()
    if (!selected) return
    const { id, email } = selected

    setSending(true)
    setError('')
    setStatus('')

    try {
      await replyToMessage(id, reply)
      setDrafts((current) => ({ ...current, [id]: '' }))
      setStatus(`Reply sent to ${email}.`)
      await reloadAfterChange(id)
    } catch (sendError) {
      setError(sendError.response?.data?.error || 'The reply could not be sent. Check the Resend settings on the server.')
    } finally {
      setSending(false)
    }
  }

  return (
    <AdminLayout
      title="Messages"
      actions={(
        <button className="btn btn-ghost btn-sm" type="button" onClick={refreshMessages} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      )}
    >
      <div className="inbox">
        <section className="panel" aria-label="Inbox">
          <div className="admin-tools">
            <input
              className="admin-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search messages"
              aria-label="Search messages"
            />
            <Segmented label="Show messages" options={filterOptions} value={filter} onChange={setFilter} />
          </div>

          {listError && <Notice tone="error">{listError}</Notice>}
          <ul className="inbox-list">
            {filtered.map((message) => (
              <li key={message.id}>
                <button
                  className={`inbox-row${message.status === 'unread' ? ' is-unread' : ''}`}
                  type="button"
                  aria-current={selected?.id === message.id ? 'true' : undefined}
                  onClick={() => openMessage(message)}
                >
                  <span className="latest-top">
                    {message.status === 'unread' && <span className="unread-dot"><span className="sr-only">Unread: </span></span>}
                    <strong>{message.name}</strong>
                    <time dateTime={message.created_at}>{formatWhen(message.created_at)}</time>
                  </span>
                  <span className="latest-text">{message.message}</span>
                </button>
              </li>
            ))}
          </ul>
          {loading && messages.length === 0 && <p className="admin-empty">Loading messages...</p>}
          {!loading && !listError && filtered.length === 0 && (
            <p className="admin-empty">
              {messages.length === 0 ? 'No messages yet. Anything sent through your contact form appears here.' : 'No messages match.'}
            </p>
          )}
        </section>

        <section className="panel inbox-detail" aria-label="Open message" ref={detailRef}>
          {selected ? (
            <>
              <div className="inbox-from">
                <div>
                  <h2>{selected.name}</h2>
                  <p>
                    <a className="text-link" href={`mailto:${selected.email}`}>{selected.email}</a>
                    {selected.company && <span>{selected.company}</span>}
                    <time dateTime={selected.created_at}>{formatDateTime(selected.created_at)}</time>
                  </p>
                </div>
                <Segmented label="Status" options={STATUSES} value={selected.status} onChange={mark} disabled={marking} />
              </div>

              <p className="inbox-message">{selected.message}</p>

              <form className="admin-form" onSubmit={sendReply}>
                <Field label="Your reply" hint={`Sent as an email to ${selected.email}.`}>
                  <textarea
                    rows="7"
                    value={reply}
                    onChange={(event) => writeReply(event.target.value)}
                    placeholder={`Hi ${selected.name},`}
                    required
                    minLength={2}
                    maxLength={5000}
                  />
                </Field>
                <div className="admin-form-actions">
                  <button className="btn btn-primary" type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send reply'}</button>
                </div>
                {status && <Notice>{status}</Notice>}
                {error && <Notice tone="error">{error}</Notice>}
              </form>
            </>
          ) : (
            <p className="admin-empty">Choose a message to read it and reply.</p>
          )}
        </section>
      </div>
    </AdminLayout>
  )
}
