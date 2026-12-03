import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  Heart,
  Home,
  Lock,
  LogOut,
  Mail,
  Menu,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useUniverse, type UniverseSectionId } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import { AmbientRomanticBackground } from '../animations/AmbientRomanticBackground';

const NAV_ITEMS: {
  id: UniverseSectionId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'memories', label: 'Our Memories', icon: Camera },
  { id: 'reasons', label: 'Reasons I Love You', icon: Sparkles },
  { id: 'jealousy', label: 'Jealous Boyfriend Zone', icon: ShieldAlert },
  { id: 'locker', label: 'Secret Love Locker', icon: Lock },
  { id: 'final-letter', label: 'Final Love Letter', icon: Mail },
];

export const NavigationShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    config,
    activeSection,
    navigateToSection,
    lockUniverse,
    ambientEffectsEnabled,
    setAmbientEffectsEnabled,
  } = useUniverse();
  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (id: UniverseSectionId) => {
    navigateToSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row">
      <AmbientRomanticBackground
        variant="pastel"
        enabled={ambientEffectsEnabled}
        showPetals={false}
        showStars
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen z-20 p-4">
        <div className="flex-1 flex flex-col rounded-[2rem] bg-white/80 backdrop-blur-xl border border-white shadow-[0_20px_50px_-18px_rgba(225,29,72,0.2)] p-4 overflow-y-auto">
          <div className="px-3 py-3 mb-3 border-b border-rose-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-rose-900 leading-tight">
                  My Love Universe
                </h2>
                <p className="text-xs font-semibold text-rose-500">
                  For {config?.profile.girlfriendNickname ?? GIRLFRIEND_PERSONALIZATION.name}
                </p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5" aria-label="Main sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-rose-800 hover:bg-rose-50/90'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktopActiveNav"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 shadow-md shadow-rose-300/60"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10 shrink-0" />
                  <span className="relative z-10 flex-1 text-left truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 mt-3 border-t border-rose-100 space-y-2">
            <button
              type="button"
              onClick={() => setAmbientEffectsEnabled(!ambientEffectsEnabled)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <span>Floating Hearts</span>
              <span>{ambientEffectsEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => void lockUniverse()}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-100/80 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock Universe
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 px-4 py-3 bg-white/80 backdrop-blur-xl border-b border-rose-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 text-white flex items-center justify-center shadow">
            <Heart className="w-4 h-4 fill-white" />
          </span>
          <div className="text-left">
            <p className="font-display text-base font-bold text-rose-900 leading-none">
              My Love Universe
            </p>
            <p className="text-[11px] font-semibold text-rose-500 mt-0.5">
              {NAV_ITEMS.find((n) => n.id === activeSection)?.label}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="p-2.5 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-rose-950/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto w-72 max-w-[85vw] h-full bg-white/95 p-5 overflow-y-auto flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-rose-100">
                  <span className="font-display text-lg font-bold text-rose-900">
                    Sections
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg bg-rose-100 text-rose-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-1.5" aria-label="Mobile sections">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow'
                            : 'text-rose-800 hover:bg-rose-50'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1 text-left">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 mt-4 border-t border-rose-100 space-y-2">
                <button
                  type="button"
                  onClick={() => setAmbientEffectsEnabled(!ambientEffectsEnabled)}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50"
                >
                  <span>Floating Hearts</span>
                  <span>{ambientEffectsEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void lockUniverse()}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-100/70"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Lock Universe
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 p-4 sm:p-6 lg:p-10 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
};
