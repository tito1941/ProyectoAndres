const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '')

let accessToken = null

export function getApiBaseUrl() {
  return API_BASE_URL
}

export class ApiError extends Error {
  constructor(message, { status = null, payload = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

export class ApiNetworkError extends Error {
  constructor(message, cause) {
    super(message, { cause })
    this.name = 'ApiNetworkError'
  }
}

function getPayloadMessage(payload) {
  if (typeof payload === 'string' && payload.trim()) {
    return payload.trim()
  }

  if (payload && typeof payload === 'object') {
    for (const key of ['error', 'msg', 'message']) {
      if (typeof payload[key] === 'string' && payload[key].trim()) {
        return payload[key].trim()
      }
    }
  }

  return null
}

async function readResponse(response) {
  const text = await response.text()
  if (!text.trim()) {
    return null
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('json')) {
    return text
  }

  try {
    return JSON.parse(text)
  } catch (cause) {
    throw new ApiError('La API devolvió una respuesta JSON no válida.', {
      status: response.status,
      payload: cause,
    })
  }
}

export async function request(path, { method = 'GET', body, requiresAuth = false } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('Falta VITE_API_BASE_URL. Configúrala en el archivo .env y reinicia Vite.')
  }

  if (requiresAuth && !accessToken) {
    throw new ApiError('Inicia sesión antes de consultar este recurso.')
  }

  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }
  if (requiresAuth) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (cause) {
    if (cause instanceof TypeError) {
      throw new ApiNetworkError(
        'No se pudo conectar con la API. Comprueba que está activa y que CORS permite el origen del frontend.',
        cause,
      )
    }
    throw cause
  }

  const payload = await readResponse(response)
  if (!response.ok) {
    const message = getPayloadMessage(payload)
      ?? `La API respondió con HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}.`
    throw new ApiError(message, { status: response.status, payload })
  }

  return payload
}

export function setAccessToken(token) {
  if (typeof token !== 'string' || !token.trim()) {
    throw new ApiError('La respuesta de inicio de sesión no incluye un token de acceso válido.')
  }
  accessToken = token
}

export function clearAccessToken() {
  accessToken = null
}
