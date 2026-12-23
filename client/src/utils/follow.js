const FRAME_MS = 1000 / 60
const CLOSE_ENOUGH = 0.002

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Moves a set of numbers smoothly toward their targets and calls `draw` with the current values.
// It eases at the same speed on every screen refresh rate and stops once everything has arrived.
// `rate` is the share of the remaining distance covered in one sixtieth of a second.
export function createFollower(start, draw, rate = 0.14) {
  const now = { ...start }
  const target = { ...start }
  let frame = 0
  let last = 0

  function step(time) {
    const elapsed = last ? Math.min(50, time - last) : FRAME_MS
    last = time
    const share = 1 - (1 - rate) ** (elapsed / FRAME_MS)
    let moving = false
    for (const key of Object.keys(target)) {
      const gap = target[key] - now[key]
      if (Math.abs(gap) > CLOSE_ENOUGH) {
        now[key] += gap * share
        moving = true
      } else {
        now[key] = target[key]
      }
    }
    draw(now)
    frame = moving ? requestAnimationFrame(step) : 0
  }

  return {
    to(next) {
      Object.assign(target, next)
      if (frame) return
      last = 0
      frame = requestAnimationFrame(step)
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}
