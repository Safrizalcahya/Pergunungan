import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  useEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';

export const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

/** Thin top scroll-linked reading progress line */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#E8B044]/40 via-[#E8B044] to-[#F5E0A3]"
    />
  );
}

/** Soft warm ambient light tracking pointer movement across the dark canvas */
export function SpotlightBackdrop({ accentHue = '#E8B044' }: { accentHue?: string }) {
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(50);
  const y = useMotionValue(22);
  const sx = useSpring(x, { stiffness: 70, damping: 24, mass: 0.8 });
  const sy = useSpring(y, { stiffness: 70, damping: 24, mass: 0.8 });
  const bg = useMotionTemplate`radial-gradient(680px circle at ${sx}% ${sy}%, ${accentHue}1E 0%, ${accentHue}09 32%, transparent 68%)`;

  useEffect(() => {
    if (prefersReduced) return;
    const onMove = (e: globalThis.MouseEvent) => {
      x.set((e.clientX / window.innerWidth) * 100);
      y.set((e.clientY / window.innerHeight) * 100);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [prefersReduced, x, y]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ background: prefersReduced ? undefined : bg }}
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
    />
  );
}

/** Magnetic spring button that gently leans toward the cursor on hover */
interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ariaLabel,
  strength = 0.24,
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(dx * strength);
    my.set(dy * strength);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/** Smooth 3D perspective tilt card with moving specular light sheen */
interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  glareOpacity = 0.14,
}: TiltCardProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const active = useMotionValue(0);

  const rotateX = useSpring(
    useTransform(py, [0, 1], prefersReduced ? [0, 0] : [maxTilt, -maxTilt]),
    { stiffness: 200, damping: 24 },
  );
  const rotateY = useSpring(
    useTransform(px, [0, 1], prefersReduced ? [0, 0] : [-maxTilt, maxTilt]),
    { stiffness: 200, damping: 24 },
  );
  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${useTransform(px, (v) => v * 100)}% ${useTransform(py, (v) => v * 100)}%, rgba(255,255,255,${glareOpacity}) 0%, transparent 65%)`;
  const glareOpacitySpring = useSpring(active, { stiffness: 180, damping: 26 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    px.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    py.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
    active.set(1);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
    active.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="h-full w-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full w-full will-change-transform ${className}`}
      >
        {children}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg, opacity: glareOpacitySpring }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}

/** Smooth kinetic mask reveal for editorial titles and copy */
interface MaskedRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function MaskedReveal({ children, delay = 0, className = '' }: MaskedRevealProps) {
  const prefersReduced = useReducedMotion();
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={prefersReduced ? false : { y: '105%', opacity: 0.2 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.65, delay, ease: FLUID_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Infinite subtle editorial marquee ribbon divider */
export function MarqueeRibbon({ items, accentHue = '#E8B044' }: { items: string[]; accentHue?: string }) {
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-white/10 bg-[#0E1115]/70 py-3.5 backdrop-blur-sm"
    >
      <div className="animate-marquee items-center gap-8 text-xs font-medium tracking-wide text-[#B7C0C9]">
        {loop.map((text, idx) => (
          <span key={`${text}-${idx}`} className="flex shrink-0 items-center gap-8 whitespace-nowrap">
            <span className="font-display text-sm italic text-[#F6F4EF]/85">{text}</span>
            <span
              className="h-1 w-1 rounded-full"
              style={{ backgroundColor: accentHue, opacity: 0.75 }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Layered SVG mountain silhouettes drifting at 3 different scroll parallax velocities */
export function AlpineRidgeParallax({ accentHue = '#E8B044' }: { accentHue?: string }) {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const farY = useTransform(scrollY, [0, 1400], prefersReduced ? [0, 0] : [0, -60]);
  const midY = useTransform(scrollY, [0, 1400], prefersReduced ? [0, 0] : [0, -110]);
  const nearY = useTransform(scrollY, [0, 1400], prefersReduced ? [0, 0] : [0, -160]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[42vh] overflow-hidden opacity-45"
    >
      <motion.svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        style={{ y: farY }}
        className="absolute inset-x-0 bottom-0 h-[105%] w-full will-change-transform"
      >
        <path
          d="M0,210 Q180,120 360,175 T760,130 T1140,165 T1440,115 L1440,320 L0,320 Z"
          fill={`${accentHue}12`}
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        style={{ y: midY }}
        className="absolute inset-x-0 bottom-0 h-[90%] w-full will-change-transform"
      >
        <path
          d="M0,230 Q220,160 440,210 T920,175 T1280,215 T1440,185 L1440,320 L0,320 Z"
          fill="rgba(22, 26, 32, 0.58)"
          stroke="rgba(246, 244, 239, 0.06)"
          strokeWidth="1"
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        style={{ y: nearY }}
        className="absolute inset-x-0 -bottom-6 h-[72%] w-full will-change-transform"
      >
        <path
          d="M0,260 Q280,195 540,250 T1060,210 T1440,245 L1440,320 L0,320 Z"
          fill="rgba(12, 14, 18, 0.78)"
        />
      </motion.svg>
    </div>
  );
}
