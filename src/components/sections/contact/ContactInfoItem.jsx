export function ContactInfoItem({ icon, text, href, isStrong = false }) {
  const content = (
    <>
      <span className="flex items-center justify-center shrink-0 rounded-pill bg-surface-elevated border border-border-blue size-[32px] lg:size-[36px] text-accent-deep">
        {icon}
      </span>
      <span
        className={`text-[14px] lg:text-[15px] leading-[22px] text-ink ${
          isStrong ? 'font-medium' : ''
        }`}
      >
        {text}
      </span>
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
        className="flex items-center gap-[12px] lg:gap-[14px] hover:opacity-80 transition-opacity w-fit"
      >
        {content}
      </a>
    )
  }

  return (
    <div className="flex items-center gap-[12px] lg:gap-[14px]">{content}</div>
  )
}
