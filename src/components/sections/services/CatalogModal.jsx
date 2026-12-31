import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { ArrowRightIcon, CloseIcon, ServiceIcon } from '../../icons/Icons'

export function CatalogModal({ isOpen, onClose, onSelectService, procedures }) {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-[16px] sm:p-[24px] backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-[900px] max-h-[88vh] rounded-[20px] bg-surface border border-border-blue overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-[16px] p-[24px] bg-surface-elevated border-b border-border">
          <div className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium tracking-[0.08em] uppercase text-accent-deep">
              CATÁLOGO COMPLETO · {procedures.length} {procedures.length === 1 ? 'PROCEDIMENTO' : 'PROCEDIMENTOS'}
            </span>
            <h3 id="catalog-modal-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">
              Todos os tratamentos disponíveis
            </h3>
            <p className="text-[13px] leading-[20px] text-ink-muted">
              Não exibimos preços no site — selecione um procedimento para solicitar avaliação ou orçamento pelo WhatsApp.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar catálogo"
            className="flex items-center justify-center size-[36px] shrink-0 rounded-pill bg-surface border border-border text-ink-muted hover:text-ink cursor-pointer"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="overflow-y-auto p-[20px] sm:p-[24px] grid grid-cols-1 md:grid-cols-2 gap-[14px]">
          {procedures.map((service) => (
            <div key={service.id} className="flex flex-col justify-between p-[20px] rounded-[16px] bg-surface-elevated border border-border gap-[14px]">
              <div className="flex flex-col gap-[10px]">
                <div className="flex items-center justify-between gap-[8px]">
                  <div className="flex items-center justify-center size-[34px] rounded-md bg-surface-blue border border-border-blue text-accent-deep">
                    <ServiceIcon name={service.icon} size={18} />
                  </div>
                  <Badge variant="soft">{service.code} · {service.durationMin} min</Badge>
                </div>
                <div>
                  <h4 className="text-[16px] font-medium text-ink">{service.name}</h4>
                  {service.subtitle && <span className="text-[13px] font-medium text-accent-deep">{service.subtitle}</span>}
                </div>
                <p className="text-[13px] leading-[20px] text-ink-muted">{service.description}</p>
              </div>

              <div className="flex items-center justify-between gap-[12px] pt-[12px] border-t border-border">
                {service.idealFor && <span className="text-[12px] text-ink-subtle truncate">Ideal para: {service.idealFor}</span>}
                <Button
                  size="sm"
                  className="ml-auto"
                  onClick={() => {
                    onClose()
                    onSelectService(service)
                  }}
                >
                  <span>Agendar</span>
                  <ArrowRightIcon size={13} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
