export function SegmentedControl({ options, value, onChange, ariaLabel }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center w-full p-[5px] rounded-pill gap-[6px] bg-surface-blue border border-border-blue"
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={`flex flex-1 items-center justify-center gap-[8px] h-[42px] rounded-pill text-[13px] sm:text-[14px] leading-[18px] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isActive
                ? 'bg-surface-elevated border border-border-blue font-semibold text-accent-deep'
                : 'border border-transparent font-medium text-ink-muted hover:text-ink'
            }`}
          >
            {option.icon}
            <span className="whitespace-nowrap">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
