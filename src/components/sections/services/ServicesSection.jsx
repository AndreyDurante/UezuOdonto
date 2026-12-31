import { useMemo, useState } from 'react'
import { PROCEDURES_CATALOG } from '../../../data/clinicData'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import { SectionHeader } from '../../ui/SectionHeader'
import { ArrowRightIcon } from '../../icons/Icons'
import { ServiceCard } from './ServiceCard'
import { EvaluationCtaCard } from './EvaluationCtaCard'
import { CatalogModal } from './CatalogModal'

export function ServicesSection({ procedures, loading, error, onRetry, onSelectService }) {
  const [catalogOpen, setCatalogOpen] = useState(false)

  const services = useMemo(() => procedures.map((procedure, index) => {
    const presentation = PROCEDURES_CATALOG.find(
      (item) => item.name.trim().toLocaleLowerCase('pt-BR') === procedure.nome.trim().toLocaleLowerCase('pt-BR'),
    )
    return {
      ...presentation,
      ...procedure,
      id: procedure._id,
      name: procedure.nome,
      description: procedure.descricao,
      durationMin: procedure.duracaoMin,
      code: presentation?.code ?? String(index + 1).padStart(2, '0'),
      badgeLabel: `${procedure.duracaoMin} min`,
      subtitle: presentation?.subtitle ?? '',
      idealFor: presentation?.idealFor ?? '',
      icon: presentation?.icon ?? 'tooth',
      featured: presentation?.featured ?? index < 5,
    }
  }), [procedures])

  const highlightedServices = services.filter((service) => service.featured)
  const featuredServices = highlightedServices.length > 0
    ? highlightedServices
    : services.slice(0, 5)
  const catalogSummary = loading
    ? 'Carregando procedimentos disponíveis.'
    : error
      ? 'Não foi possível carregar o catálogo de procedimentos.'
      : `Catálogo com ${services.length} ${services.length === 1 ? 'procedimento' : 'procedimentos'}.`

  const handleEvaluationClick = () => {
    const evaluation = services.find((service) =>
      service.name.toLocaleLowerCase('pt-BR').includes('avalia'),
    )
    const selected = evaluation ?? services[0]
    if (selected) onSelectService(selected)
  }

  return (
    <Section id="servicos" surface="default">
      <Container className="flex flex-col gap-[32px] lg:gap-[48px]">
        <SectionHeader
          kicker="SERVIÇOS"
          title={<>Especialidades essenciais,<br className="hidden sm:inline" /> sem excessos.</>}
          rightSlot={
            <p className="text-[15px] lg:text-[16px] leading-[24px] lg:leading-[26px] max-w-[380px] text-ink-muted">
              Não exibimos preços no site — solicite avaliação ou orçamento pelo WhatsApp. {catalogSummary}
            </p>
          }
        />

        {loading && <p role="status" className="text-[14px] text-ink-muted">Carregando procedimentos...</p>}
        {!loading && error && (
          <div role="alert" className="flex flex-col items-start gap-[10px] rounded-md border border-border-blue bg-surface-elevated p-[20px] text-[14px] text-ink-muted">
            <p>Não foi possível carregar os procedimentos: {error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer font-medium text-accent-deep underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Tentar novamente
            </button>
          </div>
        )}
        {!loading && !error && services.length === 0 && (
          <p className="text-[14px] text-ink-muted">Nenhum procedimento está disponível no momento.</p>
        )}

        {!loading && !error && services.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px] lg:gap-[24px]">
              {featuredServices.map((service) => (
                <ServiceCard key={service.id} service={service} onSelect={onSelectService} />
              ))}
              <EvaluationCtaCard onScheduleEvaluation={handleEvaluationClick} />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-[12px] pt-[4px] lg:pt-[12px]">
              <span className="text-[13px] leading-[16px] text-ink-subtle">
                Exibindo {featuredServices.length} procedimentos em destaque de {services.length} disponíveis no catálogo.
              </span>
              <button
                type="button"
                onClick={() => setCatalogOpen(true)}
                className="inline-flex items-center gap-[6px] text-[14px] font-medium leading-[18px] text-accent-deep hover:text-ink transition-colors w-fit cursor-pointer"
              >
                <span>Ver catálogo completo</span>
                <ArrowRightIcon size={15} />
              </button>
            </div>
          </>
        )}
      </Container>

      <CatalogModal
        isOpen={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        onSelectService={onSelectService}
        procedures={services}
      />
    </Section>
  )
}
