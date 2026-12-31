import heroClinicBg from '../../../assets/hero-clinic-bg.png'
import heroDentist from '../../../assets/hero-dentist.png'
import { CLINIC_INFO } from '../../../data/clinicData'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { ArrowRightIcon, PlayCircleIcon } from '../../icons/Icons'

export function HeroSection() {
  return (
    <section
      id="inicio"
      className="relative w-full overflow-hidden bg-surface lg:h-[680px]"
    >
      {/* Background photo */}
      <img
        src={heroClinicBg}
        alt="Consultório odontológico moderno e minimalista do Consultório Odontológico Uezu"
        className="absolute inset-0 size-full object-cover object-center pointer-events-none select-none"
      />

      {/* Responsive translucent gradient overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hero-overlay-mobile lg:hero-overlay-desktop pointer-events-none"
      />

      {/* Content wrapper */}
      <div className="relative z-10 w-full max-w-[1440px] lg:h-full mx-auto px-[20px] md:px-[40px] lg:px-[80px] pt-[36px] lg:pt-0 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-[24px] lg:gap-[48px]">
        <div className="flex flex-col items-start justify-center w-full lg:w-[650px] lg:h-full lg:py-[64px] gap-[16px] lg:gap-[26px] shrink-0">
          <Badge variant="translucent" dot className="px-[12px] lg:px-[14px] py-[5px] lg:py-[6px]">
            <span className="lg:hidden">PREVENTIVA &amp; ESTÉTICA</span>
            <span className="hidden lg:inline tracking-[0.08em]">
              ODONTOLOGIA PREVENTIVA &amp; ESTÉTICA
            </span>
          </Badge>

          <h1 className="text-[36px] sm:text-[46px] lg:text-[60px] font-medium tracking-[-0.03em] lg:tracking-[-0.035em] leading-[42px] sm:leading-[52px] lg:leading-[66px] text-ink">
            Cuidado calmo e preciso para o seu sorriso.
          </h1>

          <p className="text-[15px] lg:text-[18px] leading-[24px] lg:leading-[30px] max-w-[560px] text-ink-muted">
            Há mais de{' '}
            <strong className="font-semibold text-ink">
              {CLINIC_INFO.yearsExperience}
            </strong>{' '}
            unimos diagnóstico digital e atendimento humanizado — com{' '}
            <strong className="font-semibold text-ink">
              <span className="lg:hidden">{CLINIC_INFO.satisfactionRate} de satisfação</span>
              <span className="hidden lg:inline">{CLINIC_INFO.satisfactionRate} de pacientes satisfeitos</span>
            </strong>
            <span className="hidden lg:inline">
              {' '}
              e acompanhamento transparente em cada etapa
            </span>{' '}
            (
            <strong className="font-semibold text-ink">{CLINIC_INFO.cro}</strong>
            ).
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center w-full sm:w-auto pt-[6px] lg:pt-[10px] gap-[12px] lg:gap-[24px]">
            <Button
              variant="primary"
              size="lg"
              as="a"
              href={CLINIC_INFO.whatsappUrl}
              className="w-full sm:w-auto h-[48px] lg:h-auto tracking-[0.005em]"
            >
              <span>Fale pelo WhatsApp</span>
              <ArrowRightIcon size={16} />
            </Button>

            <Button
              as="a"
              href="#procedimentos"
              variant="secondary"
              size="md"
              className="w-full sm:w-auto h-[44px] lg:h-auto lg:bg-transparent lg:border-0 lg:px-[4px] lg:py-[12px] lg:hover:bg-transparent lg:hover:text-ink text-[14px] lg:text-[15px]"
            >
              <PlayCircleIcon size={18} />
              <span>Ver procedimentos em vídeo</span>
            </Button>
          </div>
        </div>

        {/* Dentist transparent cutout */}
        <div className="flex items-end justify-center w-full lg:w-[520px] h-[310px] sm:h-[380px] lg:h-[626px] shrink-0 self-center lg:self-end">
          <img
            src={heroDentist}
            alt="Dentista do Consultório Odontológico Uezu sorrindo de jaleco"
            className="h-full w-auto max-w-full object-contain object-bottom select-none pointer-events-none"
          />
        </div>
      </div>
    </section>
  )
}
