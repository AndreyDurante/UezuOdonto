import { apiRequest } from './apiClient'
import { buildAvailabilityQuery } from './availabilityQuery'

export function consultarHorariosDisponiveis({ data, procedimentoId, dentistaId, signal }) {
  const query = buildAvailabilityQuery({ data, procedimentoId, dentistaId })
  return apiRequest(`/api/agendamentos/disponiveis?${query}`, { signal })
}

export function criarAgendamento(dados) {
  return apiRequest('/api/agendamentos', { method: 'POST', body: dados })
}
