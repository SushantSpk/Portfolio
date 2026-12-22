import { describe, expect, it } from 'vitest'
import { formatDateTime, formatWhen } from './dates.js'

const now = Date.parse('2026-12-22T12:00:00Z')
const ago = (minutes) => new Date(now - minutes * 60_000).toISOString()

describe('formatWhen', () => {
  it('describes recent times in words', () => {
    expect(formatWhen(ago(0), now)).toBe('just now')
    expect(formatWhen(ago(5), now)).toBe('5 minutes ago')
    expect(formatWhen(ago(120), now)).toBe('2 hours ago')
    expect(formatWhen(ago(60 * 24), now)).toBe('yesterday')
    expect(formatWhen(ago(60 * 24 * 3), now)).toBe('3 days ago')
  })

  it('switches to a date after a week and adds the year for older ones', () => {
    expect(formatWhen('2026-11-02T12:00:00Z', now)).toBe('Nov 2')
    expect(formatWhen('2025-11-02T12:00:00Z', now)).toBe('Nov 2, 2025')
  })

  it('never talks about the future and ignores missing dates', () => {
    expect(formatWhen(ago(-3), now)).toBe('just now')
    expect(formatWhen(null, now)).toBe('')
    expect(formatDateTime('not a date')).toBe('')
  })
})
