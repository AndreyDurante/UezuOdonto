import { useEffect, useState } from 'react'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { ApiError } from '../services/apiClient'
import { entrarAdmin, obterSessaoAdmin, sairAdmin } from '../services/adminApi'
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

export function AdminPage() {
  const [admin, setAdmin] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [senhaVisivel, setSenhaVisivel] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [view, setView] = useState('dentistas')

  const [dentists, setDentists] = useState([])
  const [dentistsLoaded, setDentistsLoaded] = useState(false)
  const [dentistsError, setDentistsError] = useState('')
  const [dentistDraft, setDentistDraft] = useState(null)
  const [dentistSaving, setDentistSaving] = useState(false)
  const [dentistActionId, setDentistActionId] = useState('')
  const [dentistNotice, setDentistNotice] = useState('')

  const [procedures, setProcedures] = useState([])
  const [proceduresLoaded, setProceduresLoaded] = useState(false)
  const [proceduresError, setProceduresError] = useState('')
  const [procedureDraft, setProcedureDraft] = useState(null)
  const [procedureSaving, setProcedureSaving] = useState(false)
  const [procedureActionId, setProcedureActionId] = useState('')
  const [procedureNotice, setProcedureNotice] = useState('')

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

  useEffect(() => {
    if (!admin || view !== 'procedimentos' || proceduresLoaded) return undefined
    let active = true
    listarProcedimentosAdmin()
      .then((items) => {
        if (!active) return
        if (!Array.isArray(items)) throw new Error('O servidor retornou uma lista inválida.')
        setProcedures(items)
        setProceduresLoaded(true)
      })
      .catch((error) => { if (active) setProceduresError(mensagemDeErro(error, 'Não foi possível carregar os procedimentos')) })
    return () => { active = false }
  }, [admin, view, proceduresLoaded])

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
        }
      : { id: '', nome: '', cro: '', descricao: '', especialidades: '', ativo: true })
  }

  async function salvarDentista(event) {
    event.preventDefault()
    setDentistSaving(true)
    setDentistsError('')
    setDentistNotice('')
    const { id, ...dados } = dentistDraft
    dados.especialidades = dados.especialidades.split(',').map((item) => item.trim()).filter(Boolean)
    try {
      const savedDentist = await (id ? atualizarDentista(id, dados) : criarDentista(dados))
      setDentists((items) => [...items.filter((item) => item._id !== savedDentist._id), savedDentist].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
      setDentistsLoaded(true)
      setDentistNotice(id ? 'Dentista atualizado.' : 'Dentista criado.')
      setDentistDraft(null)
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
      setDentistNotice('Dentista desativado. O cadastro e os dados existentes foram preservados.')
    } catch (error) {
      setDentistsError(mensagemDeErro(error, 'Não foi possível desativar o dentista'))
    } finally {
      setDentistActionId('')
    }
  }

  function editarProcedimento(procedure) {
    setProcedureNotice('')
    setProceduresError('')
    setProcedureDraft(procedure
      ? { id: procedure._id, nome: procedure.nome, descricao: procedure.descricao }
      : { id: '', nome: '', descricao: '' })
  }

  async function salvarProcedimento(event) {
    event.preventDefault()
    setProcedureSaving(true)
    setProceduresError('')
    setProcedureNotice('')
    const { id, ...dados } = procedureDraft
    try {
      const savedProcedure = await (id ? atualizarProcedimento(id, dados) : criarProcedimento(dados))
      setProcedures((items) => [...items.filter((item) => item._id !== savedProcedure._id), savedProcedure].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
      setProceduresLoaded(true)
      setProcedureNotice(id ? 'Procedimento atualizado.' : 'Procedimento criado.')
      setProcedureDraft(null)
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
      const updatedProcedure = await desativarProcedimento(procedure._id)
      setProcedures((items) => items.map((item) => item._id === updatedProcedure._id ? updatedProcedure : item))
      setProcedureNotice('Procedimento desativado. O cadastro e os dados existentes foram preservados.')
    } catch (error) {
      setProceduresError(mensagemDeErro(error, 'Não foi possível desativar o procedimento'))
    } finally {
      setProcedureActionId('')
    }
  }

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

  if (checkingSession) {
    return <main className="grid min-h-screen place-items-center px-6 text-sm text-ink-muted" aria-live="polite">Verificando sessão…</main>
  }

  if (admin) {
    return (
      <main className="min-h-screen bg-surface px-5 py-8 text-ink sm:py-12">
        <section className="mx-auto max-w-5xl">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Consultório Odontológico Uezu</p>
              <h1 className="mt-2 text-3xl font-semibold">Administração</h1>
              <p className="mt-2 text-sm text-ink-muted">Sessão autenticada como <strong className="text-ink">{admin.email}</strong>.</p>
            </div>
            <button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:border-accent" type="button" onClick={handleLogout}>Encerrar sessão</button>
          </header>

          <div className="mt-8 flex flex-wrap gap-2 border-b border-border pb-4" role="tablist" aria-label="Área administrativa">
            <button className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === 'dentistas' ? 'bg-accent text-white' : 'bg-white text-ink'}`} role="tab" aria-selected={view === 'dentistas'} type="button" onClick={() => setView('dentistas')}>Dentistas</button>
            <button className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === 'procedimentos' ? 'bg-accent text-white' : 'bg-white text-ink'}`} role="tab" aria-selected={view === 'procedimentos'} type="button" onClick={() => setView('procedimentos')}>Procedimentos</button>
          </div>

          {view === 'dentistas' ? (
            <section className="mt-6 space-y-4" aria-live="polite" aria-busy={!dentistsLoaded}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Equipe odontológica</h2>
                <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-deep" type="button" onClick={() => editarDentista(null)}>Novo dentista</button>
              </div>
              {dentistNotice && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{dentistNotice}</p>}
              {dentistsError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{dentistsError}</p>}
              {!dentistsLoaded && !dentistsError && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Carregando dentistas…</p>}
              {dentistsLoaded && !dentistsError && dentists.length === 0 && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Nenhum dentista cadastrado.</p>}
              {dentistsLoaded && dentists.map((dentist) => (
                <article key={dentist._id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-white p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-semibold">{dentist.nome}</h3><span className={`rounded-full px-3 py-1 text-xs font-semibold ${dentist.ativo ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{dentist.ativo ? 'Ativo' : 'Inativo'}</span></div>
                    <p className="mt-1 text-sm text-ink-muted">CRO {dentist.cro}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{dentist.descricao}</p>
                    <p className="mt-3 text-sm"><strong>Especialidades:</strong> {(dentist.especialidades ?? []).join(', ') || 'Não informadas'}</p>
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
                <div className="flex gap-2"><button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="submit" disabled={dentistSaving}>{dentistSaving ? 'Salvando…' : 'Salvar dentista'}</button><button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold" type="button" disabled={dentistSaving} onClick={() => setDentistDraft(null)}>Cancelar</button></div>
              </form>}
            </section>
          ) : (
            <section className="mt-6 space-y-4" aria-live="polite" aria-busy={!proceduresLoaded}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Procedimentos cadastrados</h2>
                <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-deep" type="button" onClick={() => editarProcedimento(null)}>Novo procedimento</button>
              </div>
              {procedureNotice && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{procedureNotice}</p>}
              {proceduresError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{proceduresError}</p>}
              {!proceduresLoaded && !proceduresError && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Carregando procedimentos…</p>}
              {proceduresLoaded && !proceduresError && procedures.length === 0 && <p className="rounded-xl border border-border bg-white p-5 text-sm text-ink-muted" role="status">Nenhum procedimento cadastrado.</p>}
              {proceduresLoaded && procedures.map((procedure) => (
                <article key={procedure._id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-white p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-semibold">{procedure.nome}</h3><span className={`rounded-full px-3 py-1 text-xs font-semibold ${procedure.ativo ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{procedure.ativo ? 'Ativo' : 'Inativo'}</span></div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{procedure.descricao}</p>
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
                <div className="flex gap-2"><button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="submit" disabled={procedureSaving}>{procedureSaving ? 'Salvando…' : 'Salvar'}</button><button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold" type="button" disabled={procedureSaving} onClick={() => setProcedureDraft(null)}>Cancelar</button></div>
              </form>}
            </section>
          )}
        </section>
      </main>
    )
  }

  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5 py-12 text-ink">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface-elevated p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">CONSULTÓRIO Odontológico Uezu</p>
        <h1 className="mt-3 text-3xl font-semibold">Acesso administrativo</h1>
        <p className="mt-2 text-sm text-ink-muted">Entre com as credenciais de administrador.</p>
        <form className="mt-8 space-y-5" onSubmit={handleLogin}>
          <label className="block text-sm font-medium" htmlFor="admin-email">E-mail<input className="mt-2 block w-full rounded-lg border border-border bg-white px-3 py-3 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <div>
            <label className="block text-sm font-medium" htmlFor="admin-password">Senha</label>
            <span className="relative mt-2 block"><input className="block w-full rounded-lg border border-border bg-white px-3 py-3 pr-12 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" id="admin-password" name="senha" type={senhaVisivel ? 'text' : 'password'} autoComplete="current-password" required value={senha} onChange={(event) => setSenha(event.target.value)} /><button className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent" type="button" aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={senhaVisivel} onClick={() => setSenhaVisivel((visivel) => !visivel)}>{senhaVisivel ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}</button></span>
          </div>
          {errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{errorMessage}</p>}
          <button className="w-full rounded-lg bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-deep disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" type="submit" disabled={submitting}>{submitting ? 'Verificando…' : 'Entrar'}</button>
        </form>
      </section>
    </main>
  )
}
