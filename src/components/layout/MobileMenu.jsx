import { CLINIC_INFO, NAV_ITEMS } from '../../data/clinicData'

export function MobileMenu({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      id="mobile-menu"
      className="lg:hidden fixed inset-x-0 top-[64px] z-40 bg-surface-elevated border-b border-border shadow-sm"
    >
      <nav
        aria-label="Navegação mobile"
        className="flex flex-col px-[20px] py-[16px] gap-[4px]"
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={onClose}
            className="flex items-center h-[44px] px-[12px] rounded-md text-[15px] font-medium text-ink-muted hover:text-ink hover:bg-surface-blue transition-colors"
          >
            {item.label}
          </a>
        ))}
        <div className="pt-[12px] mt-[4px] border-t border-border">
          <a
            href={CLINIC_INFO.whatsappUrl}
            className="flex w-full h-[46px] items-center justify-center rounded-pill bg-accent text-white text-[14px] font-medium hover:bg-accent-deep transition-colors cursor-pointer"
          >
            Fale pelo WhatsApp
          </a>
        </div>
      </nav>
    </div>
  )
}
