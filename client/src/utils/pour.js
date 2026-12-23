// Main buttons fill with colour from the spot where the pointer enters and drain where it leaves
// (see "Colour pour" in styles.css). This tells the button where that spot is; without it the
// colour starts from the middle, which is what keyboard users see.
function markSpot(event) {
  const button = event.target.closest?.('.btn-primary')
  // Moving between the button's own text and icon is not entering or leaving.
  if (!button || button.contains(event.relatedTarget)) return
  const box = button.getBoundingClientRect()
  button.style.setProperty('--x', `${event.clientX - box.left}px`)
  button.style.setProperty('--y', `${event.clientY - box.top}px`)
  button.style.setProperty('--d', `${Math.ceil(Math.hypot(box.width, box.height))}px`)
}

// One pair of listeners covers every main button, on the site and in the admin.
export function trackPour(root = document) {
  root.addEventListener('pointerover', markSpot)
  root.addEventListener('pointerout', markSpot)
  return () => {
    root.removeEventListener('pointerover', markSpot)
    root.removeEventListener('pointerout', markSpot)
  }
}
