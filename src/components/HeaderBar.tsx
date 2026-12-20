import { motion } from 'framer-motion';
import type { ActiveView } from '../types/catalog';
import { FLUID_EASE, MagneticButton } from './MotionPrimitives';

interface HeaderBarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  isOwner: boolean;
  isSignedIn: boolean;
  authLoading: boolean;
  onAuthAction: () => void;
}

export function HeaderBar({
  activeView,
  onNavigate,
  isOwner,
  isSignedIn,
  authLoading,
  onAuthAction,
}: HeaderBarProps) {
  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'portal', label: 'Jelajah' },
    { id: 'index', label: 'Indeks Gunung' },
    { id: 'origin', label: 'Awal di Bismo' },
    { id: 'manage', label: 'Kelola' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#090B0D]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('portal')}
          className="font-display shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-[#F6F4EF] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044]"
        >
          Jejak Puncak
        </button>

        {/* Zone 2: 4 concise single-line navigation links with gliding layoutId indicator */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044] ${
                  active ? 'text-[#F6F4EF]' : 'text-[#9AA3AE] hover:text-[#F6F4EF]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={{ duration: 0.35, ease: FLUID_EASE }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#E8B044]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 magnetic primary action */}
        <div className="flex shrink-0 items-center">
          <MagneticButton
            disabled={authLoading}
            onClick={onAuthAction}
            strength={0.18}
            className={`shrink-0 whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B044] ${
              isOwner
                ? 'border border-[#E8B044]/50 bg-[#E8B044]/10 text-[#E8B044] hover:bg-[#E8B044]/20'
                : isSignedIn
                  ? 'border border-white/20 bg-white/5 text-[#F6F4EF] hover:bg-white/15'
                  : 'bg-[#E8B044] text-[#090B0D] hover:bg-[#F3C15D]'
            }`}
          >
            {authLoading
              ? 'Memeriksa...'
              : isOwner
                ? 'Keluar Pemilik'
                : isSignedIn
                  ? 'Keluar Akun'
                  : 'Masuk Pemilik'}
          </MagneticButton>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Navigasi seluler"
        className="flex h-10 items-center gap-5 overflow-x-auto border-t border-white/[0.06] px-6 text-xs font-medium no-scrollbar md:hidden"
      >
        {navItems.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative shrink-0 whitespace-nowrap py-1 transition-colors ${
                active ? 'text-[#E8B044]' : 'text-[#9AA3AE]'
              }`}
            >
              {item.label}
              {active && (
                <motion.span
                  layoutId="mobile-nav-underline"
                  transition={{ duration: 0.3, ease: FLUID_EASE }}
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[9px] h-[2px] rounded-full bg-[#E8B044]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
