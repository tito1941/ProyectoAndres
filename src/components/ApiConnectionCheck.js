import { FeedbackMessage } from './FeedbackMessage.js'
import { getApiBaseUrl } from '../services/apiClient.js'

export function ApiConnectionCheck() {
  const apiBaseUrl = getApiBaseUrl()
  const swaggerUrl = apiBaseUrl ? `${apiBaseUrl}/apidocs/` : null

  return `
    <section class="connection-card" aria-labelledby="connection-title">
      <div class="connection-heading">
        <p class="eyebrow">Prueba real · POST /login + GET /profile</p>
        <h2 id="connection-title">Comprueba la conexión con la API</h2>
        <p>
          Inicia sesión con una cuenta existente. El token solo se mantiene en
          memoria durante esta sesión del navegador.
        </p>
      </div>

      <form class="connection-form" id="connection-form">
        <label>
          Usuario
          <input name="username" type="text" autocomplete="username" required />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" autocomplete="current-password" required />
        </label>
        <button class="connection-submit" type="submit">
          Iniciar sesión y probar
        </button>
      </form>

      ${FeedbackMessage({ id: 'connection-feedback' })}
      <div class="profile-result" id="profile-result" hidden>
        <div class="profile-result-heading">
          <h3>Respuesta de GET /profile</h3>
          <button class="connection-logout" id="connection-logout" type="button">Cerrar sesión</button>
        </div>
        <pre id="profile-json"></pre>
      </div>
      <p class="connection-docs">
        ¿Aún no tienes cuenta? Puedes registrarla desde Swagger
        ${swaggerUrl
          ? `en <a href="${swaggerUrl}" target="_blank" rel="noreferrer">${swaggerUrl}</a>.`
          : 'cuando configures VITE_API_BASE_URL.'}
      </p>
    </section>
  `
}
