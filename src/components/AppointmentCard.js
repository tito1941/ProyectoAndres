import { escapeHtml } from '../utils/html.js'

function getCreatedAtDetails(appointment) {
  if (!appointment.created_at) {
    return ''
  }

  return `
    <div class="appointment-detail-row">
      <dt>Registrada</dt>
      <dd>${escapeHtml(appointment.created_at)}</dd>
    </div>
  `
}

export function AppointmentCard(appointment) {
  const date = escapeHtml(appointment.date)
  const center = escapeHtml(appointment.center)
  const dateInfo = appointment.dateParts

  return `
    <article class="appointment-card">
      <div class="appointment-date">
        <strong>${escapeHtml(dateInfo.day)}</strong>
        <span>${escapeHtml(dateInfo.month)}</span>
      </div>
      <div class="appointment-details">
        <span class="appointment-label">Cita médica</span>
        <h3>${center || 'Centro sin nombre'}</h3>
        <p><span class="detail-icon" aria-hidden="true">◷</span> ${escapeHtml(dateInfo.time || appointment.date)}</p>
        <details class="appointment-more">
          <summary>Ver detalles</summary>
          <dl>
            <div class="appointment-detail-row">
              <dt>Centro</dt>
              <dd>${center || 'No disponible'}</dd>
            </div>
            <div class="appointment-detail-row">
              <dt>Fecha y hora</dt>
              <dd>${date || 'No disponible'}</dd>
            </div>
            ${getCreatedAtDetails(appointment)}
          </dl>
        </details>
      </div>
      <button
        class="icon-button cancel-appointment"
        type="button"
        data-date="${date}"
        data-center="${center}"
        aria-label="Cancelar cita en ${center} el ${date}"
        title="Cancelar cita"
      >×</button>
    </article>
  `
}
