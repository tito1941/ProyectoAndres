import { FeedbackMessage, updateFeedback } from '../components/FeedbackMessage.js'
import { ApiError, ApiNetworkError } from '../services/apiClient.js'
import { cancelAppointment, createAppointment, getMyAppointments } from '../services/appointmentService.js'
import { getCenters } from '../services/centerService.js'
import { login, logout, register } from '../services/authService.js'
import { getProfile } from '../services/userService.js'
import { escapeHtml } from '../utils/html.js'
import logoUrl from '../images/CitasApp_ Calendario y reloj inteligentes.png'

function getErrorMessage(error) {
  if (error instanceof ApiError || error instanceof ApiNetworkError || error instanceof Error) {
    return error.message
  }
  return 'Ha ocurrido un error inesperado. Inténtalo de nuevo.'
}

function renderBrand() {
  return `
    <a class="brand" href="/" aria-label="CitasApp, inicio">
      <span class="brand-symbol" aria-hidden="true">C</span>
      <span>Citas<span class="brand-accent">App</span></span>
    </a>
  `
}

function renderAuthScreen(root, mode = 'login', notice = null) {
  const isRegister = mode === 'register'
  root.innerHTML = `
    <main class="auth-layout">
      <section class="auth-story">
        <header class="auth-topbar">${renderBrand()}<span class="auth-topbar-note">Tu tiempo, en orden</span></header>
        <div class="auth-story-content">
          <p class="eyebrow">Agenda · Gestiona · Organiza</p>
          <h1>Un poco más de tiempo para ti.</h1>
          <p class="auth-intro">
            Organiza tus citas médicas en un solo lugar. Consulta las próximas
            visitas y encuentra rápidamente los detalles que necesitas.
          </p>
          <div class="auth-visual">
            <img src="${logoUrl}" alt="CitasApp, agenda y organiza tus citas" />
            <div class="visual-caption">
              <span class="visual-check" aria-hidden="true">✓</span>
              <span><strong>Todo en su sitio</strong><small>Tu agenda, clara y sencilla</small></span>
            </div>
          </div>
        </div>
        <footer class="auth-story-footer">CitasApp <span>·</span> Atención más organizada</footer>
      </section>

      <section class="auth-panel" aria-labelledby="auth-title">
        <div class="auth-panel-inner">
          <div class="mobile-brand">${renderBrand()}</div>
          <p class="auth-kicker">${isRegister ? 'EMPIEZA EN UN MOMENTO' : 'BIENVENIDO DE NUEVO'}</p>
          <h2 id="auth-title">${isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
          <p class="auth-subtitle">
            ${isRegister ? 'Crea tu acceso personal para empezar a organizar tus citas.' : 'Accede a tu espacio personal y consulta tu agenda.'}
          </p>

          <div class="auth-tabs" role="tablist" aria-label="Acceso a CitasApp">
            <button type="button" class="auth-tab ${isRegister ? '' : 'is-active'}" data-auth-mode="login" role="tab" aria-selected="${!isRegister}">Iniciar sesión</button>
            <button type="button" class="auth-tab ${isRegister ? 'is-active' : ''}" data-auth-mode="register" role="tab" aria-selected="${isRegister}">Crear cuenta</button>
          </div>

          <form class="auth-form" id="auth-form">
            ${isRegister ? `
              <div class="form-row">
                <label>Nombre<input name="name" type="text" autocomplete="given-name" /></label>
                <label>Apellidos<input name="lastname" type="text" autocomplete="family-name" /></label>
              </div>
              <label>Correo electrónico<input name="email" type="email" autocomplete="email" /></label>
              <div class="form-row">
                <label>Teléfono<input name="phone" type="tel" autocomplete="tel" /></label>
                <label>Fecha de nacimiento<input name="date" type="text" inputmode="numeric" placeholder="DD/MM/AAAA" /></label>
              </div>
            ` : ''}
            <label>Nombre de usuario<input name="username" type="text" autocomplete="username" required /></label>
            <label>Contraseña<input name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" required /></label>
            ${isRegister ? '<label>Repite la contraseña<input name="passwordConfirmation" type="password" autocomplete="new-password" required /></label>' : ''}
            <div class="auth-feedback-slot">
              ${FeedbackMessage({ id: 'auth-feedback' })}
            </div>
            <button class="primary-button auth-submit" type="submit">
              ${isRegister ? 'Crear mi cuenta' : 'Entrar en mi cuenta'}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p class="auth-privacy">
            Tus credenciales solo se envían a la API oficial para autenticarte.
            La sesión permanece en memoria mientras usas esta página.
          </p>
        </div>
      </section>
    </main>
  `

  const feedback = root.querySelector('#auth-feedback')
  if (notice) {
    updateFeedback(feedback, notice.message, notice.tone)
  }

  root.querySelectorAll('[data-auth-mode]').forEach((button) => {
    button.addEventListener('click', () => renderAuthScreen(root, button.dataset.authMode))
  })

  root.querySelector('#auth-form').addEventListener('submit', async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const submitButton = form.querySelector('button[type="submit"]')
    const password = form.elements.namedItem('password')
    submitButton.disabled = true
    updateFeedback(feedback, isRegister ? 'Creando tu cuenta…' : 'Comprobando tus datos…', 'loading')

    try {
      if (isRegister) {
        const passwordConfirmation = formData.get('passwordConfirmation')
        if (password.value !== passwordConfirmation) {
          throw new Error('Las contraseñas no coinciden.')
        }

        const userData = {
          username: String(formData.get('username')).trim(),
          password: password.value,
          name: String(formData.get('name') ?? '').trim(),
          lastname: String(formData.get('lastname') ?? '').trim(),
          email: String(formData.get('email') ?? '').trim(),
          phone: String(formData.get('phone') ?? '').trim(),
          date: String(formData.get('date') ?? '').trim(),
        }
        password.value = ''
        form.elements.namedItem('passwordConfirmation').value = ''
        await register(userData)
        renderAuthScreen(root, 'login', {
          message: 'Cuenta creada. Ya puedes iniciar sesión.',
          tone: 'success',
        })
        return
      }

      const credentials = {
        username: String(formData.get('username')).trim(),
        password: password.value,
      }
      password.value = ''
      await login(credentials)
      updateFeedback(feedback, 'Sesión iniciada. Cargando tu agenda…', 'loading')

      const [profile, appointments] = await Promise.all([
        getProfile(),
        getMyAppointments(),
      ])
      const centersResult = await getCenters().then(
        (centers) => ({ centers, error: null }),
        (error) => ({ centers: [], error: getErrorMessage(error) }),
      )

      renderDashboard(root, {
        profile,
        appointments,
        centers: centersResult.centers,
        centersError: centersResult.error,
      })
    } catch (error) {
      if (!isRegister) {
        logout()
      }
      password.value = ''
      if (isRegister) {
        form.elements.namedItem('passwordConfirmation').value = ''
      }
      updateFeedback(feedback, getErrorMessage(error), 'error')
    } finally {
      if (submitButton.isConnected) {
        submitButton.disabled = false
      }
    }
  })
}

function parseAppointmentDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):00:00$/.exec(value ?? '')
  if (!match) {
    return null
  }

  const [, day, month, year, hour] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour))
  if (
    date.getFullYear() !== Number(year)
    || date.getMonth() !== Number(month) - 1
    || date.getDate() !== Number(day)
    || date.getHours() !== Number(hour)
  ) {
    return null
  }
  return date
}

function formatAppointmentDate(value) {
  const date = parseAppointmentDate(value)
  if (!date) {
    return { day: value || 'Fecha pendiente', month: '', time: '' }
  }

  return {
    day: new Intl.DateTimeFormat('es-ES', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(date).replace('.', ''),
    time: new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(date),
  }
}

function toApiDate(dateValue, timeValue) {
  const [year, month, day] = dateValue.split('-')
  const [hour, minute] = timeValue.split(':').map(Number)
  if (minute !== 0) {
    throw new Error('La API solo admite citas en horas en punto.')
  }
  return `${day}/${month}/${year} ${hour.toString().padStart(2, '0')}:00:00`
}

function getLocalDateInputValue() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function renderAppointmentCard(appointment) {
  const dateInfo = formatAppointmentDate(appointment.date)
  const date = escapeHtml(appointment.date)
  const center = escapeHtml(appointment.center)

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

function renderDashboard(root, { profile, appointments, centers, centersError, message = null }) {
  if (!Array.isArray(appointments)) {
    throw new ApiError('La API devolvió un formato inesperado para la lista de citas.')
  }
  if (!Array.isArray(centers)) {
    centers = []
    centersError = 'La API devolvió un formato inesperado para la lista de centros.'
  }

  const username = String(profile?.username ?? '')
  const displayName = String(profile?.name || username || 'Paciente')
  const upcomingAppointments = [...appointments]
    .filter((appointment) => {
      const date = parseAppointmentDate(appointment.date)
      return date && date >= new Date()
    })
    .sort((left, right) => parseAppointmentDate(left.date) - parseAppointmentDate(right.date))
  const nextAppointment = upcomingAppointments[0]
  const greetingName = escapeHtml(displayName)

  root.innerHTML = `
    <main class="dashboard-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">${renderBrand()}</div>
        <p class="sidebar-section-label">MENÚ</p>
        <nav class="side-nav" aria-label="Navegación principal">
          <a class="side-nav-link is-active" href="#overview"><span aria-hidden="true">⌂</span> Inicio</a>
          <a class="side-nav-link" href="#appointments"><span aria-hidden="true">▦</span> Mis citas</a>
          <a class="side-nav-link" href="#booking"><span aria-hidden="true">＋</span> Pedir una cita</a>
        </nav>
        <div class="sidebar-help">
          <span class="help-icon" aria-hidden="true">?</span>
          <strong>¿Necesitas ayuda?</strong>
          <p>Consulta con tu centro de salud cualquier duda sobre tu cita.</p>
        </div>
        <div class="sidebar-user">
          <span class="user-avatar">${escapeHtml((displayName[0] ?? 'P').toUpperCase())}</span>
          <span class="sidebar-user-name"><strong>${greetingName}</strong><small>Mi cuenta</small></span>
          <button class="logout-button" id="logout-button" type="button" aria-label="Cerrar sesión" title="Cerrar sesión">↗</button>
        </div>
      </aside>

      <section class="dashboard-content" id="overview">
        <header class="dashboard-topbar">
          <div class="mobile-brand">${renderBrand()}</div>
          <span class="dashboard-date">${escapeHtml(new Intl.DateTimeFormat('es-ES', { dateStyle: 'full' }).format(new Date()))}</span>
          <button class="mobile-logout" id="mobile-logout" type="button">Salir</button>
        </header>

        <div class="dashboard-inner">
          <section class="welcome-row">
            <div>
              <p class="eyebrow">TU ESPACIO PERSONAL</p>
              <h1>Hola, ${greetingName}<span class="wave" aria-hidden="true">✦</span></h1>
              <p class="welcome-copy">Aquí tienes el resumen de tus citas y tu agenda.</p>
            </div>
            <a class="primary-button welcome-cta" href="#booking"><span aria-hidden="true">＋</span> Pedir una cita</a>
          </section>

          <section class="dashboard-hero" aria-label="Resumen de la próxima cita">
            <div class="dashboard-hero-copy">
              <span class="hero-overline"><span></span> TU PRÓXIMA CITA</span>
              ${nextAppointment ? `
                <h2>${escapeHtml(nextAppointment.center)}</h2>
                <p>${escapeHtml(nextAppointment.date)}</p>
                <a class="hero-action" href="#appointments">Ver todas mis citas <span aria-hidden="true">→</span></a>
              ` : `
                <h2>Aún no tienes citas próximas</h2>
                <p>Cuando reserves una cita, aparecerá aquí.</p>
                <a class="hero-action" href="#booking">Buscar un horario <span aria-hidden="true">→</span></a>
              `}
            </div>
            <div class="dashboard-hero-art" aria-hidden="true">
              <div class="calendar-orbit"></div>
              <div class="calendar-illustration">
                <div class="calendar-top"><span></span><span></span></div>
                <div class="calendar-grid"><i></i><i></i><i></i><i></i><i></i><i class="selected">✓</i><i></i><i></i><i></i></div>
              </div>
              <div class="clock-illustration"><span></span><i></i></div>
            </div>
          </section>

          <section class="summary-grid" aria-label="Resumen de agenda">
            <article class="summary-card">
              <span class="summary-icon summary-icon--blue" aria-hidden="true">▦</span>
              <span class="summary-text"><small>Citas próximas</small><strong>${upcomingAppointments.length}</strong></span>
              <span class="summary-note">en tu agenda</span>
            </article>
            <article class="summary-card">
              <span class="summary-icon summary-icon--violet" aria-hidden="true">⌖</span>
              <span class="summary-text"><small>Centros disponibles</small><strong>${centers.length}</strong></span>
              <span class="summary-note">para reservar</span>
            </article>
            <article class="summary-card">
              <span class="summary-icon summary-icon--mint" aria-hidden="true">✓</span>
              <span class="summary-text"><small>Cuenta</small><strong>Activa</strong></span>
              <span class="summary-note">sesión iniciada</span>
            </article>
          </section>

          <div class="dashboard-columns">
            <section class="appointments-panel" id="appointments" aria-labelledby="appointments-title">
              <div class="section-heading">
                <div>
                  <p class="eyebrow">TU AGENDA</p>
                  <h2 id="appointments-title">Mis citas</h2>
                </div>
                <span class="appointment-count">${appointments.length} ${appointments.length === 1 ? 'cita' : 'citas'}</span>
              </div>
              <div id="appointments-feedback"></div>
              <div class="appointments-list" id="appointments-list">
                ${appointments.length
                  ? [...appointments]
                    .sort((left, right) => (parseAppointmentDate(left.date) ?? 0) - (parseAppointmentDate(right.date) ?? 0))
                    .map(renderAppointmentCard)
                    .join('')
                  : `<div class="empty-state"><span class="empty-calendar" aria-hidden="true">▦</span><strong>Tu agenda está despejada</strong><p>Aún no hay citas registradas en tu cuenta.</p><a href="#booking">Pedir mi primera cita</a></div>`}
              </div>
            </section>

            <section class="booking-panel" id="booking" aria-labelledby="booking-title">
              <div class="section-heading">
                <div>
                  <p class="eyebrow">RESERVA ONLINE</p>
                  <h2 id="booking-title">Pedir una cita</h2>
                </div>
                <span class="booking-icon" aria-hidden="true">＋</span>
              </div>
              <p class="booking-copy">Elige un centro y un horario para solicitar tu cita.</p>
              ${centersError ? `<p class="inline-error">${escapeHtml(centersError)}</p>` : ''}
              <form class="booking-form" id="booking-form">
                <label>Centro médico
                  <select name="center" required ${centers.length ? '' : 'disabled'}>
                    <option value="">Selecciona un centro</option>
                    ${centers.map((center) => `<option value="${escapeHtml(center.name)}">${escapeHtml(center.name)}</option>`).join('')}
                  </select>
                </label>
                <label>Fecha
                  <input name="date" type="date" min="${getLocalDateInputValue()}" required ${centers.length ? '' : 'disabled'} />
                </label>
                <label>Hora disponible
                  <input name="time" type="time" step="3600" required ${centers.length ? '' : 'disabled'} />
                  <small>Las citas se reservan en horas en punto.</small>
                </label>
                <div id="booking-feedback"></div>
                <button class="primary-button booking-submit" type="submit" ${centers.length ? '' : 'disabled'}>
                  Confirmar solicitud <span aria-hidden="true">→</span>
                </button>
              </form>
              <p class="booking-disclaimer">La solicitud se enviará al sistema de citas del centro seleccionado.</p>
            </section>
          </div>
          <footer class="dashboard-footer">CitasApp <span>·</span> Tu tiempo, mejor organizado</footer>
        </div>
      </section>
    </main>
  `

  if (message) {
    updateFeedback(root.querySelector('#appointments-feedback'), message.text, message.tone)
  }

  const logOut = () => {
    logout()
    renderAuthScreen(root)
  }
  root.querySelector('#logout-button').addEventListener('click', logOut)
  root.querySelector('#mobile-logout').addEventListener('click', logOut)

  root.querySelector('#booking-form').addEventListener('submit', async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const submitButton = form.querySelector('button[type="submit"]')
    const feedback = root.querySelector('#booking-feedback')
    submitButton.disabled = true
    updateFeedback(feedback, 'Enviando la solicitud…', 'loading')

    try {
      const date = toApiDate(String(formData.get('date')), String(formData.get('time')))
      await createAppointment({
        center: String(formData.get('center')),
        date,
      })
    } catch (error) {
      updateFeedback(feedback, getErrorMessage(error), 'error')
      submitButton.disabled = false
      return
    }

    let updatedAppointments
    try {
      updatedAppointments = await getMyAppointments()
    } catch (error) {
      updateFeedback(
        feedback,
        `La solicitud se envió, pero no se pudo actualizar la agenda: ${getErrorMessage(error)}`,
        'error',
      )
      submitButton.disabled = false
      return
    }

    try {
      renderDashboard(root, {
        profile,
        appointments: updatedAppointments,
        centers,
        centersError,
        message: { text: 'Tu cita se ha solicitado correctamente.', tone: 'success' },
      })
    } catch (error) {
      updateFeedback(feedback, getErrorMessage(error), 'error')
      submitButton.disabled = false
    }
  })

  root.querySelector('#appointments-list').addEventListener('click', async (event) => {
    const button = event.target.closest('.cancel-appointment')
    if (!button) {
      return
    }

    const appointment = {
      date: button.dataset.date,
      center: button.dataset.center,
    }
    if (!window.confirm(`¿Quieres cancelar la cita en ${appointment.center} del ${appointment.date}?`)) {
      return
    }

    button.disabled = true
    const feedback = root.querySelector('#appointments-feedback')
    updateFeedback(feedback, 'Cancelando la cita…', 'loading')
    try {
      await cancelAppointment(appointment)
    } catch (error) {
      updateFeedback(feedback, getErrorMessage(error), 'error')
      button.disabled = false
      return
    }

    try {
      const updatedAppointments = await getMyAppointments()
      renderDashboard(root, {
        profile,
        appointments: updatedAppointments,
        centers,
        centersError,
        message: { text: 'La cita se ha cancelado.', tone: 'success' },
      })
    } catch (error) {
      updateFeedback(
        feedback,
        `La cita se canceló, pero no se pudo actualizar la agenda: ${getErrorMessage(error)}`,
        'error',
      )
      button.disabled = false
    }
  })
}

export function renderHomeView(root) {
  logout()
  renderAuthScreen(root)
}
