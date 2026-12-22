import { Fragment } from 'react'

// Splits a heading into words and letters so it can rise into place letter by letter.
// Screen readers would spell the letters out, so give the heading itself an aria-label.
export default function SplitText({ text }) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean)
  // Running letter count before each word, used to stagger the letters across the whole line.
  const starts = words.map((_, index) => words.slice(0, index).reduce((sum, word) => sum + [...word].length, 0))

  return (
    <span aria-hidden="true">
      {words.map((word, wordIndex) => (
        <Fragment key={wordIndex}>
          <span className="split-word">
            {[...word].map((char, charIndex) => (
              <span className="split-char" style={{ '--i': starts[wordIndex] + charIndex }} key={charIndex}>
                {char}
              </span>
            ))}
          </span>
          {wordIndex < words.length - 1 && ' '}
        </Fragment>
      ))}
    </span>
  )
}
