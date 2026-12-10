import { ApiError, request } from './apiClient.js'

function expectMessage(result, endpoint) {
  if (!result || typeof result !== 'object' || typeof result.msg !== 'string') {
    throw new ApiError(`La respuesta de ${endpoint} no contiene el mensaje esperado.`)
  }
  return result
}

function expectArray(result, endpoint) {
  if (!Array.isArray(result)) {
    throw new ApiError(`La respuesta de ${endpoint} no es una lista válida.`)
  }
  return result
}

export function createAppointment(appointment) {
  return request('/date/create', {
    method: 'POST',
    body: appointment,
    requiresAuth: true,
  }).then((result) => expectMessage(result, '/date/create'))
}

export async function getAppointmentsByDay(day) {
  const result = await request('/date/getByDay', {
    method: 'POST',
    body: { day },
    requiresAuth: true,
  })
  return expectArray(result, '/date/getByDay')
}

export async function getMyAppointments() {
  const result = await request('/date/getByUser', { requiresAuth: true })
  return expectArray(result, '/date/getByUser')
}

export function cancelAppointment({ date, center }) {
  return request('/date/delete', {
    method: 'POST',
    body: { date, center },
    requiresAuth: true,
  }).then((result) => expectMessage(result, '/date/delete'))
}

export async function getAllAppointments() {
  const result = await request('/dates', { requiresAuth: true })
  return expectArray(result, '/dates')
}
