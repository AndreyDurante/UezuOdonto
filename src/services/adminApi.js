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

export function listarAgendamentosAdmin({ status, dentistaId, de, ate } = {}) {
  const query = new URLSearchParams()
  if (status) query.set('status', status)
  if (dentistaId) query.set('dentistaId', dentistaId)
  if (de) query.set('de', de)
  if (ate) query.set('ate', ate)
  const suffix = query.size ? `?${query}` : ''
  return apiRequest(`/admin/agendamentos${suffix}`)
}

export function atualizarStatusAgendamentoAdmin(id, status) {
  return apiRequest(`/admin/agendamentos/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export function reatribuirDentistaAgendamentoAdmin(id, dentistaId) {
  return apiRequest(`/admin/agendamentos/${encodeURIComponent(id)}/dentista`, {
    method: 'PATCH',
    body: { dentistaId },
  })
}

export function listarBloqueios({ dentistaId } = {}) {
  const query = new URLSearchParams()
  if (dentistaId) query.set('dentistaId', dentistaId)
  const suffix = query.size ? `?${query}` : ''
  return apiRequest(`/admin/bloqueios${suffix}`)
}

export function criarBloqueio(dados) {
  return apiRequest('/admin/bloqueios', { method: 'POST', body: dados })
}

export function removerBloqueio(id) {
  return apiRequest(`/admin/bloqueios/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
