import { useEffect, useState } from 'react'
import { ApiError } from '../services/apiClient'
import {
  atualizarStatusAgendamentoAdmin,
  entrarAdmin,
  listarAgendamentosAdmin,
  obterSessaoAdmin,
  reatribuirDentistaAgendamentoAdmin,
  sairAdmin,
} from '../services/adminApi'
import {
  atualizarDentista,
  criarDentista,
  desativarDentista,
  listarDentistasAdmin,
} from '../services/dentistasApi'
import {
  atualizarProcedimento,
  criarProcedimento,
  desativarProcedimento,
  listarProcedimentosAdmin,
} from '../services/procedimentosApi'
import {
  dataAgendaParaIntervalo,
  dataLocalHoje,
  formatarDataHoraSaoPaulo,
  STATUS_LABELS,
  STATUS_TRANSITIONS,
} from '../services/adminSchedule'

function mensagemDeErro(error, action) {
  if (error instanceof ApiError) {
    if (error.status === 429) return error.message || 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
    return `${action} (${error.status}): ${error.message}`
  }
  if (error instanceof Error && error.message) return `${action}: ${error.message}`
  return `${action}: não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.`
}

function validarSessao(session) {
  if (typeof session?.admin?.email !== 'string' || !session.admin.email.trim()) {
    throw new Error('O servidor retornou uma resposta de sessão inválida.')
  }
  return session.admin
}

