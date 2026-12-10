import { ApiError, request } from './apiClient.js'

function expectArray(result, endpoint) {
  if (!Array.isArray(result)) {
    throw new ApiError(`La respuesta de ${endpoint} no es una lista válida.`)
  }
  return result
}

export async function getCenters() {
  const result = await request('/centers', { requiresAuth: true })
  return expectArray(result, '/centers')
}

export async function createCenter(center) {
  const result = await request('/centers', {
    method: 'POST',
    body: center,
    requiresAuth: true,
  })

  if (!result || typeof result !== 'object' || typeof result.msg !== 'string') {
    throw new ApiError('La respuesta de /centers no contiene el mensaje esperado.')
  }

  return result
}
