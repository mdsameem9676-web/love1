import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { CalendarHeart, Eye, EyeOff, KeyRound } from 'lucide-react';
import { loginWithSecretPassword } from '../../services/api';
import { AmbientRomanticBackground } from '../animations/AmbientRomanticBackground';
import { AnimatedEnvelope } from '../animations/AnimatedEnvelope';
import { HeartExplosion } from '../animations/HeartExplosion';
import { HeartLockIllustration } from '../animations/HeartLockIllustration';
import { LoveButton } from '../ui/LoveButton';
import { UniverseContext } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';

interface PasswordGateProps {
  onAdminAuthenticated?: () => void;
}

export const PasswordGate: React.FC<PasswordGateProps> = ({
  onAdminAuthenticated,
}) => {
  const universeCtx = useContext(UniverseContext);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [explosionKey, setExplosionKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || unlocked) return;

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const result = await loginWithSecretPassword(password);
      if (!result.ok) {
        setErrorMsg(
          result.message ||
            "Oops! That's not our special date. Try again, Princess!"
        );
        setShakeKey((k) => k + 1);
        setSubmitting(false);
        return;
      }

      setUnlocked(true);
      setExplosionKey((k) => k + 1);

      setTimeout(async () => {
        if (result.role === 'admin') {
          if (onAdminAuthenticated) {
            onAdminAuthenticated();
          } else {
            navigate('/admin');
          }
          return;
        }

        if (universeCtx) {
          await universeCtx.loadAuthenticatedUniverse('welcome');
        } else {
          navigate('/');
        }
      }, 1400);
    } catch {
      setErrorMsg("Oops! That's not our special date. Try again, Princess!");
      setShakeKey((k) => k + 1);
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-gradient-to-br from-[#fffaf7] via-rose-50 to-purple-50 animate-romantic-gradient">
      <AmbientRomanticBackground variant="pastel" showPetals={false} showStars />
      <HeartExplosion triggerKey={explosionKey} count={32} mode="hearts" />

      <motion.div
        initial={
          prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md rounded-[2.25rem] bg-[#fffdf9]/90 backdrop-blur-xl border border-rose-100 shadow-[0_28px_70px_-20px_rgba(190,18,60,0.22)] p-7 sm:p-10 text-center"
      >
        {/* Subtle Calendar Date & Lock Motif */}
        <div className="flex items-center justify-center gap-5 mb-5">
          <HeartLockIllustration unlocked={unlocked} shakeKey={shakeKey} />

          <motion.div
            animate={
              unlocked && !prefersReducedMotion
                ? { rotate: 0, scale: 1.05 }
                : { rotate: 3, scale: 1 }
            }
            className="w-24 rounded-2xl bg-white border border-rose-200 shadow-md overflow-hidden select-none"
            aria-hidden="true"
          >
            <div className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-bold uppercase tracking-widest py-1.5 flex items-center justify-center gap-1">
              <CalendarHeart className="w-3 h-3" />
              Our Date
            </div>
            <div className="py-3 px-2 space-y-1">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-rose-800 tracking-wider">
                <span>DD</span>
                <span className="text-rose-300">-</span>
                <span>MM</span>
                <span className="text-rose-300">-</span>
                <span>YY</span>
              </div>
              <p className="text-[10px] font-medium text-rose-400">
                Marked in ❤️
              </p>
            </div>
          </motion.div>
        </div>

        <div className="mb-5">
          <AnimatedEnvelope
            isOpen={unlocked}
            size="sm"
            label={GIRLFRIEND_PERSONALIZATION.login.envelopeLabel}
            sublabel={unlocked ? 'Unlocked with love' : undefined}
          />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50 border border-rose-200/70 text-rose-700 text-xs font-semibold mb-3">
          <CalendarHeart className="w-3.5 h-3.5 text-rose-500" />
          {GIRLFRIEND_PERSONALIZATION.login.dateBadge}
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-rose-950 leading-snug">
          {GIRLFRIEND_PERSONALIZATION.login.heading}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-rose-700/85 font-medium">
          {GIRLFRIEND_PERSONALIZATION.login.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="relative">
            <KeyRound className="w-4 h-4 text-rose-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="DD-MM-YY"
              autoComplete="off"
              autoCapitalize="none"
              inputMode="text"
              disabled={submitting || unlocked}
              aria-label="Secret password"
              className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-white border border-rose-200 text-rose-950 placeholder:text-rose-300 font-semibold tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-rose-400 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-rose-400 hover:text-rose-600 transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {errorMsg && (
            <motion.p
              key={shakeKey}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
            >
              {errorMsg}
            </motion.p>
          )}

          {unlocked ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-3 px-4 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold shadow-lg"
            >
              Unlocked! Opening your universe...
            </motion.div>
          ) : (
            <LoveButton
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? 'Checking Key...' : 'Unlock My World'}
            </LoveButton>
          )}
        </form>
      </motion.div>
    </div>
  );
};
