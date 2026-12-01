import { StatusBadge } from '../components/StatusBadge.js'
import logoUrl from '../images/CitasApp_ Calendario y reloj inteligentes.png'

export function renderHomeView(root) {
  root.innerHTML = `
    <main class="page-shell">
      <header class="topbar">
        <a class="brand" href="/" aria-label="Inicio de CitasApp">
          <span class="brand-mark" aria-hidden="true">C</span>
          <span>Citas<span class="brand-accent">App</span></span>
        </a>
        <span class="topbar-note"><span class="topbar-dot"></span> Proyecto académico · Día 1 de 5</span>
      </header>

      <section class="hero" aria-labelledby="page-title">
        <div class="hero-copy">
          <p class="eyebrow">Agenda · Gestiona · Organiza</p>
          <h1 id="page-title">Tus citas,<br /><span>en orden.</span></h1>
          <p class="hero-description">
            CitasApp te ayuda a tener cada cita bajo control. Estamos preparando
            la conexión con la API para que pronto puedas gestionarlas desde aquí.
          </p>
          <div class="hero-status">
            ${StatusBadge({ label: 'Conexión en preparación' })}
            <span class="hero-meta">10 operaciones de la API documentadas</span>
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
            <strong>Preparando la base</strong>
            <span class="card-detail">Inventario y estructura inicial</span>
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
            <strong>Conectar la API</strong>
            <span class="card-detail">El siguiente paso del proyecto</span>
          </div>
        </article>
      </section>

      <section class="next-step" aria-labelledby="next-step-title">
        <div class="next-step-icon" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div class="next-step-copy">
          <p class="eyebrow">Un buen comienzo</p>
          <h2 id="next-step-title">Primero, conocer cada detalle.</h2>
          <p>
            La integración parte de las rutas y respuestas reales del backend.
            Consulta <code>API_ENDPOINTS.md</code> para ver el inventario y su estado.
          </p>
        </div>
        ${StatusBadge({ label: 'Pendiente', tone: 'neutral' })}
      </section>

      <footer class="footer">
        <a class="footer-brand" href="/" aria-label="CitasApp, inicio">Citas<span>App</span></a>
        <span>JavaScript · Vite · Preparado para conectar con la API</span>
      </footer>
    </main>
  `
}
