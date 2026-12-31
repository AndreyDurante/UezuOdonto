import { CLINIC_INFO } from '../../../data/clinicData'
import { InstagramIcon } from '../../icons/Icons'

export function InstagramPill({ className = '' }) {
  return (
    <div className={`flex items-center gap-[10px] ${className}`}>
      <span className="text-[13px] lg:text-[14px] leading-[20px] text-ink-muted whitespace-nowrap">
        Veja também em:
      </span>
      <a
        href={CLINIC_INFO.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-[7px] px-[14px] py-[7px] rounded-pill bg-surface-elevated border border-border-blue text-[13px] font-semibold leading-[18px] text-accent-deep hover:bg-surface-blue-strong transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <InstagramIcon size={15} />
        <span>{CLINIC_INFO.instagramHandle}</span>
      </a>
    </div>
  )
}
