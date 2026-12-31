const VARIANT_CLASSES = {
  soft: 'bg-surface-blue text-accent',
  elevated: 'bg-surface-elevated border border-border-blue text-accent-deep',
  translucent:
    'bg-surface-elevated/90 border border-border-blue text-accent-deep',
  inverted: 'bg-white/16 text-white',
  dark: 'bg-ink/72 text-white',
}

export function Badge({
  variant = 'soft',
  dot = false,
  dotColor = 'bg-accent',
  className = '',
  children,
}) {
  return (
    <span
      className={`inline-flex items-center gap-[6px] rounded-pill px-[12px] py-[5px] text-[12px] font-medium leading-[16px] tracking-[0.06em] whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {dot && <span className={`size-[6px] rounded-pill shrink-0 ${dotColor}`} />}
      {children}
    </span>
  )
}
