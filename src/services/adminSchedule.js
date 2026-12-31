export const STATUS_LABELS = Object.freeze({
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  recusado: 'Recusado',
  cancelado: 'Cancelado',
  concluido: 'Concluído',
})

export const STATUS_TRANSITIONS = Object.freeze({
  pendente: Object.freeze(['aprovado', 'recusado', 'cancelado']),
  aprovado: Object.freeze(['cancelado', 'concluido']),
  recusado: Object.freeze([]),
  cancelado: Object.freeze([]),
  concluido: Object.freeze([]),
})

export function dataAgendaParaIntervalo(data) {
  const [ano, mes, dia] = data.split('-').map(Number)
  const inicio = new Date(Date.UTC(ano, mes - 1, dia, 3))
  const fim = new Date(inicio.getTime() + 24 * 60 * 60 * 1000 - 1)
  return { de: inicio.toISOString(), ate: fim.toISOString() }
}

export function formatarDataHoraSaoPaulo(valor, options = {}) {
  if (!valor) return 'Data não informada'
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return 'Data inválida'
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'full',
    timeStyle: 'short',
    ...options,
  }).format(data)
}

export function dataLocalHoje() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const porTipo = Object.fromEntries(partes.map(({ type, value }) => [type, value]))
  return `${porTipo.year}-${porTipo.month}-${porTipo.day}`
}
