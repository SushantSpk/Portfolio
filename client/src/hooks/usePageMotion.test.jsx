import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import usePageMotion from './usePageMotion.js'

const observers = []

beforeEach(() => {
  observers.length = 0
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) {
      this.callback = callback
      this.watched = new Set()
      observers.push(this)
    }
    observe(element) { this.watched.add(element) }
    unobserve(element) { this.watched.delete(element) }
    disconnect() { this.watched.clear() }
  })
})

function Page({ content }) {
  usePageMotion(content)
  return <p data-reveal="up">Below the fold</p>
}

describe('usePageMotion', () => {
  it('keeps the entrance of elements further down when fresh content arrives', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 5000, bottom: 5100, height: 100 })
    const { container, rerender } = render(<Page content={['built with the page']} />)
    const element = container.querySelector('[data-reveal]')
    expect(element.dataset.revealState).toBe('hidden')

    rerender(<Page content={['loaded from the API']} />)
    expect(element.dataset.revealState).toBe('hidden')

    const watcher = observers.findLast((observer) => observer.watched.has(element))
    act(() => watcher.callback([{ isIntersecting: true, target: element }], watcher))
    expect(element.dataset.revealState).toBe('shown')
    vi.restoreAllMocks()
  })
})
