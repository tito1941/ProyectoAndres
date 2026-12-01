export function StatusBadge({ label, tone = 'pending' }) {
  return `<span class="status-badge status-badge--${tone}">${label}</span>`
}
