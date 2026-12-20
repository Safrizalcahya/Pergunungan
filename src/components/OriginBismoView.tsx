import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import type { CatalogSettings, Mountain } from '../types/catalog';
import {
  AlpineRidgeParallax,
  FLUID_EASE,
  MagneticButton,
  MarqueeRibbon,
  MaskedReveal,
  SpotlightBackdrop,
  TiltCard,
} from './MotionPrimitives';
import { SmartImage } from './SmartImage';

interface OriginBismoViewProps {
  settings: CatalogSettings;
  bismo?: Mountain;
  totalMountains: number;
  onStartJourney: () => void;
}

const FOUR_WEATHERS = [
  {
    step: '01',
    title: 'Hujan',
    desc: 'Langit gelap turun tiba-tiba saat pendakian pertama. Jalur basah, jaket lembap, dan tawa gugup yang justru jadi kenangan paling hidup.',
  },
  {
    step: '02',
    title: 'Panas',
    desc: 'Begitu awan bergeser, matahari langsung terasa dekat. Napas pendek, istirahat berulang, dan janji palsu “lima menit lagi sampai”.',
  },
  {
    step: '03',
    title: 'Cerah',
    desc: 'Seluruh bukit di sekitar Bismo terbuka bersih tanpa kabut. Rasa lelah seketika berubah jadi kagum.',
  },
  {
    step: '04',
    title: 'Lautan Awan',
    desc: 'Pagi hari menghadiahkan hamparan awan keemasan sejauh mata memandang — momen tepat yang membuat saya jatuh cinta pada pendakian.',
  },
];

export function OriginBismoView({
  settings,
  bismo,
  totalMountains,
  onStartJourney,
}: OriginBismoViewProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['0%', '20%']);
  const secondaryY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['-8%', '14%']);
  const copyY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, -28]);

  return (
    <div ref={sectionRef} className="relative min-h-screen overflow-x-clip">
      <SpotlightBackdrop accentHue="#E8B044" />
      <AlpineRidgeParallax accentHue="#E8B044" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <motion.div
            style={{ y: copyY }}
            className="flex flex-col justify-between will-change-transform lg:col-span-5"
          >
            <div>
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: FLUID_EASE }}
                className="text-xs font-medium text-[#E8B044]"
              >
                Titik Nol · Gunung Bismo 2.365 mdpl
              </motion.p>
              <MaskedReveal delay={0.08} className="mt-4">
                <h1 className="font-display text-[clamp(2.5rem,4.6vw,4.25rem)] font-semibold leading-[1.05] text-[#F6F4EF]">
                  Satu Pendakian yang Menyalakan Semuanya
                </h1>
              </MaskedReveal>
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.2, ease: FLUID_EASE }}
                className="mt-6 max-w-[58ch] text-[15px] leading-[1.78] text-[#B8C0C8]"
              >
                {settings.introNote}
              </motion.p>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3, ease: FLUID_EASE }}
              className="mt-10"
            >
              <MagneticButton
                onClick={onStartJourney}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#E8B044] px-7 py-3.5 text-sm font-semibold text-[#090B0D] shadow-lg shadow-[#E8B044]/15 transition-colors hover:bg-[#F3C15D]"
              >
                <span>Mulai Masuk dari Gunung Bismo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
              <p className="mt-3 font-mono-tabular text-xs text-[#9AA3AE]">
                Dilanjutkan ke {Math.max(0, totalMountains - 1)} puncak berikutnya secara berurutan
              </p>
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-1 gap-4 lg:col-span-7">
            <TiltCard maxTilt={3.5} glareOpacity={0.14} className="rounded-3xl">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                <motion.div
                  style={{ y: heroY, scale: 1.14 }}
                  className="h-full w-full will-change-transform"
                >
                  <SmartImage
                    src={bismo?.coverImageUrl || '/src/assets/images/bismo_sea_of_clouds_1797771606105.jpg'}
                    alt="Lautan awan di Gunung Bismo"
                    fallbackSeed="bismo-origin-hero"
                    className="h-full w-full"
                  />
                </motion.div>
              </div>
            </TiltCard>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TiltCard maxTilt={4} glareOpacity={0.12} className="rounded-2xl">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10">
                  <motion.div
                    style={{ y: secondaryY, scale: 1.14 }}
                    className="h-full w-full will-change-transform"
                  >
                    <SmartImage
                      src="/src/assets/images/bismo_rain_to_sun_1797771608425.jpg"
                      alt="Transisi hujan ke cahaya cerah di jalur pegunungan"
                      fallbackSeed="bismo-rain-sun"
                      className="h-full w-full"
                    />
                  </motion.div>
                </div>
              </TiltCard>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25, ease: FLUID_EASE }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121519]/85 p-6 backdrop-blur-md"
              >
                <p className="font-display text-xl leading-snug text-[#F6F4EF]">
                  “Dari satu perjalanan di Bismo, muncul {totalMountains} cerita puncak yang selalu bikin tersenyum setiap dibuka kembali.”
                </p>
                <p className="mt-6 text-xs text-[#9AA3AE]">
                  Wonosobo, Jawa Tengah · Pendakian Pertama
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <MarqueeRibbon
        items={['Hujan', 'Panas', 'Cerah', 'Lautan Awan', 'Gunung Bismo', '2.365 mdpl']}
      />

      {/* 4 Weather moments with staggered kinetic reveal */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FOUR_WEATHERS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={prefersReduced ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: FLUID_EASE }}
              className="rounded-2xl border border-white/[0.09] bg-[#121519]/80 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-[#E8B044]/40"
            >
              <span className="font-mono-tabular text-xs text-[#E8B044]">{item.step}</span>
              <h2 className="mt-3 font-display text-2xl font-semibold text-[#F6F4EF]">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA3AE]">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
