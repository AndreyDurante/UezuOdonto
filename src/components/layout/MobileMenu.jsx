import { NAV_ITEMS } from '../../data/clinicData'

export function MobileMenu({ isOpen, onClose, onScheduleClick }) {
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
          <button
            type="button"
            onClick={() => {
              onClose()
              onScheduleClick()
            }}
            className="w-full h-[46px] rounded-pill bg-accent text-white text-[14px] font-medium hover:bg-accent-deep transition-colors cursor-pointer"
          >
            Agendar consulta
          </button>
        </div>
      </nav>
    </div>
  )
}
