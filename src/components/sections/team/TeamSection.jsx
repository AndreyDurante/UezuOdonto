import { useState } from 'react'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import { SectionHeader } from '../../ui/SectionHeader'
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons/Icons'
import { DentistCard } from './DentistCard'

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

function toTeamMember(dentist) {
  const initials = dentist.nome
    .replace(/^(Dra?\.\s*)/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
  const shifts = (dentist.expediente ?? []).map(
    ({ diaSemana, inicio, fim }) => `${WEEKDAYS[diaSemana]} ${inicio}–${fim}`,
  )

  return {
    id: dentist._id,
    initials,
    name: dentist.nome,
    cro: dentist.cro,
    specialty: dentist.especialidades?.join(' · ') || 'Odontologia',
    description: dentist.descricao,
    schedule: shifts.length ? shifts.join(' · ') : 'Consulte a disponibilidade da agenda',
  }
}

export function TeamSection({ dentists, loading, error, onRetry }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const members = dentists.map(toTeamMember)
  const total = members.length
  const spotlightIndex = total ? activeIndex % total : 0

  const handlePrev = () => {
    if (total) setActiveIndex((prev) => (prev - 1 + total) % total)
  }

  const handleNext = () => {
    if (total) setActiveIndex((prev) => (prev + 1) % total)
  }

  // Rotate array on desktop so carousel arrows smoothly cycle the spotlight
  const orderedMembers = [
    ...members.slice(spotlightIndex),
    ...members.slice(0, spotlightIndex),
  ]

  return (
    <Section id="equipe" surface="default">
      <Container className="flex flex-col gap-[32px] lg:gap-[48px]">
        <SectionHeader
          kicker="EQUIPE"
          title="Dentistas experientes em diversas frentes."
          subtitle="Profissionais com agendas próprias e atendimento coordenado — escolha seu dentista no agendamento ou deixe a atribuição automática."
          rightSlot={
            <div className="hidden lg:flex items-center gap-[10px] pb-[4px]">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Profissional anterior"
                className="flex items-center justify-center rounded-pill size-[42px] bg-surface-elevated border border-border text-ink-subtle hover:border-border-blue hover:text-accent-deep transition-colors cursor-pointer"
              >
                <ChevronLeftIcon size={16} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Próximo profissional"
                className="flex items-center justify-center rounded-pill size-[42px] bg-surface-blue border border-border-blue text-accent-deep hover:bg-surface-blue-strong transition-colors cursor-pointer"
              >
                <ChevronRightIcon size={16} />
              </button>
            </div>
          }
        />

        {loading && <p role="status" className="text-[14px] text-ink-muted">Carregando equipe...</p>}
        {!loading && error && (
          <div role="alert" className="flex flex-col items-start gap-[8px] text-[14px] text-ink-muted">
            <p>Não foi possível carregar a equipe de dentistas: {error}</p>
            <button type="button" onClick={onRetry} className="cursor-pointer font-medium text-accent-deep underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Tentar novamente</button>
          </div>
        )}
        {!loading && !error && members.length === 0 && (
          <p role="status" className="text-[14px] text-ink-muted">Nenhum dentista está disponível no momento.</p>
        )}
        {!loading && !error && members.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px] lg:gap-[24px]">
              {orderedMembers.map((member, idx) => (
                <DentistCard key={member.id} member={member} isHighlighted={idx === 0 && spotlightIndex !== 0} />
              ))}
            </div>

        <div className="hidden lg:flex items-center justify-center gap-[8px]" role="tablist" aria-label="Indicadores do carrossel da equipe">
          {members.map((member, idx) => {
            const isActive = idx === spotlightIndex
            return (
              <button
                key={member.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Destacar ${member.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-[6px] rounded-pill transition-all cursor-pointer ${
                  isActive ? 'w-[24px] bg-accent' : 'w-[6px] bg-border-blue hover:bg-accent-soft'
                }`}
              />
            )
          })}
            </div>
          </>
        )}
      </Container>
    </Section>
  )
}
