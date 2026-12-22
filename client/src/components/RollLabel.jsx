// Button text that rolls up to a copy of itself on hover. CSS draws the copy from data-label,
// so the text is in the page once and the button's name stays the plain label.
export default function RollLabel({ children }) {
  return (
    <span className="roll-label" data-label={children}>
      <span>{children}</span>
    </span>
  )
}
