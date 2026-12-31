const VARIANT_CLASSES = {
  primary:
    'bg-accent text-white hover:bg-accent-deep focus-visible:outline-accent-deep',
  secondary:
    'bg-surface-elevated/85 text-accent-deep border border-border-blue hover:bg-surface-blue focus-visible:outline-accent',
  ghost:
    'bg-transparent text-accent-deep hover:text-ink focus-visible:outline-accent',
  inverted:
    'bg-white text-accent-deep hover:bg-surface-blue focus-visible:outline-white',
}

const SIZE_CLASSES = {
  sm: 'px-[14px] py-[8px] text-[12px] leading-[16px]',
  md: 'px-[20px] py-[10px] text-[13px] leading-[18px]',
  lg: 'px-[28px] py-[15px] text-[15px] leading-[20px]',
  block: 'w-full h-[50px] px-[24px] text-[15px] leading-[18px]',
}

export function Button({
  as = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-[8px] rounded-pill font-medium transition-colors duration-150 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 disabled:cursor-not-allowed'

  const classes = `${baseClasses} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`

  if (as === 'a') {
    return (
      <a className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button type={props.type ?? 'button'} className={classes} {...props}>
      {children}
    </button>
  )
}