function AppointmentCard({ appointment, dentists, onStatusChange, onDentistChange, changing }) {
  const [selectedDentistId, setSelectedDentistId] = useState(String(appointment.dentistaId?._id ?? appointment.dentistaId ?? ''))
  const allowed = STATUS_TRANSITIONS[appointment.status] ?? []
  const start = new Date(appointment.inicio)
  const end = new Date(appointment.fim)
  const time = `${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }).format(start)}–${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }).format(end)}`
  const minutes = appointment.duracaoMin ?? appointment.procedimentoId?.duracaoMin

  return (
    <article className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{time} · {minutes ? `${minutes} min` : 'Duração indisponível'}</h3>
          <p className="mt-1 text-sm text-ink-muted">{appointment.procedimentoId?.nome ?? 'Procedimento indisponível'}</p>
        </div>
        <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-semibold text-accent">{STATUS_LABELS[appointment.status] ?? appointment.status}</span>
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div><dt className="text-ink-muted">Paciente</dt><dd className="font-medium">{appointment.paciente?.nome ?? 'Não informado'}</dd></div>
        <div><dt className="text-ink-muted">Telefone</dt><dd className="font-medium">{appointment.paciente?.telefone ?? 'Não informado'}</dd></div>
        <div><dt className="text-ink-muted">E-mail</dt><dd className="font-medium">{appointment.paciente?.email ?? 'Não informado'}</dd></div>
        <div><dt className="text-ink-muted">Dentista</dt><dd className="font-medium">{appointment.dentistaId?.nome ?? 'Dentista indisponível'}</dd></div>
        <div><dt className="text-ink-muted">Data e horário (São Paulo)</dt><dd className="font-medium">{formatarDataHoraSaoPaulo(appointment.inicio)}</dd></div>
        {appointment.observacoes && <div className="sm:col-span-2"><dt className="text-ink-muted">Observações</dt><dd className="font-medium">{appointment.observacoes}</dd></div>}
      </dl>
      {allowed.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <span className="mr-1 text-sm text-ink-muted">Atualizar status:</span>
          {allowed.map((status) => (
            <button
              className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-accent hover:text-accent disabled:cursor-wait disabled:opacity-60"
              type="button"
              key={status}
              disabled={changing}
              onClick={() => onStatusChange(appointment._id, status)}
            >
              {changing ? 'Salvando…' : STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      )}
      {appointment.status === 'pendente' && dentists.length > 0 && (
        <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-border pt-4">
          <label className="text-sm font-medium">Dentista atribuído<select className="mt-1 block rounded-lg border border-border bg-white px-3 py-2" value={selectedDentistId} onChange={(event) => setSelectedDentistId(event.target.value)} disabled={changing}><option value={String(appointment.dentistaId?._id ?? appointment.dentistaId ?? '')}>{appointment.dentistaId?.nome ?? 'Dentista atual'}</option>{dentists.filter((dentist) => dentist.ativo && dentist._id !== String(appointment.dentistaId?._id ?? appointment.dentistaId ?? '')).map((dentist) => <option key={dentist._id} value={dentist._id}>{dentist.nome}</option>)}</select></label>
          <button className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-accent disabled:opacity-50" type="button" disabled={changing || !selectedDentistId || selectedDentistId === String(appointment.dentistaId?._id ?? appointment.dentistaId ?? '')} onClick={() => onDentistChange(appointment._id, selectedDentistId)}>Alterar dentista</button>
        </div>
      )}
    </article>
  )
}

export function AdminPage() {
  const [admin, setAdmin] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [view, setView] = useState('agenda')
  const [date, setDate] = useState(dataLocalHoje)
  const [dentistId, setDentistId] = useState('')
  const [dentists, setDentists] = useState([])
  const [dentistsError, setDentistsError] = useState('')
  const [dentistsLoaded, setDentistsLoaded] = useState(false)
  const [dentistDraft, setDentistDraft] = useState(null)
  const [dentistSaving, setDentistSaving] = useState(false)
  const [dentistActionId, setDentistActionId] = useState('')
  const [dentistNotice, setDentistNotice] = useState('')
  const [appointments, setAppointments] = useState([])
  const [loadedAppointmentsQuery, setLoadedAppointmentsQuery] = useState('')
  const [appointmentFailure, setAppointmentFailure] = useState(null)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [changingId, setChangingId] = useState('')
  const [notice, setNotice] = useState('')
  const [procedures, setProcedures] = useState([])
  const [loadedProceduresQuery, setLoadedProceduresQuery] = useState('')
  const [proceduresError, setProceduresError] = useState('')
  const [procedureDraft, setProcedureDraft] = useState(null)
  const [procedureSaving, setProcedureSaving] = useState(false)
  const [procedureActionId, setProcedureActionId] = useState('')
  const [procedureNotice, setProcedureNotice] = useState('')
  const [procedureRefreshVersion, setProcedureRefreshVersion] = useState(0)
  const appointmentsQuery = JSON.stringify([admin?.email, view, date, dentistId, refreshVersion])
  const appointmentsLoading = Boolean(admin && loadedAppointmentsQuery !== appointmentsQuery)
  const appointmentsError = appointmentFailure?.query === appointmentsQuery ? appointmentFailure.message : ''
  const proceduresQuery = JSON.stringify([admin?.email, procedureRefreshVersion])
  const proceduresLoading = Boolean(admin && view === 'procedimentos' && loadedProceduresQuery !== proceduresQuery)

  useEffect(() => {
    let active = true
    obterSessaoAdmin()
      .then((session) => {
        const authenticatedAdmin = validarSessao(session)
        if (active) setAdmin(authenticatedAdmin)
      })
      .catch((error) => {
        if (!active) return
        setAdmin(null)
        if (!(error instanceof ApiError && error.status === 401)) {
          setErrorMessage(mensagemDeErro(error, 'Não foi possível confirmar a sessão'))
        }
      })
      .finally(() => { if (active) setCheckingSession(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!admin) return undefined
    let active = true
    listarDentistasAdmin()
      .then((items) => {
        if (!active) return
        if (!Array.isArray(items)) throw new Error('O servidor retornou uma lista inválida.')
        setDentists(items)
        setDentistsLoaded(true)
      })
      .catch((error) => { if (active) setDentistsError(mensagemDeErro(error, 'Não foi possível carregar os dentistas')) })
    return () => { active = false }
  }, [admin])

  function editarDentista(dentist) {
    setDentistsError('')
    setDentistNotice('')
    setDentistDraft(dentist
      ? {
          id: dentist._id,
          nome: dentist.nome,
          cro: dentist.cro,
          descricao: dentist.descricao,
          especialidades: (dentist.especialidades ?? []).join(', '),
          ativo: Boolean(dentist.ativo),
          expediente: (dentist.expediente ?? []).map((turno) => ({ ...turno, diaSemana: String(turno.diaSemana) })),
        }
      : { id: '', nome: '', cro: '', descricao: '', especialidades: '', ativo: true, expediente: [] })
  }

  async function salvarDentista(event) {
    event.preventDefault()
    setDentistSaving(true)
    setDentistsError('')
    setDentistNotice('')
    const { id, ...dados } = dentistDraft
    dados.especialidades = dados.especialidades.split(',').map((item) => item.trim()).filter(Boolean)
    dados.expediente = dados.expediente.map((turno) => ({ ...turno, diaSemana: Number(turno.diaSemana) }))
    const conflitoExpediente = dados.expediente.some((turno) => !turno.inicio || !turno.fim || turno.fim <= turno.inicio)
    if (conflitoExpediente) {
      setDentistsError('Confira os turnos: informe horários válidos e deixe o fim depois do início.')
      setDentistSaving(false)
      return
    }
    try {
      const savedDentist = await (id ? atualizarDentista(id, dados) : criarDentista(dados))
      setDentists((items) => [...items.filter((item) => item._id !== savedDentist._id), savedDentist].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
      setDentistsLoaded(true)
      setDentistNotice(id ? 'Dentista atualizado.' : 'Dentista criado.')
      setDentistDraft(null)
      setRefreshVersion((version) => version + 1)
    } catch (error) {
      setDentistsError(mensagemDeErro(error, 'Não foi possível salvar o dentista'))
    } finally {
      setDentistSaving(false)
    }
  }

  async function handleDentistDeactivate(dentist) {
    setDentistActionId(dentist._id)
    setDentistsError('')
    setDentistNotice('')
    try {
      const updatedDentist = await desativarDentista(dentist._id)
      setDentists((items) => items.map((item) => item._id === updatedDentist._id ? updatedDentist : item))
      setDentistNotice('Dentista desativado. O cadastro e os agendamentos históricos foram preservados.')
      setRefreshVersion((version) => version + 1)
    } catch (error) {
      setDentistsError(mensagemDeErro(error, 'Não foi possível desativar o dentista'))
    } finally {
      setDentistActionId('')
    }
  }

  useEffect(() => {
    if (!admin) return undefined
    if (view === 'procedimentos' || view === 'dentistas') return undefined
    let active = true
    const options = view === 'pendentes'
      ? { status: 'pendente', dentistaId: dentistId || undefined }
      : { ...dataAgendaParaIntervalo(date), dentistaId: dentistId || undefined }
    listarAgendamentosAdmin(options)
      .then((items) => {
        if (!active) return
        if (!Array.isArray(items)) throw new Error('O servidor retornou uma lista inválida.')
        setAppointments(items)
        setLoadedAppointmentsQuery(appointmentsQuery)
      })
      .catch((error) => {
        if (!active) return
        setAppointmentFailure({ query: appointmentsQuery, message: mensagemDeErro(error, 'Não foi possível carregar os agendamentos') })
        setLoadedAppointmentsQuery(appointmentsQuery)
      })
    return () => { active = false }
  }, [admin, view, date, dentistId, refreshVersion, appointmentsQuery])

  useEffect(() => {
    if (!admin || view !== 'procedimentos') return undefined
    let active = true
    listarProcedimentosAdmin()
      .then((items) => {
        if (!active) return
        if (!Array.isArray(items)) throw new Error('O servidor retornou uma lista inválida.')
        setProcedures(items)
        setLoadedProceduresQuery(proceduresQuery)
      })
      .catch((error) => {
        if (!active) return
        setProceduresError(mensagemDeErro(error, 'Não foi possível carregar os procedimentos'))
        setLoadedProceduresQuery(proceduresQuery)
      })
    return () => { active = false }
  }, [admin, view, procedureRefreshVersion, proceduresQuery])

  async function handleLogin(event) {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)
    try {
      await entrarAdmin(email, senha)
      const session = validarSessao(await obterSessaoAdmin())
      setAdmin(session)
      setSenha('')
    } catch (error) {
      setAdmin(null)
      setErrorMessage(error instanceof ApiError && error.status === 401
        ? 'E-mail ou senha incorretos. Confira os dados e tente novamente.'
        : mensagemDeErro(error, 'Falha ao entrar ou confirmar a sessão'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    setErrorMessage('')
    try {
      await sairAdmin()
      setAdmin(null)
      setAppointments([])
      setEmail('')
      setSenha('')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAdmin(null)
        setEmail('')
        setSenha('')
        setErrorMessage('Sua sessão expirou. Entre novamente para continuar.')
      } else setErrorMessage(mensagemDeErro(error, 'Não foi possível encerrar a sessão'))
    }
  }

  async function handleStatusChange(id, status) {
    setChangingId(id)
    setNotice('')
    try {
      await atualizarStatusAgendamentoAdmin(id, status)
      setNotice(`Status atualizado para ${STATUS_LABELS[status]}.`)
      setRefreshVersion((version) => version + 1)
    } catch (error) {
      setAppointmentFailure({ query: appointmentsQuery, message: mensagemDeErro(error, 'Não foi possível atualizar o status') })
    } finally {
      setChangingId('')
    }
  }

  async function handleDentistChange(id, newDentistId) {
    setChangingId(id)
    setNotice('')
    try {
      await reatribuirDentistaAgendamentoAdmin(id, newDentistId)
      setNotice('Dentista atualizado. O agendamento continua pendente.')
      setRefreshVersion((version) => version + 1)
    } catch (error) {
      setAppointmentFailure({ query: appointmentsQuery, message: mensagemDeErro(error, 'Não foi possível alterar o dentista') })
    } finally {
      setChangingId('')
    }
  }

  function editarProcedimento(procedure) {
    setProcedureNotice('')
    setProceduresError('')
    setProcedureDraft(procedure
      ? { id: procedure._id, nome: procedure.nome, descricao: procedure.descricao, duracaoMin: String(procedure.duracaoMin) }
      : { id: '', nome: '', descricao: '', duracaoMin: '' })
  }

  async function salvarProcedimento(event) {
    event.preventDefault()
    setProcedureSaving(true)
    setProceduresError('')
    setProcedureNotice('')
    const { id, ...dados } = procedureDraft
    dados.duracaoMin = Number(dados.duracaoMin)
    try {
      await (id ? atualizarProcedimento(id, dados) : criarProcedimento(dados))
      setProcedureNotice(id ? 'Procedimento atualizado.' : 'Procedimento criado.')
      setProcedureDraft(null)
      setProcedureRefreshVersion((version) => version + 1)
    } catch (error) {
      setProceduresError(mensagemDeErro(error, 'Não foi possível salvar o procedimento'))
    } finally {
      setProcedureSaving(false)
    }
  }

  async function handleProcedureDeactivate(procedure) {
    setProcedureActionId(procedure._id)
    setProceduresError('')
    setProcedureNotice('')
    try {
      await desativarProcedimento(procedure._id)
      setProcedureNotice('Procedimento desativado. Agendamentos e referências históricas foram preservados.')
      setProcedureRefreshVersion((version) => version + 1)
    } catch (error) {
      setProceduresError(mensagemDeErro(error, 'Não foi possível desativar o procedimento'))
    } finally {
      setProcedureActionId('')
    }
  }

  if (checkingSession) {
    return <main className="grid min-h-screen place-items-center px-6 text-sm text-ink-muted" aria-live="polite">Verificando sessão…</main>
  }

  if (admin) {
    return (
      <main className="min-h-screen bg-surface px-5 py-8 text-ink sm:py-12">
        <section className="mx-auto max-w-5xl">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Durante Odonto</p>
              <h1 className="mt-2 text-3xl font-semibold">Agenda administrativa</h1>
              <p className="mt-2 text-sm text-ink-muted">Sessão autenticada como <strong className="text-ink">{admin.email}</strong>.</p>
            </div>
            <button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:border-accent" type="button" onClick={handleLogout}>Encerrar sessão</button>
          </header>

          <div className="mt-8 flex flex-wrap gap-2 border-b border-border pb-4" role="tablist" aria-label="Área administrativa">
            <button className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === 'agenda' ? 'bg-accent text-white' : 'bg-white text-ink'}`} role="tab" aria-selected={view === 'agenda'} type="button" onClick={() => setView('agenda')}>Agenda</button>
            <button className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === 'pendentes' ? 'bg-accent text-white' : 'bg-white text-ink'}`} role="tab" aria-selected={view === 'pendentes'} type="button" onClick={() => setView('pendentes')}>Pendentes</button>
            <button className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === 'procedimentos' ? 'bg-accent text-white' : 'bg-white text-ink'}`} role="tab" aria-selected={view === 'procedimentos'} type="button" onClick={() => setView('procedimentos')}>Procedimentos</button>
            <button className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === 'dentistas' ? 'bg-accent text-white' : 'bg-white text-ink'}`} role="tab" aria-selected={view === 'dentistas'} type="button" onClick={() => setView('dentistas')}>Dentistas</button>
          </div>

          {(view === 'agenda' || view === 'pendentes') && <div className="mt-5 grid gap-4 rounded-xl border border-border bg-surface-elevated p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            {view === 'agenda' && <label className="text-sm font-medium" htmlFor="agenda-date">Data da agenda<input id="agenda-date" className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>}
            {view === 'pendentes' && <p className="text-sm font-medium">Solicitações aguardando decisão</p>}
            <label className="text-sm font-medium" htmlFor="agenda-dentist">Filtrar por dentista<select id="agenda-dentist" className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" value={dentistId} onChange={(event) => setDentistId(event.target.value)}><option value="">Todos os dentistas</option>{dentists.map((dentist) => <option key={dentist._id} value={dentist._id}>{dentist.nome}</option>)}</select></label>
            <button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:border-accent" type="button" disabled={appointmentsLoading} onClick={() => setRefreshVersion((version) => version + 1)}>Atualizar agenda</button>
          </div>}
          {dentistsError && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="alert">{dentistsError}</p>}
          {notice && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{notice}</p>}
          {appointmentsError && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{appointmentsError}</p>}

          {view === 'dentistas' ? (
            <section className="mt-6 space-y-4" aria-live="polite" aria-busy={!dentistsLoaded}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="text-xl font-semibold">Equipe odontológica</h2><p className="mt-1 text-sm text-ink-muted">Os horários configurados alimentam a disponibilidade de cada profissional.</p></div>
                <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-deep" type="button" onClick={() => editarDentista(null)}>Novo dentista</button>
              </div>
              {dentistNotice && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{dentistNotice}</p>}
              {!dentistsLoaded && !dentistsError && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Carregando dentistas…</p>}
              {dentistsLoaded && !dentistsError && dentists.length === 0 && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Nenhum dentista cadastrado.</p>}
              {dentistsLoaded && dentists.map((dentist) => (
                <article key={dentist._id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-white p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-semibold">{dentist.nome}</h3><span className={`rounded-full px-3 py-1 text-xs font-semibold ${dentist.ativo ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{dentist.ativo ? 'Ativo' : 'Inativo'}</span></div>
                    <p className="mt-1 text-sm text-ink-muted">CRO {dentist.cro}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{dentist.descricao}</p>
                    <p className="mt-3 text-sm"><strong>Especialidades:</strong> {(dentist.especialidades ?? []).join(', ') || 'Não informadas'}</p>
                    <p className="mt-2 text-sm"><strong>Expediente:</strong> {(dentist.expediente ?? []).length ? (dentist.expediente ?? []).map((turno) => `${['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][turno.diaSemana]} ${turno.inicio}–${turno.fim}`).join(' · ') : 'Sem horários configurados'}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-accent" type="button" onClick={() => editarDentista(dentist)}>Editar</button>
                    {dentist.ativo && <button className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800 hover:border-red-500 disabled:opacity-50" type="button" disabled={Boolean(dentistActionId)} onClick={() => handleDentistDeactivate(dentist)}>{dentistActionId === dentist._id ? 'Desativando…' : 'Desativar'}</button>}
                  </div>
                </article>
              ))}
              {dentistDraft && <form className="space-y-4 rounded-xl border border-border bg-surface-elevated p-5" onSubmit={salvarDentista}>
                <h3 className="text-lg font-semibold">{dentistDraft.id ? 'Editar dentista' : 'Novo dentista'}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium">Nome<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" required minLength={2} maxLength={120} value={dentistDraft.nome} onChange={(event) => setDentistDraft({ ...dentistDraft, nome: event.target.value })} /></label>
                  <label className="block text-sm font-medium">CRO<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" required minLength={3} maxLength={40} value={dentistDraft.cro} onChange={(event) => setDentistDraft({ ...dentistDraft, cro: event.target.value })} /></label>
                </div>
                <label className="block text-sm font-medium">Descrição<textarea className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" required minLength={1} maxLength={2000} rows={3} value={dentistDraft.descricao} onChange={(event) => setDentistDraft({ ...dentistDraft, descricao: event.target.value })} /></label>
                <label className="block text-sm font-medium">Especialidades <span className="font-normal text-ink-muted">(separadas por vírgula)</span><input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" maxLength={1600} value={dentistDraft.especialidades} onChange={(event) => setDentistDraft({ ...dentistDraft, especialidades: event.target.value })} /></label>
                <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={dentistDraft.ativo} onChange={(event) => setDentistDraft({ ...dentistDraft, ativo: event.target.checked })} />Dentista ativo</label>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-semibold">Expediente semanal</h4><button className="rounded-lg border border-border px-3 py-2 text-sm font-semibold" type="button" disabled={dentistDraft.expediente.length >= 14} onClick={() => setDentistDraft({ ...dentistDraft, expediente: [...dentistDraft.expediente, { diaSemana: '1', inicio: '09:00', fim: '17:00' }] })}>Adicionar turno</button></div>
                  {dentistDraft.expediente.map((turno, index) => <div className="grid gap-3 rounded-lg border border-border bg-white p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end" key={`${index}-${turno.diaSemana}`}>
                    <label className="text-sm font-medium">Dia<select className="mt-1 block w-full rounded-lg border border-border px-3 py-2" value={turno.diaSemana} onChange={(event) => setDentistDraft({ ...dentistDraft, expediente: dentistDraft.expediente.map((item, itemIndex) => itemIndex === index ? { ...item, diaSemana: event.target.value } : item) })}>{['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'].map((day, dayIndex) => <option key={day} value={dayIndex}>{day}</option>)}</select></label>
                    <label className="text-sm font-medium">Início<input className="mt-1 block w-full rounded-lg border border-border px-3 py-2" type="time" required value={turno.inicio} onChange={(event) => setDentistDraft({ ...dentistDraft, expediente: dentistDraft.expediente.map((item, itemIndex) => itemIndex === index ? { ...item, inicio: event.target.value } : item) })} /></label>
                    <label className="text-sm font-medium">Fim<input className="mt-1 block w-full rounded-lg border border-border px-3 py-2" type="time" required value={turno.fim} onChange={(event) => setDentistDraft({ ...dentistDraft, expediente: dentistDraft.expediente.map((item, itemIndex) => itemIndex === index ? { ...item, fim: event.target.value } : item) })} /></label>
                    <button className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800" type="button" onClick={() => setDentistDraft({ ...dentistDraft, expediente: dentistDraft.expediente.filter((_, itemIndex) => itemIndex !== index) })}>Remover</button>
                  </div>)}
                  {dentistDraft.expediente.length === 0 && <p className="text-sm text-ink-muted">Nenhum turno configurado.</p>}
                </div>
                <div className="flex gap-2"><button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="submit" disabled={dentistSaving}>{dentistSaving ? 'Salvando…' : 'Salvar dentista'}</button><button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold" type="button" disabled={dentistSaving} onClick={() => setDentistDraft(null)}>Cancelar</button></div>
              </form>}
            </section>
          ) : view === 'procedimentos' ? (
            <section className="mt-6 space-y-4" aria-live="polite" aria-busy={proceduresLoading}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Procedimentos cadastrados</h2>
                <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-deep" type="button" onClick={() => editarProcedimento(null)}>Novo procedimento</button>
              </div>
              {procedureNotice && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{procedureNotice}</p>}
              {proceduresError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{proceduresError}</p>}
              {proceduresLoading && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Carregando procedimentos…</p>}
              {!proceduresLoading && !proceduresError && procedures.length === 0 && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Nenhum procedimento cadastrado.</p>}
              {!proceduresLoading && procedures.map((procedure) => (
                <article key={procedure._id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-white p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-semibold">{procedure.nome}</h3><span className={`rounded-full px-3 py-1 text-xs font-semibold ${procedure.ativo ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{procedure.ativo ? 'Ativo' : 'Inativo'}</span></div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{procedure.descricao}</p>
                    <p className="mt-3 text-sm font-semibold">Duração: {procedure.duracaoMin} min</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-accent" type="button" onClick={() => editarProcedimento(procedure)}>Editar</button>
                    {procedure.ativo && <button className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800 hover:border-red-500 disabled:opacity-50" type="button" disabled={Boolean(procedureActionId)} onClick={() => handleProcedureDeactivate(procedure)}>{procedureActionId === procedure._id ? 'Desativando…' : 'Desativar'}</button>}
                  </div>
                </article>
              ))}
              {procedureDraft && <form className="space-y-4 rounded-xl border border-border bg-surface-elevated p-5" onSubmit={salvarProcedimento}>
                <h3 className="text-lg font-semibold">{procedureDraft.id ? 'Editar procedimento' : 'Novo procedimento'}</h3>
                <label className="block text-sm font-medium">Nome<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" required minLength={2} maxLength={120} value={procedureDraft.nome} onChange={(event) => setProcedureDraft({ ...procedureDraft, nome: event.target.value })} /></label>
                <label className="block text-sm font-medium">Descrição<textarea className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" required minLength={1} maxLength={2000} rows={4} value={procedureDraft.descricao} onChange={(event) => setProcedureDraft({ ...procedureDraft, descricao: event.target.value })} /></label>
                <label className="block text-sm font-medium">Duração (minutos)<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-2" type="number" required min="1" max="480" step="1" value={procedureDraft.duracaoMin} onChange={(event) => setProcedureDraft({ ...procedureDraft, duracaoMin: event.target.value })} /></label>
                <div className="flex gap-2"><button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="submit" disabled={procedureSaving}>{procedureSaving ? 'Salvando…' : 'Salvar'}</button><button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold" type="button" disabled={procedureSaving} onClick={() => setProcedureDraft(null)}>Cancelar</button></div>
              </form>}
            </section>
          ) : <section className="mt-6 space-y-3" aria-live="polite" aria-busy={appointmentsLoading}>
            <h2 className="text-xl font-semibold">{view === 'agenda' ? `Agenda de ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'long' }).format(new Date(`${date}T12:00:00-03:00`))}` : 'Agendamentos pendentes'}</h2>
            {appointmentsLoading && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Carregando agendamentos…</p>}
            {!appointmentsLoading && !appointmentsError && appointments.length === 0 && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">{view === 'agenda' ? 'Não há agendamentos nesta data para o filtro selecionado.' : 'Não há agendamentos pendentes para o filtro selecionado.'}</p>}
            {!appointmentsLoading && appointments.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} dentists={dentists} onDentistChange={handleDentistChange} onStatusChange={handleStatusChange} changing={changingId === appointment._id} />)}
          </section>}
        </section>
      </main>
    )
  }

  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5 py-12 text-ink">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface-elevated p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Durante Odonto</p>
        <h1 className="mt-3 text-3xl font-semibold">Acesso administrativo</h1>
        <p className="mt-2 text-sm text-ink-muted">Entre com as credenciais de administrador.</p>
        <form className="mt-8 space-y-5" onSubmit={handleLogin}>
          <label className="block text-sm font-medium" htmlFor="admin-email">E-mail<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-3 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="block text-sm font-medium" htmlFor="admin-password">Senha<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-3 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" id="admin-password" name="senha" type="password" autoComplete="current-password" required value={senha} onChange={(event) => setSenha(event.target.value)} /></label>
          {errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{errorMessage}</p>}
          <button className="w-full rounded-lg bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-deep disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" type="submit" disabled={submitting}>{submitting ? 'Verificando…' : 'Entrar'}</button>
        </form>
      </section>
    </main>
  )
}
