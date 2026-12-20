import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  Minus,
  Plus,
} from 'lucide-react';
import { useEffect, useRef, type MouseEvent } from 'react';
import type { Mountain, PhotoSlot } from '../types/catalog';
import {
  AlpineRidgeParallax,
  FLUID_EASE,
  MagneticButton,
  MarqueeRibbon,
  MaskedReveal,
  SpotlightBackdrop,
  TiltCard,
} from './MotionPrimitives';
import { SlotTemplateCard } from './SlotTemplateCard';
import { SmartImage } from './SmartImage';

interface NestedPortalStageProps {
  mountains: Mountain[];
  currentIndex: number;
  direction: number;
  slotsByMountain: Record<string, PhotoSlot[]>;
  canEdit: boolean;
  onGoToIndex: (targetIndex: number, forcedDir?: number) => void;
  onOpenSlot: (slot: PhotoSlot) => void;
  onEditMountain: (mountain: Mountain) => void;
  onAddSlot: (mountainId: string) => void;
  onRemoveLastSlot: (mountainId: string) => void;
  onOpenIndex: () => void;
}

interface BottomGateParallaxProps {
  nextMountain: Mountain;
  nextChapterNum: string;
  totalCode: string;
  onEnter: () => void;
}

function BottomGateParallax({
  nextMountain,
  nextChapterNum,
  totalCode,
  onEnter,
}: BottomGateParallaxProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const gateImgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ['0%', '0%'] : ['-10%', '10%'],
  );
  const gateImgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [1, 1] : [1.16, 1.04],
  );

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: FLUID_EASE }}
      className="mt-20 pt-4"
    >
      <TiltCard maxTilt={3.5} glareOpacity={0.1} className="rounded-3xl">
        <button
          type="button"
          onClick={onEnter}
          className="group grid w-full grid-cols-1 items-center gap-8 rounded-3xl border border-white/12 bg-[#121519]/90 p-6 text-left backdrop-blur-md transition-colors duration-300 hover:border-[#E8B044]/60 md:grid-cols-12 md:p-9"
        >
          <div className="md:col-span-7">
            <p className="font-mono-tabular text-xs text-[#E8B044]">
              Lanjut ke Bab {nextChapterNum} dari {totalCode}
            </p>
            <h3 className="mt-2.5 font-display text-3xl font-semibold text-[#F6F4EF] transition-transform duration-300 group-hover:translate-x-1.5 sm:text-4xl">
              Masuk ke {nextMountain.name}
            </h3>
            <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#9AA3AE]">
              {nextMountain.subtitle}
            </p>
            <span className="mt-7 inline-flex items-center gap-2.5 rounded-full bg-[#E8B044] px-5 py-2.5 text-xs font-semibold text-[#090B0D] transition-transform duration-300 group-hover:translate-x-1">
              Buka pintu {nextMountain.name.replace(/^Gunung |^Bukit /, '')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 md:col-span-5">
            <motion.div
              style={{ y: gateImgY, scale: gateImgScale }}
              className="h-full w-full will-change-transform"
            >
              <SmartImage
                src={nextMountain.coverImageUrl}
                alt={nextMountain.name}
                fallbackSeed={nextMountain.id}
                accentHue={nextMountain.accentHue}
                elevation={nextMountain.elevation}
                fallbackLabel={nextMountain.name}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
            </motion.div>
          </div>
        </button>
      </TiltCard>
    </motion.div>
  );
}

