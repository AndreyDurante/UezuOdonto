import { CLINIC_INFO } from '../../../data/clinicData'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import {
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from '../../icons/Icons'
import { ContactInfoItem } from './ContactInfoItem'
import { AppointmentForm } from './AppointmentForm'

export function ContactSection({
  procedures,
  proceduresLoading,
  proceduresError,
  onRetryProcedures,
  dentists,
  dentistsLoading,
  dentistsError,
  onRetryDentists,
  mode,
  onModeChange,
  serviceId,
  onServiceChange,
  submitted,
  onSubmittedChange,
  onResetSubmitted,
}) {
  return (
    <Section id="contato" surface="blueTop">
      <Container className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-[32px] lg:gap-[80px]">
        <div className="flex flex-col w-full lg:w-[540px] shrink-0 gap-[24px] lg:gap-[32px]">
          <div className="flex flex-col gap-[12px] lg:gap-[14px]">
            <span className="text-[12px] font-medium tracking-[0.08em] leading-[16px] uppercase text-accent-deep">
              CONTATO
            </span>
            <h2 className="text-[28px] md:text-[34px] lg:text-[40px] font-medium tracking-[-0.03em] leading-[34px] md:leading-[40px] lg:leading-[48px] max-w-[500px] text-ink">
              Agende uma conversa
              <br className="hidden sm:inline" /> sem pressa.
            </h2>
            <p className="text-[15px] lg:text-[16px] leading-[24px] lg:leading-[26px] max-w-[460px] text-ink-muted">
              Tire dúvidas sobre procedimentos, horários ou marque diretamente sua consulta online.
            </p>
          </div>

          <div className="flex flex-col pt-[20px] lg:pt-[24px] gap-[14px] lg:gap-[18px] border-t border-border-blue">
            <ContactInfoItem
              icon={<PhoneIcon size={16} />}
              text={`${CLINIC_INFO.phone} · WhatsApp`}
              href={`https://wa.me/${CLINIC_INFO.phoneRaw}`}
              isStrong
            />
            <ContactInfoItem
              icon={<MailIcon size={16} />}
              text={CLINIC_INFO.email}
              href={`mailto:${CLINIC_INFO.email}`}
            />
            <ContactInfoItem
              icon={<MapPinIcon size={16} />}
              text={CLINIC_INFO.address}
            />
            <ContactInfoItem
              icon={<ClockIcon size={16} />}
              text={CLINIC_INFO.hours}
            />
          </div>
        </div>

        <AppointmentForm
          procedures={procedures}
          proceduresLoading={proceduresLoading}
          proceduresError={proceduresError}
          onRetryProcedures={onRetryProcedures}
          dentists={dentists}
          dentistsLoading={dentistsLoading}
          dentistsError={dentistsError}
          onRetryDentists={onRetryDentists}
          mode={mode}
          onModeChange={onModeChange}
          serviceId={serviceId}
          onServiceChange={onServiceChange}
          submitted={submitted}
          onSubmittedChange={onSubmittedChange}
          onResetSubmitted={onResetSubmitted}
        />
      </Container>
    </Section>
  )
}
