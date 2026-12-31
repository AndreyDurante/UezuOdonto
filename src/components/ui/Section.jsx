const SURFACE_CLASSES = {
  default: 'bg-surface',
  blue: 'bg-surface-blue border-y border-border-blue',
  blueTop: 'bg-surface-blue border-t border-border-blue',
}

export function Section({
  id,
  surface = 'default',
  className = '',
  children,
}) {
  return (
    <section
      id={id}
      className={`w-full py-[56px] md:py-[72px] lg:py-[96px] ${SURFACE_CLASSES[surface]} ${className}`}
    >
      {children}
    </section>
  )
}
