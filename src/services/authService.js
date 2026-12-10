import { clearAccessToken, request, setAccessToken, ApiError } from './apiClient.js'

export async function login({ username, password }) {
  clearAccessToken()

  const result = await request('/login', {
    method: 'POST',
    body: { username, password },
  })

  if (!result || typeof result !== 'object' || typeof result.access_token !== 'string') {
    throw new ApiError('La respuesta de /login no contiene access_token.')
  }

  setAccessToken(result.access_token)
}

export function register(userData) {
  return request('/register', {
    method: 'POST',
    body: userData,
  }).then((result) => {
    if (!result || typeof result !== 'object' || typeof result.msg !== 'string') {
      throw new ApiError('La respuesta de /register no contiene el mensaje esperado.')
    }
    return result
  })
}

export function logout() {
  clearAccessToken()
}
