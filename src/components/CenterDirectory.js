import { escapeHtml } from '../utils/html.js'

export function CenterDirectory(centers) {
  if (!centers.length) {
    return ''
  }

  return `
    <details class="center-directory">
      <summary>Ver centros disponibles <span>${centers.length}</span></summary>
      <ul>
        ${centers.map((center) => `
          <li>
            <strong>${escapeHtml(center.name)}</strong>
            ${center.address ? `<span>${escapeHtml(center.address)}</span>` : ''}
            ${center.phone ? `<a href="tel:${escapeHtml(center.phone)}">${escapeHtml(center.phone)}</a>` : ''}
          </li>
        `).join('')}
      </ul>
    </details>
  `
}
