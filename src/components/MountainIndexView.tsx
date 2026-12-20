import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WEATHER_MOODS, type Mountain, type PhotoSlot } from '../types/catalog';
import {
  AlpineRidgeParallax,
  FLUID_EASE,
  MaskedReveal,
  SpotlightBackdrop,
  TiltCard,
} from './MotionPrimitives';
import { SmartImage } from './SmartImage';

interface MountainIndexViewProps {
  mountains: Mountain[];
  slotsByMountain: Record<string, PhotoSlot[]>;
  onSelectMountain: (index: number) => void;
}

export function MountainIndexView({
  mountains,
  slotsByMountain,
  onSelectMountain,
}: MountainIndexViewProps) {
  const [queryText, setQueryText] = useState('');
  const [moodFilter, setMoodFilter] = useState<string>('Semua');
  const prefersReduced = useReducedMotion();

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return mountains
      .map((mountain, originalIndex) => ({ mountain, originalIndex }))
      .filter(({ mountain }) => {
        const matchQuery =
          !q ||
          mountain.name.toLowerCase().includes(q) ||
          mountain.region.toLowerCase().includes(q) ||
          mountain.subtitle.toLowerCase().includes(q);
        const matchMood =
          moodFilter === 'Semua' || mountain.weatherTags.includes(moodFilter);
        return matchQuery && matchMood;
      });
  }, [mountains, queryText, moodFilter]);

  const filterTabs = ['Semua', ...WEATHER_MOODS.slice(0, 6)];

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <SpotlightBackdrop />
      <AlpineRidgeParallax />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-14">
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div>
            <MaskedReveal>
              <h1 className="font-display text-4xl font-semibold text-[#F6F4EF] sm:text-5xl">
                Indeks {mountains.length} Gunung
              </h1>
            </MaskedReveal>
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: FLUID_EASE }}
              className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#9AA3AE]"
            >
              Pilih puncak mana saja untuk langsung masuk ke dalam bab cerita dan slot fotonya. Urutan dimulai dari pendakian pertama di Gunung Bismo.
            </motion.p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA3AE]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Cari gunung atau wilayah..."
              className="w-full rounded-full border border-white/15 bg-[#121519]/85 py-2.5 pl-11 pr-5 text-sm text-[#F6F4EF] backdrop-blur-md placeholder:text-[#6B747E] focus:border-[#E8B044] focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Filter Tabs with gliding layoutId active pill */}
        <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
          {filterTabs.map((tab) => {
            const active = moodFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setMoodFilter(tab)}
                className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  active ? 'text-[#090B0D]' : 'text-[#9AA3AE] hover:text-[#F6F4EF]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="index-filter-pill"
                    transition={{ duration: 0.32, ease: FLUID_EASE }}
                    className="absolute inset-0 rounded-full bg-[#E8B044]"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-2xl text-[#F6F4EF]">
              Tidak ada gunung yang cocok dengan pencarian ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setMoodFilter('Semua');
              }}
              className="mt-4 rounded-full border border-[#E8B044]/50 px-5 py-2 text-xs font-medium text-[#E8B044] hover:bg-[#E8B044]/10"
            >
              Tampilkan semua gunung
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map(({ mountain, originalIndex }, idx) => {
                const slots = slotsByMountain[mountain.id] || [];
                const filled = slots.filter((s) => Boolean(s.imageUrl && !s.isPlaceholder)).length;
                const num = String(originalIndex + 1).padStart(2, '0');

                return (
                  <motion.div
                    key={mountain.id}
                    layout
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{
                      duration: 0.45,
                      delay: Math.min(idx * 0.035, 0.25),
                      ease: FLUID_EASE,
                    }}
                  >
                    <TiltCard maxTilt={5} glareOpacity={0.14} className="rounded-2xl">
                      <button
                        type="button"
                        onClick={() => onSelectMountain(originalIndex)}
                        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121519]/90 text-left backdrop-blur-sm transition-colors duration-300 hover:border-[#E8B044]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <SmartImage
                            src={mountain.coverImageUrl}
                            alt={mountain.name}
                            fallbackSeed={mountain.id}
                            accentHue={mountain.accentHue}
                            elevation={mountain.elevation}
                            className="h-full w-full"
                            imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B0D]/85 via-transparent to-transparent" />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-[#9AA3AE]">
                              <span className="font-mono-tabular text-[#E8B044]">{num}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">
                                {mountain.elevation.toLocaleString('id-ID')} mdpl
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{mountain.region}</span>
                            </div>
                            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F6F4EF]">
                              {mountain.name}
                            </h2>
                            <p className="mt-1.5 line-clamp-2 text-sm text-[#9AA3AE]">
                              {mountain.subtitle}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs">
                            <span className="font-mono-tabular text-[#9AA3AE]">
                              {filled}/{slots.length} foto terisi
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#E8B044] transition-transform duration-300 group-hover:translate-x-1">
                              Masuk
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </button>
                    </TiltCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
