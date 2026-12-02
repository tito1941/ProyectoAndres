import { request } from './apiClient.js'

export function getCenters() {
  return request('/centers', { requiresAuth: true })
}

export function createCenter(center) {
  return request('/centers', {
    method: 'POST',
    body: center,
    requiresAuth: true,
  })
}
