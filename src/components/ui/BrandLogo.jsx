import { ToothLogoIcon } from '../icons/Icons'
import { CLINIC_INFO } from '../../data/clinicData'

const SIZE_STYLES = {
  sm: { iconClass: 'size-[22px]', text: 'text-[15px] leading-[20px]' },
  md: { iconClass: 'size-[24px]', text: 'text-[16px] leading-[20px]' },
  lg: { iconClass: 'size-[28px]', text: 'text-[18px] leading-[22px]' },
  responsive: {
    iconClass: 'size-[24px] lg:size-[28px]',
    text: 'text-[16px] leading-[20px] lg:text-[18px] lg:leading-[22px]',
  },
}

export function BrandLogo({
  size = 'lg',
  href = '#inicio',
  className = '',
  mobileName,
}) {
  const config = SIZE_STYLES[size] ?? SIZE_STYLES.lg

  return (
    <a
      href={href}
      aria-label={CLINIC_INFO.name}
      className={`inline-flex items-center gap-[10px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-sm ${className}`}
    >
      <ToothLogoIcon className={config.iconClass} />
      {mobileName ? (
        <>
          <span
            aria-hidden="true"
            className={`font-semibold tracking-[-0.02em] text-ink md:hidden ${config.text}`}
          >
            {mobileName}
          </span>
          <span
            aria-hidden="true"
            className={`hidden font-semibold tracking-[-0.02em] text-ink md:inline ${config.text}`}
          >
            {CLINIC_INFO.name}
          </span>
        </>
      ) : (
        <span
          className={`font-semibold tracking-[-0.02em] text-ink ${config.text}`}
        >
          {CLINIC_INFO.name}
        </span>
      )}
    </a>
  )
}
