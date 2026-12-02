import { request } from './apiClient.js'

export function createAppointment(appointment) {
  return request('/date/create', {
    method: 'POST',
    body: appointment,
    requiresAuth: true,
  })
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
  })
}

export function getAllAppointments() {
  return request('/dates', { requiresAuth: true })
}
