import { apiRequest } from './apiClient'

export function entrarAdmin(email, senha) {
  return apiRequest('/admin/login', {
    method: 'POST',
    body: { email, senha },
  })
}

export function obterSessaoAdmin() {
  return apiRequest('/admin/me')
}

export function sairAdmin() {
  return apiRequest('/admin/logout', { method: 'POST' })
}
