export function FeedbackMessage({ id, role = 'status' }) {
  return `<p class="connection-feedback" id="${id}" role="${role}" aria-live="polite" hidden></p>`
}

export function updateFeedback(element, message, tone = 'neutral') {
  element.textContent = message
  element.hidden = false
  element.className = `connection-feedback connection-feedback--${tone}`
}
