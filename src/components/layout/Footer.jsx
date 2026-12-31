import { CLINIC_INFO, NAV_ITEMS } from '../../data/clinicData'
import { BrandLogo } from '../ui/BrandLogo'

export function Footer() {
  return (
    <footer className="w-full bg-surface border-t border-border">
      <div className="w-full max-w-[1440px] mx-auto px-[20px] md:px-[40px] lg:px-[80px] py-[28px] lg:py-[36px] flex flex-col lg:flex-row items-center justify-between gap-[16px]">
        <div className="flex items-center lg:w-[260px] shrink-0">
          <BrandLogo size="sm" />
        </div>

        <nav
          aria-label="Links do rodapé"
          className="hidden md:flex flex-wrap items-center justify-center gap-[24px]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] leading-[16px] text-ink-muted hover:text-ink transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <span className="text-[12px] lg:text-[13px] leading-[18px] text-ink-subtle text-center lg:text-right lg:w-[260px] shrink-0">
          © 2026 {CLINIC_INFO.name}. {CLINIC_INFO.cro}.
        </span>
      </div>
    </footer>
  )
}
