import { apiRequest } from './apiClient'
import { buildAvailabilityQuery } from './availabilityQuery'

export function consultarHorariosDisponiveis({ data, procedimentoId, dentistaId, signal }) {
  const query = buildAvailabilityQuery({ data, procedimentoId, dentistaId })
  return apiRequest(`/api/agendamentos/disponiveis?${query}`, { signal })
}

export function criarAgendamento(dados) {
  return apiRequest('/api/agendamentos', { method: 'POST', body: dados })
}

export function listarAgendamentos({ status, dentistaId, de, ate } = {}) {
  const query = new URLSearchParams()
  if (status) query.set('status', status)
  if (dentistaId) query.set('dentistaId', dentistaId)
  if (de) query.set('de', de)
  if (ate) query.set('ate', ate)
  const suffix = query.size ? `?${query}` : ''
  return apiRequest(`/admin/agendamentos${suffix}`)
}

export function obterAgendamento(id) {
  return apiRequest(`/admin/agendamentos/${encodeURIComponent(id)}`)
}

export function atualizarStatusAgendamento(id, status) {
  return apiRequest(`/admin/agendamentos/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  })
}
