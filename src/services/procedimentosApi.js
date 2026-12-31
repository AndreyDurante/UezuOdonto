import { apiRequest } from './apiClient'

export function listarProcedimentos() {
  return apiRequest('/api/procedimentos')
}

export function obterProcedimento(id) {
  return apiRequest(`/api/procedimentos/${encodeURIComponent(id)}`)
}

export function listarProcedimentosAdmin() {
  return apiRequest('/admin/procedimentos')
}

export function obterProcedimentoAdmin(id) {
  return apiRequest(`/admin/procedimentos/${encodeURIComponent(id)}`)
}

export function criarProcedimento(dados) {
  return apiRequest('/admin/procedimentos', { method: 'POST', body: dados })
}

export function atualizarProcedimento(id, dados) {
  return apiRequest(`/admin/procedimentos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: dados,
  })
}

export function desativarProcedimento(id) {
  return apiRequest(`/admin/procedimentos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
