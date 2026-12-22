// Giant letters that roll like a four-sided drum, showing solid and outlined faces in turn.
// The faces are drawn by CSS from data-c (see "Rolling letters" in styles.css), so the letters are
// not repeated in the page's text. Put the readable text next to it, for example in an sr-only span.
// `delay` (seconds) offsets this line's wave; `inverse` starts with the outlined face.
export default function RollingText({ text, delay = 0, inverse = false }) {
  const chars = [...String(text ?? '')]

  return (
    <span className={`roll${inverse ? ' roll--inverse' : ''}`} aria-hidden="true">
      {chars.map((char, index) =>
        char.trim() === '' ? (
          <span className="roll-space" key={index} />
        ) : (
          <span className="roll-slot" key={index} style={{ '--i': index, '--d': `${delay}s` }}>
            <span className="roll-char" data-c={char}>
              <span className="roll-back" data-c={char} />
            </span>
          </span>
        ),
      )}
    </span>
  )
}
