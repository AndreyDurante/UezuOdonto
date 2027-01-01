import { TESTIMONIALS } from '../../../data/clinicData'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import { SectionHeader } from '../../ui/SectionHeader'
import { TestimonialCard } from './TestimonialCard'

export function TestimonialsSection() {
  return (
    <Section id="depoimentos" surface="blue">
      <Container className="flex flex-col gap-[32px] lg:gap-[48px]">
        <SectionHeader
          kicker="DEPOIMENTOS"
          title="Quem passou pela clínica recomenda."
          rightSlot={
            <p className="text-[14px] lg:text-[15px] leading-[22px] lg:leading-[24px] max-w-[340px] text-ink-muted">
              Avaliações compartilhadas por clientes da clínica.
            </p>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px] lg:gap-[20px]">
          {TESTIMONIALS.map((item) => (
            <TestimonialCard key={item.id} testimonial={item} />
          ))}
        </div>
      </Container>
    </Section>
  )
}
