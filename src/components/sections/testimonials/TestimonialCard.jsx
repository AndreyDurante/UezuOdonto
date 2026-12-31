import { StarRowIcon } from '../../icons/Icons'

export function TestimonialCard({ testimonial }) {
  return (
    <article className="flex flex-col justify-between p-[20px] lg:p-[28px] rounded-[18px] gap-[16px] lg:gap-[20px] bg-surface-elevated border border-border-blue h-full">
      <div className="flex flex-col gap-[12px] lg:gap-[14px]">
        <StarRowIcon count={5} />
        <blockquote className="text-[14px] lg:text-[15px] leading-[22px] lg:leading-[24px] text-ink">
          {testimonial.quote}
        </blockquote>
      </div>

      <footer className="flex flex-col pt-[12px] lg:pt-[14px] gap-[2px] border-t border-border">
        <span className="text-[14px] font-medium leading-[18px] text-ink">
          {testimonial.author}
        </span>
        <span className="text-[12px] leading-[16px] text-ink-subtle">
          {testimonial.procedure}
        </span>
      </footer>
    </article>
  )
}
