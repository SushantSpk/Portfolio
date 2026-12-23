import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFollower } from './follow.js'

beforeEach(() => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] }))
afterEach(() => vi.useRealTimers())

describe('createFollower', () => {
  it('eases toward the target, lands on it exactly and then rests', () => {
    const seen = []
    const follower = createFollower({ x: 0 }, ({ x }) => seen.push(x), 0.2)
    follower.to({ x: 10 })

    vi.advanceTimersByTime(100)
    expect(seen.at(-1)).toBeGreaterThan(0)
    expect(seen.at(-1)).toBeLessThan(10)
    vi.advanceTimersByTime(3000)
    expect(seen.at(-1)).toBe(10)
    expect([...seen].sort((a, b) => a - b)).toEqual(seen)

    const frames = seen.length
    vi.advanceTimersByTime(1000)
    expect(seen).toHaveLength(frames)
  })

  it('can change direction midway and be stopped', () => {
    let x = 0
    const follower = createFollower({ x: 0 }, (now) => { x = now.x }, 0.2)
    follower.to({ x: 10 })
    vi.advanceTimersByTime(100)
    follower.to({ x: 0 })
    vi.advanceTimersByTime(3000)
    expect(x).toBe(0)

    follower.to({ x: 10 })
    vi.advanceTimersByTime(50)
    follower.stop()
    const stoppedAt = x
    vi.advanceTimersByTime(1000)
    expect(x).toBe(stoppedAt)
  })
})
