import { ApiError, ApiNetworkError } from '../services/apiClient.js'
import { updateFeedback } from '../components/FeedbackMessage.js'
import { login, logout } from '../services/authService.js'
import { getProfile } from '../services/userService.js'

function getErrorMessage(error) {
  if (error instanceof ApiError || error instanceof ApiNetworkError) {
    return error.message
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Ocurrió un error inesperado al comprobar la conexión.'
}

export function initializeConnectionCheck(root) {
  const form = root.querySelector('#connection-form')
  const feedback = root.querySelector('#connection-feedback')
  const profileResult = root.querySelector('#profile-result')
  const profileJson = root.querySelector('#profile-json')
  const logoutButton = root.querySelector('#connection-logout')
  const submitButton = form.querySelector('button[type="submit"]')
  const passwordInput = form.elements.namedItem('password')

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    logout()
    profileResult.hidden = true
    profileJson.textContent = ''
    submitButton.disabled = true
    updateFeedback(feedback, 'Iniciando sesión en la API…', 'loading')

    try {
      const credentials = {
        username: form.elements.namedItem('username').value.trim(),
        password: passwordInput.value,
      }
      passwordInput.value = ''

      await login(credentials)
      updateFeedback(feedback, 'Sesión iniciada. Consultando GET /profile…', 'loading')

      const profile = await getProfile()
      profileJson.textContent = JSON.stringify(profile, null, 2)
      profileResult.hidden = false
      logoutButton.hidden = false
      updateFeedback(feedback, 'Conexión correcta: la API devolvió el perfil autenticado.', 'success')
    } catch (error) {
      logout()
      passwordInput.value = ''
      updateFeedback(feedback, getErrorMessage(error), 'error')
    } finally {
      submitButton.disabled = false
    }
  })

  logoutButton.addEventListener('click', () => {
    logout()
    profileResult.hidden = true
    profileJson.textContent = ''
    logoutButton.hidden = true
    updateFeedback(feedback, 'Sesión cerrada. El token se ha eliminado de memoria.', 'neutral')
  })
}
