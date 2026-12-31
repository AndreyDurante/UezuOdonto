export const statusAgendamento = Object.freeze([
  'pendente',
  'aprovado',
  'recusado',
  'cancelado',
  'concluido',
]);

export const transicoesAgendamento = Object.freeze({
  pendente: Object.freeze(['aprovado', 'recusado', 'cancelado']),
  aprovado: Object.freeze(['cancelado', 'concluido']),
  recusado: Object.freeze([]),
  cancelado: Object.freeze([]),
  concluido: Object.freeze([]),
});
