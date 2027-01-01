import { useState } from 'react'
import { CLINIC_INFO, NAV_ITEMS } from '../../data/clinicData'
import { BrandLogo } from '../ui/BrandLogo'
import { Button } from '../ui/Button'
import { CloseIcon, MenuIcon } from '../icons/Icons'
import { MobileMenu } from './MobileMenu'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-50 w-full h-[64px] lg:h-[84px] bg-surface/95 backdrop-blur-sm border-b border-border">
        <div className="w-full max-w-[1440px] h-full mx-auto px-[20px] md:px-[40px] lg:px-[80px] flex items-center justify-between gap-[16px]">
          <div className="flex items-center lg:w-[220px] shrink-0">
            <BrandLogo size="responsive" mobileName="Consultório Uezu" />
          </div>

          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-[26px]"
          >
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-[14px] leading-[20px] transition-colors whitespace-nowrap hover:text-ink ${
                  idx === 0 ? 'font-medium text-ink' : 'text-ink-muted'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-[10px] lg:w-[220px] shrink-0">
            <Button
              size="sm"
              className="lg:px-[20px] lg:py-[10px] lg:text-[13px] lg:leading-[18px] lg:tracking-[0.01em]"
              as="a"
              href={CLINIC_INFO.whatsappUrl}
            >
              <span className="lg:hidden">WhatsApp</span>
              <span className="hidden lg:inline">Fale pelo WhatsApp</span>
            </Button>
            <button
              type="button"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden flex items-center justify-center size-[36px] rounded-[10px] bg-surface-blue border border-border-blue text-ink cursor-pointer transition-colors hover:bg-surface-blue-strong"
            >
              {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </>
  )
}
