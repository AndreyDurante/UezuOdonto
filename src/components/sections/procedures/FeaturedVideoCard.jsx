import { Badge } from '../../ui/Badge'
import { PlayTriangleIcon } from '../../icons/Icons'

export function FeaturedVideoCard({
  video,
  videos,
  activeIndex,
  onSelectIndex,
  onPlay,
}) {
  return (
    <div className="flex flex-col w-full lg:w-[740px] shrink-0 gap-[16px] lg:gap-[20px]">
      <button
        type="button"
        onClick={() => onPlay(video)}
        aria-label={`Reproduzir vídeo demonstrativo: ${video.title}`}
        className="group flex flex-col items-center justify-between w-full h-[220px] sm:h-[320px] lg:h-[416px] p-[16px] lg:p-[24px] rounded-[20px] bg-surface-blue-strong border border-border-blue text-left cursor-pointer transition-colors hover:border-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="flex items-center justify-between w-full">
          <Badge variant="elevated" className="text-[12px] tracking-[0.06em]">
            {video.category}
          </Badge>
          <Badge variant="dark" className="px-[10px] tracking-normal">
            {video.duration}
          </Badge>
        </div>

        <span className="flex items-center justify-center rounded-pill bg-surface-elevated border border-border-blue text-accent-deep size-[56px] lg:size-[72px] transition-transform duration-200 group-hover:scale-105 group-hover:bg-accent group-hover:text-white group-hover:border-accent">
          <PlayTriangleIcon size={24} className="translate-x-[1px]" />
        </span>

        <div className="flex items-center justify-between w-full gap-[12px]">
          <span className="text-[12px] lg:text-[13px] leading-[18px] text-accent-deep truncate">
            {video.previewLabel}
          </span>
          <div className="flex items-center gap-[6px] shrink-0" aria-hidden="true">
            {videos.map((item, idx) => (
              <span
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectIndex(idx)
                }}
                className={`rounded-pill transition-all ${
                  idx === activeIndex
                    ? 'size-[6px] bg-accent'
                    : 'size-[5px] bg-accent-soft'
                }`}
              />
            ))}
          </div>
        </div>
      </button>

      <div className="flex flex-col gap-[6px]">
        <h3 className="text-[19px] lg:text-[22px] font-medium tracking-[-0.02em] leading-[26px] lg:leading-[30px] text-ink">
          {video.title}
        </h3>
        <p className="text-[14px] lg:text-[15px] leading-[22px] lg:leading-[24px] text-ink-muted">
          {video.shortDescription}
        </p>
      </div>
    </div>
  )
}
