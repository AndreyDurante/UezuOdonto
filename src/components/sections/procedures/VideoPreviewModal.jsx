import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { CloseIcon, InstagramIcon, PlayTriangleIcon } from '../../icons/Icons'
import { CLINIC_INFO } from '../../../data/clinicData'

export function VideoPreviewModal({ video, onClose, onSchedule }) {
  if (!video) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-[20px] backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] rounded-[20px] bg-surface-elevated border border-border-blue overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-[24px] py-[16px] border-b border-border">
          <div className="flex items-center gap-[10px]">
            <Badge variant="soft">{video.category}</Badge>
            <span className="text-[12px] font-medium text-ink-subtle">
              Duração: {video.duration}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar prévia do vídeo"
            className="flex items-center justify-center size-[34px] rounded-pill bg-surface border border-border text-ink-muted hover:text-ink cursor-pointer"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="flex flex-col items-center justify-center h-[240px] sm:h-[300px] bg-surface-blue-strong px-[24px] text-center gap-[12px]">
          <span className="flex items-center justify-center size-[64px] rounded-pill bg-surface-elevated border border-border-blue text-accent-deep">
            <PlayTriangleIcon size={22} className="translate-x-[1px]" />
          </span>
          <p className="text-[14px] font-medium text-accent-deep max-w-[420px]">
            Vídeo demonstrativo reservado para a mídia real do consultório.
          </p>
        </div>

        <div className="flex flex-col gap-[16px] p-[24px]">
          <div className="flex flex-col gap-[6px]">
            <h3
              id="video-modal-title"
              className="text-[20px] font-medium tracking-[-0.02em] text-ink"
            >
              {video.title}
            </h3>
            <p className="text-[14px] leading-[22px] text-ink-muted">
              {video.shortDescription}
            </p>
          </div>

          <div className="rounded-md bg-surface-blue border border-border-blue p-[14px]">
            <span className="block text-[12px] font-semibold tracking-[0.04em] uppercase text-accent-deep mb-[4px]">
              Resultado esperado
            </span>
            <p className="text-[13px] leading-[20px] text-ink-muted">
              {video.result}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-[12px] pt-[4px]">
            <a
              href={CLINIC_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-[8px] text-[13px] font-medium text-accent-deep hover:text-ink"
            >
              <InstagramIcon size={15} />
              <span>Ver mais em {CLINIC_INFO.instagramHandle}</span>
            </a>

            <Button
              size="md"
              onClick={() => {
                onClose()
                onSchedule()
              }}
            >
              Agendar avaliação
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
