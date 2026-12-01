import { StatusBadge } from '../components/StatusBadge.js'

export function renderHomeView(root) {
  root.innerHTML = `
    <main class="page-shell">
      <header class="topbar">
        <a class="brand" href="/" aria-label="Inicio de Cita Clara">
          <span class="brand-mark" aria-hidden="true">CC</span>
          <span>Cita Clara</span>
        </a>
        <span class="topbar-note">Proyecto académico · Día 1 de 5</span>
      </header>

      <section class="hero" aria-labelledby="page-title">
        <p class="eyebrow">API Citas Flask</p>
        <h1 id="page-title">Una base clara para empezar.</h1>
        <p class="hero-copy">
          Frontend independiente en JavaScript. Primero documentamos el contrato
          real de la API; la conexión y las pantallas funcionales vienen después.
        </p>
        <div class="hero-status">
          ${StatusBadge({ label: 'API aún no conectada' })}
          <span class="hero-meta">10 operaciones verificadas en el código publicado</span>
        </div>
      </section>

      <section class="overview" aria-label="Estado del proyecto">
        <article class="overview-card">
          <span class="card-label">Fase actual</span>
          <strong>Reconocimiento</strong>
          <span class="card-detail">Inventario y estructura inicial</span>
        </article>
        <article class="overview-card">
          <span class="card-label">Endpoints</span>
          <strong>10 documentados</strong>
          <span class="card-detail">Autenticación, centros, citas y perfil</span>
        </article>
        <article class="overview-card">
          <span class="card-label">Siguiente paso</span>
          <strong>Conexión API</strong>
          <span class="card-detail">Cliente HTTP en el Día 2</span>
        </article>
      </section>

      <section class="next-step" aria-labelledby="next-step-title">
        <div class="next-step-icon" aria-hidden="true">01</div>
        <div>
          <p class="eyebrow">Preparado para continuar</p>
          <h2 id="next-step-title">El inventario es la fuente de verdad.</h2>
          <p>
            Consulta <code>API_ENDPOINTS.md</code> para ver rutas, campos,
            respuestas, autenticación, referencias y el estado de cada operación.
          </p>
        </div>
        ${StatusBadge({ label: 'Pendiente', tone: 'neutral' })}
      </section>

      <footer class="footer">
        <span>JavaScript · Vite · Sin framework</span>
        <span>Sin datos simulados ni llamadas a la API en esta fase</span>
      </footer>
    </main>
  `
}
