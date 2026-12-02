import { request } from './apiClient.js'

export function getProfile() {
  return request('/profile', { requiresAuth: true })
}
