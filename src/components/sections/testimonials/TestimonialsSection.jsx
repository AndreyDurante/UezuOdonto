import { TESTIMONIALS } from '../../../data/clinicData'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import { SectionHeader } from '../../ui/SectionHeader'
import { TestimonialCard } from './TestimonialCard'

export function TestimonialsSection() {
  const firstRow = TESTIMONIALS.slice(0, 3)
  const secondRow = TESTIMONIALS.slice(3, 5)

  return (
    <Section id="depoimentos" surface="blue">
      <Container className="flex flex-col gap-[32px] lg:gap-[48px]">
        <SectionHeader
          kicker="DEPOIMENTOS"
          title="Quem passou pela clínica recomenda."
          rightSlot={
            <p className="text-[14px] lg:text-[15px] leading-[22px] lg:leading-[24px] max-w-[340px] text-ink-muted">
              Cinco avaliações demonstrativas sobre acolhimento, clareza e cuidado nos atendimentos.
            </p>
          }
        />

        <div className="flex flex-col gap-[16px] lg:gap-[20px]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px] lg:gap-[20px]">
            {firstRow.map((item) => (
              <TestimonialCard key={item.id} testimonial={item} />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px] lg:gap-[20px]">
            {secondRow.map((item) => (
              <TestimonialCard key={item.id} testimonial={item} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
