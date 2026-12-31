export function SectionHeader({
  kicker,
  title,
  subtitle,
  rightSlot,
  titleClassName = '',
  className = '',
}) {
  return (
    <div
      className={`flex flex-col lg:flex-row lg:items-end lg:justify-between gap-[20px] lg:gap-[48px] w-full ${className}`}
    >
      <div className="flex flex-col gap-[12px] max-w-[720px]">
        {kicker && (
          <span className="text-[12px] font-medium tracking-[0.08em] leading-[16px] uppercase text-accent-deep">
            {kicker}
          </span>
        )}
        <h2
          className={`text-[28px] md:text-[34px] lg:text-[40px] font-medium tracking-[-0.03em] leading-[34px] md:leading-[40px] lg:leading-[46px] text-ink ${titleClassName}`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-[15px] lg:text-[16px] leading-[24px] lg:leading-[26px] text-ink-muted max-w-[640px] pt-[2px]">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  )
}
