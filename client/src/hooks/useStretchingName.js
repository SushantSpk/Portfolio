import { useEffect } from 'react'
import { createFollower, prefersReducedMotion } from '../utils/follow.js'

// Letter widths, in percent of the font's normal width. The font allows 62 to 125.
const REST = 96
const NARROWEST = 62
const WIDEST = 125
const STRENGTH = 62
// How far the effect reaches, as a share of the line's length.
const REACH = 0.13

// Letters near the pointer widen and the others narrow by the same amount, so the line keeps
// its length. The letters are the .split-char spans made by SplitText. The resting width must
// match .footer-mark in styles.css. `text` re-attaches the effect when the name changes.
export default function useStretchingName(ref, text) {
  useEffect(() => {
    const line = ref.current
    const letters = [...(line?.querySelectorAll('.split-char') ?? [])]
    if (letters.length < 2 || prefersReducedMotion()) return undefined

    const everyLetter = (width) => Object.fromEntries(letters.map((_, index) => [index, width(index)]))
    const follower = createFollower(
      everyLetter(() => REST),
      (widths) => letters.forEach((letter, index) => { letter.style.fontStretch = `${widths[index].toFixed(2)}%` }),
      0.11,
    )

    function onMove(event) {
      if (event.pointerType !== 'mouse') return
      const reach = line.clientWidth * REACH
      const closeness = letters.map((letter) => {
        const box = letter.getBoundingClientRect()
        const distance = event.clientX - (box.left + box.width / 2)
        return Math.exp(-((distance / reach) ** 2))
      })
      const average = closeness.reduce((sum, value) => sum + value, 0) / letters.length
      follower.to(everyLetter((index) =>
        Math.min(WIDEST, Math.max(NARROWEST, REST + (closeness[index] - average) * STRENGTH))))
    }
    const onLeave = () => follower.to(everyLetter(() => REST))

    line.addEventListener('pointermove', onMove)
    line.addEventListener('pointerleave', onLeave)
    return () => {
      line.removeEventListener('pointermove', onMove)
      line.removeEventListener('pointerleave', onLeave)
      follower.stop()
      letters.forEach((letter) => letter.style.removeProperty('font-stretch'))
    }
  }, [ref, text])
}
