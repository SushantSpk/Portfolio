const MINUTE = 60_000
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

// "just now", "5 minutes ago", "yesterday", then a short date once it is a week old.
export function formatWhen(value, now = Date.now()) {
  const time = Date.parse(value ?? '')
  if (Number.isNaN(time)) return ''

  // A clock that runs slightly ahead of this one should not produce "in 2 minutes".
  const minutes = Math.min(0, Math.round((time - now) / MINUTE))
  if (minutes === 0) return 'just now'
  if (minutes > -60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours > -24) return relative.format(hours, 'hour')
  const days = Math.round(hours / 24)
  if (days > -7) return relative.format(days, 'day')

  const sameYear = new Date(time).getFullYear() === new Date(now).getFullYear()
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(time)
}

export function formatDateTime(value) {
  const time = Date.parse(value ?? '')
  if (Number.isNaN(time)) return ''
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(time)
}
