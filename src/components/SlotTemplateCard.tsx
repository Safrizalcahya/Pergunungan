import { motion, useReducedMotion } from 'framer-motion';
import { ImagePlus, Maximize2 } from 'lucide-react';
import type { PhotoSlot } from '../types/catalog';
import { FLUID_EASE, TiltCard } from './MotionPrimitives';
import { SmartImage } from './SmartImage';
import { TopographicArt } from './TopographicArt';

interface SlotTemplateCardProps {
  slot: PhotoSlot;
  index: number;
  accentHue: string;
  canEdit: boolean;
  onOpen: (slot: PhotoSlot) => void;
  featured?: boolean;
}

export function SlotTemplateCard({
  slot,
  index,
  accentHue,
  canEdit,
  onOpen,
  featured = false,
}: SlotTemplateCardProps) {
  const hasImage = Boolean(slot.imageUrl && !slot.isPlaceholder);
  const slotNum = String(index + 1).padStart(2, '0');
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: Math.min(index * 0.06, 0.3),
        ease: FLUID_EASE,
      }}
      className={featured ? 'md:col-span-2' : ''}
    >
      <TiltCard maxTilt={5} glareOpacity={hasImage ? 0.16 : 0.08} className="rounded-2xl">
        <button
          type="button"
          onClick={() => onOpen(slot)}
          className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121519]/90 text-left backdrop-blur-sm transition-colors duration-300 hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044]"
        >
          <div
            className={`relative w-full overflow-hidden ${
              featured ? 'aspect-[16/9]' : 'aspect-[4/3]'
            }`}
          >
            {hasImage ? (
              <SmartImage
                src={slot.imageUrl}
                alt={slot.title}
                fallbackSeed={`${slot.mountainId}-${slot.id}`}
                accentHue={accentHue}
                fallbackLabel={slot.title}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
            ) : (
              <div className="relative h-full w-full">
                <TopographicArt
                  seed={`${slot.mountainId}-${slot.id}`}
                  accentHue={accentHue}
                  compact
                  className="h-full w-full opacity-75 transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="absolute inset-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/20 p-4 text-center transition-all duration-300 group-hover:scale-[1.02] group-hover:border-[#E8B044]/70">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#E8B044]/15">
                    <ImagePlus
                      className="h-5 w-5 text-[#9AA3AE] transition-colors duration-200 group-hover:text-[#E8B044]"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="mt-3 text-xs font-medium text-[#F6F4EF]">
                    {canEdit ? 'Unggah Foto ke Slot Ini' : `Template Foto ${slotNum}`}
                  </span>
                  <span className="mt-1 text-[11px] text-[#9AA3AE]">
                    {slot.weatherMood}
                  </span>
                </div>
              </div>
            )}

            {hasImage && (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
            )}

            {hasImage && (
              <div className="pointer-events-none absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#090B0D]/70 text-[#F6F4EF] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9AA3AE]">
                <span className="font-mono-tabular text-[#E8B044]/90">{slotNum}</span>
                <span aria-hidden="true">·</span>
                <span>{slot.weatherMood}</span>
                {slot.dateLabel ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{slot.dateLabel}</span>
                  </>
                ) : null}
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-[#F6F4EF]">
                {slot.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#9AA3AE]">
                {slot.caption}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs font-medium text-[#E8B044]/90 transition-colors group-hover:text-[#F3C15D]">
              <span>
                {hasImage
                  ? 'Lihat cerita lengkap'
                  : canEdit
                    ? 'Isi foto & cerita'
                    : 'Lihat template'}
              </span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </div>
          </div>
        </button>
      </TiltCard>
    </motion.div>
  );
}
