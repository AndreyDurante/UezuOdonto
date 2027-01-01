import { CLINIC_INFO } from '../../../data/clinicData'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import { ArrowRightIcon, InstagramIcon, MapPinIcon, PhoneIcon } from '../../icons/Icons'
import { ContactInfoItem } from './ContactInfoItem'
import { Button } from '../../ui/Button'

export function ContactSection() {
  return (
    <Section id="contato" surface="blueTop">
      <Container className="flex flex-col gap-[24px] lg:gap-[32px]">
        <div className="flex flex-col gap-[12px]">
          <span className="text-[12px] font-medium tracking-[0.08em] leading-[16px] uppercase text-accent-deep">
            CONTATO
          </span>
          <h2 className="text-[28px] md:text-[34px] lg:text-[40px] font-medium tracking-[-0.03em] leading-[34px] md:leading-[40px] lg:leading-[48px] text-ink">
            Consultório Odontológico Uezu
          </h2>
          <p className="text-[15px] lg:text-[16px] leading-[24px] lg:leading-[26px] text-ink-muted">
            Especialidades: {CLINIC_INFO.specialties.join(' e ')}.
          </p>
        </div>

        <div className="flex flex-col gap-[14px] lg:gap-[18px] border-t border-border-blue pt-[20px] lg:pt-[24px]">
          <ContactInfoItem
            icon={<PhoneIcon size={16} />}
            text={`WhatsApp ${CLINIC_INFO.whatsapp}`}
            href={CLINIC_INFO.whatsappUrl}
            isStrong
          />
          <ContactInfoItem
            icon={<PhoneIcon size={16} />}
            text={`Telefone ${CLINIC_INFO.landline}`}
            href="tel:+551156216767"
          />
          {CLINIC_INFO.addresses.map((address) => (
            <ContactInfoItem key={address} icon={<MapPinIcon size={16} />} text={address} />
          ))}
          <ContactInfoItem
            icon={<InstagramIcon size={16} />}
            text={CLINIC_INFO.instagramHandle}
            href={CLINIC_INFO.instagramUrl}
          />
        </div>
        <Button
          variant="primary"
          size="lg"
          as="a"
          href={CLINIC_INFO.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-fit min-h-[48px]"
        >
          <span>Agende sua consulta pelo WhatsApp</span>
          <ArrowRightIcon size={16} />
        </Button>
      </Container>
    </Section>
  )
}
