import { PlayTriangleIcon } from '../../icons/Icons'

export function VideoListItem({ video, isActive, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex items-center w-full text-left py-[16px] lg:py-[24px] gap-[16px] lg:gap-[20px] border-b border-border-blue transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
        isActive ? 'bg-surface-blue-strong/40 px-[8px] -mx-[8px] rounded-md' : 'hover:bg-surface-blue-strong/25'
      }`}
    >
      <div className="flex items-center justify-center w-[108px] lg:w-[132px] h-[72px] lg:h-[88px] shrink-0 rounded-md bg-surface-blue-strong border border-border-blue">
        <span
          className={`flex items-center justify-center rounded-pill size-[32px] lg:size-[36px] transition-colors ${
            isActive
              ? 'bg-accent text-white'
              : 'bg-surface-elevated text-accent-deep'
          }`}
        >
          <PlayTriangleIcon size={12} className="translate-x-[0.5px]" />
        </span>
      </div>

      <div className="flex flex-col flex-1 min-w-0 gap-[4px] lg:gap-[6px]">
        <span className="text-[11px] lg:text-[12px] font-medium tracking-[0.06em] leading-[16px] text-accent">
          {video.category} · {video.duration}
        </span>
        <span className="text-[15px] lg:text-[16px] font-medium leading-[20px] lg:leading-[22px] text-ink">
          {video.title}
        </span>
        <span className="text-[13px] leading-[18px] lg:leading-[20px] text-ink-muted line-clamp-2">
          {video.shortDescription}
        </span>
      </div>
    </button>
  )
}
