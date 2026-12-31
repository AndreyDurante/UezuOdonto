import { useState } from 'react'
import { PROCEDURE_VIDEOS } from '../../../data/clinicData'
import { Container } from '../../ui/Container'
import { Section } from '../../ui/Section'
import { SectionHeader } from '../../ui/SectionHeader'
import { ArrowRightIcon } from '../../icons/Icons'
import { FeaturedVideoCard } from './FeaturedVideoCard'
import { VideoListItem } from './VideoListItem'
import { InstagramPill } from './InstagramPill'
import { VideoPreviewModal } from './VideoPreviewModal'

export function ProceduresSection({ onScheduleClick }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [modalVideo, setModalVideo] = useState(null)

  const activeVideo = PROCEDURE_VIDEOS[activeIndex]
  const sideVideos = PROCEDURE_VIDEOS.filter((_, idx) => idx !== activeIndex)

  return (
    <Section id="procedimentos" surface="blue">
      <Container className="flex flex-col gap-[24px] lg:gap-[28px]">
        <SectionHeader
          kicker="PROCEDIMENTOS · NA PRÁTICA"
          title="Procedimentos reais, explicados em vídeo."
          subtitle="Veja como cada etapa é realizada na clínica antes mesmo da sua consulta, com transparência e tranquilidade."
          rightSlot={
            <div className="hidden lg:flex items-center w-[492px] pb-[4px]">
              <InstagramPill />
            </div>
          }
        />

        <div className="flex flex-col lg:flex-row w-full gap-[28px] lg:gap-[48px]">
          <FeaturedVideoCard
            video={activeVideo}
            videos={PROCEDURE_VIDEOS}
            activeIndex={activeIndex}
            onSelectIndex={setActiveIndex}
            onPlay={setModalVideo}
          />

          <div className="flex flex-col flex-1 min-w-0">
            <div className="lg:hidden mb-[16px]">
              <InstagramPill />
            </div>

            <div className="flex flex-col border-t border-border-blue">
              {sideVideos.map((video) => {
                const targetIndex = PROCEDURE_VIDEOS.findIndex(
                  (v) => v.id === video.id,
                )
                return (
                  <VideoListItem
                    key={video.id}
                    video={video}
                    isActive={false}
                    onSelect={() => setActiveIndex(targetIndex)}
                  />
                )
              })}

              <button
                type="button"
                onClick={() => setModalVideo(activeVideo)}
                className="flex items-center justify-between pt-[18px] lg:pt-[22px] text-[14px] font-medium leading-[20px] text-accent-deep hover:text-ink transition-colors cursor-pointer"
              >
                <span>Ver todos os vídeos de procedimentos</span>
                <ArrowRightIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      </Container>

      <VideoPreviewModal
        video={modalVideo}
        onClose={() => setModalVideo(null)}
        onSchedule={onScheduleClick}
      />
    </Section>
  )
}
