import { Badge } from '../../ui/Badge'
import { ArrowUpRightIcon, ServiceIcon } from '../../icons/Icons'
import { CLINIC_INFO } from '../../../data/clinicData'

export function ServiceCard({ service }) {
  return (
    <a
      href={CLINIC_INFO.whatsappUrl}
      className="group flex flex-col justify-between text-left p-[24px] lg:p-[28px] rounded-[18px] gap-[18px] lg:gap-[20px] bg-surface-elevated border border-border hover:border-border-blue transition-colors cursor-pointer h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex flex-col gap-[16px] w-full">
        <div className="flex items-center justify-between w-full gap-[12px]">
          <div className="flex items-center justify-center rounded-md shrink-0 bg-surface-blue border border-border-blue size-[40px] text-accent-deep group-hover:bg-surface-blue-strong transition-colors">
            <ServiceIcon name={service.icon} size={20} />
          </div>
          <Badge variant="soft" className="px-[10px] tracking-[0.04em]">
            {service.code} · {service.badgeLabel}
          </Badge>
        </div>
        <div className="flex flex-col gap-[6px]">
          <h3 className="text-[19px] lg:text-[20px] font-medium tracking-[-0.02em] leading-[26px] text-ink">{service.name}</h3>
          {service.subtitle && <span className="text-[14px] font-medium leading-[20px] text-accent-deep">{service.subtitle}</span>}
          <p className="text-[14px] leading-[22px] text-ink-muted pt-[4px]">{service.description}</p>
        </div>
      </div>
      <div className="flex items-center justify-between w-full pt-[14px] lg:pt-[16px] border-t border-border gap-[12px]">
        {service.idealFor && <span className="text-[12px] font-medium leading-[16px] text-ink-subtle">Ideal para: {service.idealFor}</span>}
        <ArrowUpRightIcon size={15} className="ml-auto text-accent transition-transform duration-150 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
      </div>
    </a>
  )
}
