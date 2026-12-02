import { StatusBadge } from '../components/StatusBadge.js'
import { ApiConnectionCheck } from '../components/ApiConnectionCheck.js'
import logoUrl from '../images/CitasApp_ Calendario y reloj inteligentes.png'
import { initializeConnectionCheck } from './connectionCheckView.js'

export function renderHomeView(root) {
  root.innerHTML = `
    <main class="page-shell">
      <header class="topbar">
        <a class="brand" href="/" aria-label="Inicio de CitasApp">
          <span class="brand-mark" aria-hidden="true">C</span>
          <span>Citas<span class="brand-accent">App</span></span>
        </a>
        <span class="topbar-note"><span class="topbar-dot"></span> Proyecto académico · Día 2 de 5</span>
      </header>

      <section class="hero" aria-labelledby="page-title">
        <div class="hero-copy">
          <p class="eyebrow">Agenda · Gestiona · Organiza</p>
          <h1 id="page-title">Tus citas,<br /><span>en orden.</span></h1>
          <p class="hero-description">
            CitasApp te ayuda a tener cada cita bajo control. Conecta con la API
            oficial y comprueba la lectura de tu perfil desde esta página.
          </p>
          <div class="hero-status">
            ${StatusBadge({ label: 'Cliente API preparado' })}
            <a class="hero-link" href="#connection-check">Probar conexión <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div class="hero-art">
          <img
            class="hero-logo"
            src="${logoUrl}"
            alt="CitasApp: agenda, gestiona y organiza"
          />
          <span class="hero-art-caption">Tu tiempo, mejor organizado</span>
        </div>
      </section>

      <section class="overview" id="project-status" aria-label="Estado del proyecto">
        <article class="overview-card">
          <span class="card-icon" aria-hidden="true">01</span>
          <div>
            <span class="card-label">Fase actual</span>
            <strong>Servicios separados</strong>
            <span class="card-detail">HTTP centralizado con fetch</span>
          </div>
        </article>
        <article class="overview-card">
          <span class="card-icon card-icon--bright" aria-hidden="true">10</span>
          <div>
            <span class="card-label">API documentada</span>
            <strong>10 operaciones</strong>
            <span class="card-detail">Acceso, centros, citas y perfil</span>
          </div>
        </article>
        <article class="overview-card">
          <span class="card-icon card-icon--outline" aria-hidden="true">→</span>
          <div>
            <span class="card-label">Lo que viene</span>
            <strong>Probar tu perfil</strong>
            <span class="card-detail">Inicio de sesión y consulta real</span>
          </div>
        </article>
      </section>

      <div id="connection-check">${ApiConnectionCheck()}</div>

      <section class="next-step" aria-labelledby="next-step-title">
        <div class="next-step-icon" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div class="next-step-copy">
          <p class="eyebrow">Un buen comienzo</p>
          <h2 id="next-step-title">Todas las rutas usan el mismo cliente.</h2>
          <p>
            Cada recurso tiene su servicio; errores HTTP, respuestas vacías y
            fallos de red se manejan de forma común. Consulta <code>API_ENDPOINTS.md</code>
            para ver la cobertura y las instrucciones de prueba.
          </p>
        </div>
        ${StatusBadge({ label: 'Pendiente', tone: 'neutral' })}
      </section>

      <footer class="footer">
        <a class="footer-brand" href="/" aria-label="CitasApp, inicio">Citas<span>App</span></a>
        <span>JavaScript · Vite · API Flask en configuración local</span>
      </footer>
    </main>
  `

  initializeConnectionCheck(root)
}