export function NestedPortalStage({
  mountains,
  currentIndex,
  direction,
  slotsByMountain,
  canEdit,
  onGoToIndex,
  onOpenSlot,
  onEditMountain,
  onAddSlot,
  onRemoveLastSlot,
  onOpenIndex,
}: NestedPortalStageProps) {
  const total = mountains.length;
  const current = mountains[currentIndex];
  const prevMountain = currentIndex > 0 ? mountains[currentIndex - 1] : null;
  const nextMountain = currentIndex < total - 1 ? mountains[currentIndex + 1] : null;
  const afterNextMountain = currentIndex < total - 2 ? mountains[currentIndex + 2] : null;

  const currentSlots = current ? slotsByMountain[current.id] || [] : [];
  const filledCount = currentSlots.filter((s) => Boolean(s.imageUrl && !s.isPlaceholder)).length;
  const prefersReduced = useReducedMotion();

  // Window scroll parallax (safe across AnimatePresence chapter switches)
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 820], prefersReduced ? [0, 0] : [0, 110]);
  const heroBgScale = useTransform(scrollY, [0, 820], prefersReduced ? [1, 1] : [1.04, 1.18]);
  const heroCopyY = useTransform(scrollY, [0, 720], prefersReduced ? [0, 0] : [0, -32]);
  const portalScrollY = useTransform(scrollY, [0, 720], prefersReduced ? [0, 0] : [0, -56]);

  // Spring-damped pointer parallax on the nested portal window
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20, mass: 0.45 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20, mass: 0.45 });

  const bgShiftX = useTransform(smoothX, [-1, 1], prefersReduced ? [0, 0] : [14, -14]);
  const bgShiftY = useTransform(smoothY, [-1, 1], prefersReduced ? [0, 0] : [10, -10]);
  const portalShiftX = useTransform(smoothX, [-1, 1], prefersReduced ? [0, 0] : [-20, 20]);
  const portalShiftY = useTransform(smoothY, [-1, 1], prefersReduced ? [0, 0] : [-14, 14]);
  const microShiftX = useTransform(smoothX, [-1, 1], prefersReduced ? [0, 0] : [-10, 10]);
  const microShiftY = useTransform(smoothY, [-1, 1], prefersReduced ? [0, 0] : [-8, 8]);

  const handlePortalMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerX.set(Math.max(-1, Math.min(1, nx)));
    pointerY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePortalMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  useEffect(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [currentIndex, pointerX, pointerY]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'ArrowRight' && nextMountain) {
        e.preventDefault();
        onGoToIndex(currentIndex + 1, 1);
      } else if (e.key === 'ArrowLeft' && prevMountain) {
        e.preventDefault();
        onGoToIndex(currentIndex - 1, -1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIndex, nextMountain, prevMountain, onGoToIndex]);

  if (!current) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-24 text-center">
        <p className="font-display text-2xl text-[#F6F4EF]">Belum ada gunung dalam katalog.</p>
      </div>
    );
  }

  const chapterCode = String(currentIndex + 1).padStart(2, '0');
  const totalCode = String(total).padStart(2, '0');
  const marqueeItems = [
    current.name,
    `${current.elevation.toLocaleString('id-ID')} mdpl`,
    ...current.weatherTags,
    nextMountain ? `Berikutnya: ${nextMountain.name}` : 'Kembali ke Bismo',
  ];

  return (
    <div className="relative overflow-x-clip pb-32">
      {/* Ambient cursor spotlight + layered mountain silhouette scroll parallax */}
      <SpotlightBackdrop accentHue={current.accentHue} />
      <AlpineRidgeParallax accentHue={current.accentHue} />

      <div className="relative z-10 overflow-x-clip">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.section
            key={current.id}
            custom={direction}
            variants={{
              enter: (dir: number) => ({
                opacity: 0,
                scale: dir >= 0 ? 0.82 : 1.18,
                filter: 'blur(8px)',
              }),
              center: {
                opacity: 1,
                scale: 1,
                filter: 'blur(0px)',
                transition: { duration: 0.62, ease: FLUID_EASE },
              },
              exit: (dir: number) => ({
                opacity: 0,
                scale: dir >= 0 ? 1.24 : 0.8,
                filter: 'blur(8px)',
                transition: { duration: 0.34, ease: FLUID_EASE },
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ transformOrigin: 'center 30%' }}
          >
            <div className="mx-auto max-w-[1440px] px-6 pt-7 lg:px-10 lg:pt-10">
              {/* Fluid breadcrumb header */}
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9AA3AE]">
                  <button
                    type="button"
                    onClick={() => onGoToIndex(0, -1)}
                    className="transition-colors hover:text-[#F6F4EF]"
                  >
                    01 Bismo
                  </button>
                  {currentIndex > 1 && (
                    <>
                      <span aria-hidden="true">/</span>
                      <button
                        type="button"
                        onClick={onOpenIndex}
                        className="transition-colors hover:text-[#F6F4EF]"
                      >
                        … {currentIndex - 1} gunung
                      </button>
                    </>
                  )}
                  {currentIndex > 0 && (
                    <>
                      <span aria-hidden="true">/</span>
                      <span className="text-[#F6F4EF]">
                        {chapterCode} {current.name}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="mx-1">·</span>
                  <span className="font-mono-tabular text-[#E8B044]">
                    {chapterCode} / {totalCode}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {prevMountain && (
                    <button
                      type="button"
                      onClick={() => onGoToIndex(currentIndex - 1, -1)}
                      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 px-3.5 py-1.5 text-xs font-medium text-[#9AA3AE] transition-colors hover:border-white/30 hover:text-[#F6F4EF]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Kembali
                    </button>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => onEditMountain(current)}
                      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-[#F6F4EF] transition-colors hover:border-[#E8B044]/60 hover:text-[#E8B044]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit Gunung
                    </button>
                  )}
                </div>
              </div>

              {/* Hero Split: Kinetic Editorial Copy + 3D Floating Nested Portal */}
              <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
                <motion.div
                  style={{ y: heroCopyY }}
                  className="flex flex-col justify-between will-change-transform lg:col-span-5"
                >
                  <div>
                    <motion.p
                      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.05, ease: FLUID_EASE }}
                      className="text-xs font-medium text-[#E8B044]"
                    >
                      {current.isOrigin
                        ? 'Titik awal perjalanan · Pendakian pertama'
                        : `Bab ${chapterCode} · ${current.region}`}
                    </motion.p>

                    <MaskedReveal delay={0.1} className="mt-3">
                      <h1 className="font-display text-[clamp(2.65rem,5vw,4.5rem)] font-semibold leading-[1.03] tracking-tight text-[#F6F4EF]">
                        {current.name}
                      </h1>
                    </MaskedReveal>

                    <motion.p
                      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 0.18, ease: FLUID_EASE }}
                      className="mt-4 font-display text-xl italic leading-snug text-[#F6F4EF]/82"
                    >
                      {current.subtitle}
                    </motion.p>

                    <motion.p
                      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 0.24, ease: FLUID_EASE }}
                      className="mt-6 max-w-[58ch] text-[15px] leading-[1.72] text-[#9AA3AE]"
                    >
                      {current.storySummary}
                    </motion.p>

                    {/* Weather inline metadata (zero pills) */}
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                      className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#F6F4EF]/80"
                    >
                      {current.weatherTags.map((tag, i) => (
                        <span key={`${tag}-${i}`} className="flex items-center gap-2.5">
                          {i > 0 && <span className="text-[#9AA3AE]" aria-hidden="true">·</span>}
                          <span>{tag}</span>
                        </span>
                      ))}
                    </motion.div>

                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.34, ease: FLUID_EASE }}
                      className="mt-8 rounded-2xl border border-white/[0.08] bg-[#121519]/70 p-5 backdrop-blur-sm"
                    >
                      <p className="text-xs font-medium text-[#E8B044]/90">Sorotan momen lucu</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#F6F4EF]/90">
                        {current.funnyHighlight}
                      </p>
                    </motion.div>
                  </div>

                  {/* Magnetic Primary CTA */}
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4, ease: FLUID_EASE }}
                    className="mt-9 flex flex-wrap items-center gap-3"
                  >
                    {nextMountain ? (
                      <MagneticButton
                        onClick={() => onGoToIndex(currentIndex + 1, 1)}
                        className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#E8B044] px-7 py-3.5 text-sm font-semibold text-[#090B0D] shadow-lg shadow-[#E8B044]/15 transition-colors hover:bg-[#F3C15D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044]"
                      >
                        <span>Masuk ke {nextMountain.name.replace(/^Gunung |^Bukit /, '')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </MagneticButton>
                    ) : (
                      <MagneticButton
                        onClick={() => onGoToIndex(0, -1)}
                        className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#E8B044] px-7 py-3.5 text-sm font-semibold text-[#090B0D] transition-colors hover:bg-[#F3C15D]"
                      >
                        <span>Kembali ke Awal (Bismo)</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </MagneticButton>
                    )}

                    <a
                      href="#galeri-slot"
                      className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.03] px-5 py-3.5 text-sm font-medium text-[#F6F4EF] backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/[0.08]"
                    >
                      Lihat {currentSlots.length} Slot Foto
                    </a>
                  </motion.div>
                </motion.div>

                {/* Right Column: Fluid Rounded Hero Portal with 3D Nested Floating Doorways */}
                <div
                  onMouseMove={handlePortalMouseMove}
                  onMouseLeave={handlePortalMouseLeave}
                  className="relative min-h-[400px] lg:col-span-7 lg:min-h-[580px]"
                >
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.94, borderRadius: '44px' }}
                    animate={{ opacity: 1, scale: 1, borderRadius: '28px' }}
                    transition={{ duration: 0.72, ease: FLUID_EASE }}
                    className="relative h-full w-full overflow-hidden rounded-[28px] border border-white/15 bg-[#121519] shadow-2xl"
                  >
                    <motion.div
                      style={{ x: bgShiftX, y: bgShiftY, scale: heroBgScale }}
                      className="absolute -inset-5 will-change-transform"
                    >
                      <motion.div style={{ y: heroBgY }} className="h-full w-full will-change-transform">
                        <SmartImage
                          src={current.coverImageUrl}
                          alt={current.name}
                          fallbackSeed={current.id}
                          accentHue={current.accentHue}
                          elevation={current.elevation}
                          fallbackLabel={current.name}
                          className="h-full w-full"
                          imgClassName="h-full w-full object-cover"
                        />
                      </motion.div>
                    </motion.div>

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B0D]/85 via-[#090B0D]/15 to-transparent" />

                    {/* Floating Nested Doorway to Next Mountain */}
                    {nextMountain && (
                      <motion.div
                        style={{ x: portalShiftX, y: portalShiftY }}
                        className="absolute bottom-5 right-5 z-10 w-[58%] max-w-[350px] will-change-transform sm:bottom-7 sm:right-7"
                      >
                        <motion.div style={{ y: portalScrollY }} className="animate-float-slow">
                          <TiltCard maxTilt={8} glareOpacity={0.22} className="rounded-2xl">
                            <button
                              type="button"
                              onClick={() => onGoToIndex(currentIndex + 1, 1)}
                              aria-label={`Masuk ke ${nextMountain.name}`}
                              className="group block w-full overflow-hidden rounded-2xl border border-white/35 bg-[#090B0D]/80 p-2 text-left shadow-2xl backdrop-blur-md transition-colors duration-300 hover:border-[#E8B044] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044]"
                            >
                              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#121519]">
                                <SmartImage
                                  src={nextMountain.coverImageUrl}
                                  alt={nextMountain.name}
                                  fallbackSeed={nextMountain.id}
                                  accentHue={nextMountain.accentHue}
                                  compactFallback
                                  className="h-full w-full"
                                  imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-112"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B0D]/90 via-[#090B0D]/20 to-transparent" />

                                {afterNextMountain && (
                                  <motion.div
                                    aria-hidden="true"
                                    style={{ x: microShiftX, y: microShiftY }}
                                    className="absolute bottom-2 right-2 h-8 w-12 overflow-hidden rounded-lg border border-white/45 shadow-lg will-change-transform"
                                  >
                                    <SmartImage
                                      src={afterNextMountain.coverImageUrl}
                                      alt=""
                                      fallbackSeed={afterNextMountain.id}
                                      accentHue={afterNextMountain.accentHue}
                                      compactFallback
                                      className="h-full w-full"
                                    />
                                  </motion.div>
                                )}

                                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 pr-16">
                                  <span className="font-mono-tabular text-[11px] text-[#E8B044]">
                                    Berikutnya · {String(currentIndex + 2).padStart(2, '0')}
                                  </span>
                                  <p className="font-display text-sm font-semibold leading-tight text-[#F6F4EF] sm:text-base">
                                    {nextMountain.name}
                                  </p>
                                </div>
                              </div>
                            </button>
                          </TiltCard>
                        </motion.div>
                      </motion.div>
                    )}

                    {/* Subtle elevation label bottom-left */}
                    <div className="pointer-events-none absolute bottom-6 left-6 hidden sm:block">
                      <span className="font-mono-tabular text-xs text-[#F6F4EF]/85">
                        {current.elevation.toLocaleString('id-ID')} mdpl
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Clean 4-column metadata strip below hero split */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25, ease: FLUID_EASE }}
                className="mt-10 grid grid-cols-2 rounded-2xl border border-white/[0.09] bg-[#121519]/65 backdrop-blur-md md:grid-cols-4"
              >
                <div className="p-5 md:border-r md:border-white/[0.08] md:px-6">
                  <p className="text-xs text-[#9AA3AE]">Ketinggian</p>
                  <p className="mt-1 font-mono-tabular text-lg font-medium text-[#F6F4EF]">
                    {current.elevation.toLocaleString('id-ID')} mdpl
                  </p>
                </div>
                <div className="p-5 md:border-r md:border-white/[0.08] md:px-6">
                  <p className="text-xs text-[#9AA3AE]">Wilayah</p>
                  <p className="mt-1 text-sm font-medium text-[#F6F4EF]">{current.region}</p>
                </div>
                <div className="border-t border-white/[0.08] p-5 md:border-r md:border-t-0 md:px-6">
                  <p className="text-xs text-[#9AA3AE]">Waktu Pendakian</p>
                  <p className="mt-1 text-sm font-medium text-[#F6F4EF]">
                    {current.hikeDate || 'Belum diisi'}
                  </p>
                </div>
                <div className="border-t border-white/[0.08] p-5 md:border-t-0 md:px-6">
                  <p className="text-xs text-[#9AA3AE]">Koleksi Foto</p>
                  <p className="mt-1 font-mono-tabular text-lg font-medium text-[#E8B044]">
                    {filledCount} / {currentSlots.length}
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Kinetic infinite marquee ribbon divider */}
            <div className="mt-14">
              <MarqueeRibbon items={marqueeItems} accentHue={current.accentHue} />
            </div>

            {/* Photo Gallery Template Slots */}
            <div
              id="galeri-slot"
              className="mx-auto mt-14 max-w-[1440px] scroll-mt-24 px-6 lg:px-10"
            >
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: FLUID_EASE }}
                className="flex flex-wrap items-end justify-between gap-6"
              >
                <div>
                  <h2 className="font-display text-3xl font-semibold text-[#F6F4EF] sm:text-4xl">
                    Arsip & Template Foto {current.name.replace(/^Gunung |^Bukit /, '')}
                  </h2>
                  <p className="mt-2.5 max-w-[60ch] text-sm leading-relaxed text-[#9AA3AE]">
                    {canEdit
                      ? 'Klik slot mana pun untuk mengunggah foto dan menulis cerita lucu. Jumlah slot bisa diatur bebas kapan saja.'
                      : 'Arahkan kursor untuk efek kedalaman dan klik kartu untuk masuk membaca cerita lengkapnya.'}
                  </p>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentSlots.length <= 1}
                      onClick={() => onRemoveLastSlot(current.id)}
                      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-[#F6F4EF] transition-colors hover:border-white/35 disabled:opacity-35"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      Kurangi Slot
                    </button>
                    <MagneticButton
                      disabled={currentSlots.length >= 40}
                      onClick={() => onAddSlot(current.id)}
                      strength={0.18}
                      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#E8B044] px-4 py-2 text-xs font-semibold text-[#090B0D] transition-colors hover:bg-[#F3C15D] disabled:opacity-35"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Tambah Slot
                    </MagneticButton>
                  </div>
                )}
              </motion.div>

              <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {currentSlots.map((slot, sIdx) => (
                  <SlotTemplateCard
                    key={slot.id}
                    slot={slot}
                    index={sIdx}
                    accentHue={current.accentHue}
                    canEdit={canEdit}
                    featured={sIdx === 0 && currentSlots.length >= 4}
                    onOpen={onOpenSlot}
                  />
                ))}
              </div>

              {nextMountain && (
                <BottomGateParallax
                  key={nextMountain.id}
                  nextMountain={nextMountain}
                  nextChapterNum={String(currentIndex + 2).padStart(2, '0')}
                  totalCode={totalCode}
                  onEnter={() => onGoToIndex(currentIndex + 1, 1)}
                />
              )}
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      {/* Floating Frosted-Glass Bottom Chapter Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3">
        <div className="pointer-events-auto flex max-w-[1100px] items-center gap-2 rounded-full border border-white/15 bg-[#0E1115]/82 p-1.5 shadow-2xl backdrop-blur-xl">
          <button
            type="button"
            disabled={!prevMountain}
            onClick={() => prevMountain && onGoToIndex(currentIndex - 1, -1)}
            aria-label="Gunung sebelumnya"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#F6F4EF] transition-colors hover:bg-white/10 disabled:opacity-25"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex max-w-[68vw] items-center gap-1 overflow-x-auto no-scrollbar sm:max-w-[760px]">
            {mountains.map((m, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onGoToIndex(idx, idx > currentIndex ? 1 : -1)}
                  title={`${String(idx + 1).padStart(2, '0')}. ${m.name}`}
                  className={`relative flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs transition-colors ${
                    active ? 'font-semibold text-[#090B0D]' : 'text-[#9AA3AE] hover:text-[#F6F4EF]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dock-active-pill"
                      transition={{ duration: 0.35, ease: FLUID_EASE }}
                      className="absolute inset-0 rounded-full bg-[#E8B044]"
                    />
                  )}
                  <span className="relative z-10 font-mono-tabular">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {active && (
                    <span className="relative z-10 hidden sm:inline">
                      {m.name.replace(/^Gunung |^Bukit /, '')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!nextMountain}
            onClick={() => nextMountain && onGoToIndex(currentIndex + 1, 1)}
            aria-label="Gunung berikutnya"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#F6F4EF] transition-colors hover:bg-white/10 disabled:opacity-25"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
