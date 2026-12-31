export function resolveDentistaId(dentistaId, dentists) {
  return dentists.some((dentist) => dentist._id === dentistaId) ? dentistaId : 'sem-preferencia'
}

export function buildAvailabilityQuery({ data, procedimentoId, dentistaId }) {
  const query = new URLSearchParams({ data, procedimentoId })
  if (dentistaId && dentistaId !== 'sem-preferencia') query.set('dentistaId', dentistaId)
  return query
}
