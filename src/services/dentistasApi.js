import { apiRequest } from './apiClient'

export function listarDentistas() {
  return apiRequest('/api/dentistas')
}

export function obterDentista(id) {
  return apiRequest(`/api/dentistas/${encodeURIComponent(id)}`)
}

export function listarDentistasAdmin() {
  return apiRequest('/admin/dentistas')
}

export function obterDentistaAdmin(id) {
  return apiRequest(`/admin/dentistas/${encodeURIComponent(id)}`)
}

export function criarDentista(dados) {
  return apiRequest('/admin/dentistas', { method: 'POST', body: dados })
}

export function atualizarDentista(id, dados) {
  return apiRequest(`/admin/dentistas/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: dados,
  })
}

export function desativarDentista(id) {
  return apiRequest(`/admin/dentistas/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
