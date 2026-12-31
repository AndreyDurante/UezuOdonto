import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { ArrowRightIcon } from '../../icons/Icons'
import { CLINIC_INFO } from '../../../data/clinicData'

export function EvaluationCtaCard() {
  return (
    <div className="flex flex-col justify-between p-[24px] lg:p-[30px] rounded-[18px] gap-[20px] bg-accent border border-accent-deep h-full">
      <div className="flex flex-col gap-[12px]">
        <Badge
          variant="inverted"
          dot
          dotColor="bg-white"
          className="w-fit px-[10px] py-[4px] tracking-[0.07em]"
        >
          PRIMEIRA CONSULTA
        </Badge>

        <h3 className="text-[22px] lg:text-[23px] font-semibold tracking-[-0.02em] leading-[28px] lg:leading-[29px] text-white">
          Não sabe qual tratamento precisa?
        </h3>

        <p className="text-[14px] leading-[22px] text-[#E6F1F8]">
          Sem problema. Fazemos uma avaliação simples e explicamos tudo em linguagem clara — peça seu orçamento pelo WhatsApp.
        </p>
      </div>

      <Button
        as="a"
        href={CLINIC_INFO.whatsappUrl}
        variant="inverted"
        size="md"
        className="w-fit px-[22px] py-[13px] text-[14px] font-semibold"
      >
        <span>Fale pelo WhatsApp</span>
        <ArrowRightIcon size={15} strokeWidth={1.7} />
      </Button>
    </div>
  )
}
