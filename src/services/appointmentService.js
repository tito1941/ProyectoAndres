import { ApiError, request } from './apiClient.js'

function expectMessage(result, endpoint) {
  if (!result || typeof result !== 'object' || typeof result.msg !== 'string') {
    throw new ApiError(`La respuesta de ${endpoint} no contiene el mensaje esperado.`)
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

export function getAppointmentsByDay(day) {
  return request('/date/getByDay', {
    method: 'POST',
    body: { day },
    requiresAuth: true,
  })
}

export function getMyAppointments() {
  return request('/date/getByUser', { requiresAuth: true })
}

export function cancelAppointment({ date, center }) {
  return request('/date/delete', {
    method: 'POST',
    body: { date, center },
    requiresAuth: true,
  }).then((result) => expectMessage(result, '/date/delete'))
}

export function getAllAppointments() {
  return request('/dates', { requiresAuth: true })
}
