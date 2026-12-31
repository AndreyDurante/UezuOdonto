export function DentistCard({ member, isHighlighted = false }) {
  return (
    <article
      className={`flex flex-col justify-between p-[24px] lg:p-[32px] rounded-[18px] gap-[18px] lg:gap-[24px] bg-surface-elevated border transition-colors ${
        isHighlighted ? 'border-accent-soft' : 'border-border'
      }`}
    >
      <div className="flex flex-col gap-[16px]">
        <div className="flex items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[12px]">
            <div className="flex items-center justify-center rounded-pill shrink-0 bg-surface-blue border border-border-blue size-[40px] lg:size-[44px]">
              <span className="text-[13px] lg:text-[14px] font-semibold leading-[18px] text-accent-deep">
                {member.initials}
              </span>
            </div>
            <div className="lg:hidden flex flex-col">
              <h3 className="text-[17px] font-medium tracking-[-0.02em] leading-[22px] text-ink">
                {member.name}
              </h3>
              <span className="text-[12px] font-medium text-accent">
                {member.specialty}
              </span>
            </div>
          </div>
          <span className="text-[12px] font-medium leading-[16px] text-ink-subtle whitespace-nowrap">
            {member.cro}
          </span>
        </div>

        <div className="flex flex-col gap-[6px]">
          <h3 className="hidden lg:block text-[21px] font-medium tracking-[-0.02em] leading-[26px] text-ink">
            {member.name}
          </h3>
          <span className="hidden lg:block text-[14px] font-medium leading-[20px] text-accent">
            {member.specialty}
          </span>
          <p className="text-[14px] leading-[22px] text-ink-muted lg:pt-[6px]">
            {member.description}
          </p>
        </div>
      </div>

      <span className="block pt-[14px] lg:pt-[16px] border-t border-border text-[12px] font-medium leading-[16px] text-ink-subtle">
        {member.schedule}
      </span>
    </article>
  )
}
