import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Heart } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { AmbientRomanticBackground } from '../animations/AmbientRomanticBackground';
import { HeartExplosion } from '../animations/HeartExplosion';
import { LoveButton } from '../ui/LoveButton';

type QuestionStep = 'first' | 'second' | 'dodging' | 'accepted';

export const LoveQuestionGame: React.FC = () => {
  const { config, completeIntroFlow } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<QuestionStep>('first');
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [explosionKey, setExplosionKey] = useState(0);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const lq = config?.loveQuestion;

  const moveNoButton = useCallback(() => {
    const container = arenaRef.current;
    const maxX = container ? Math.min(130, container.clientWidth * 0.3) : 110;
    const maxY = 85;
    const randomX = (Math.random() * 2 - 1) * maxX;
    const randomY = (Math.random() * 2 - 1) * maxY;
    setNoOffset({
      x: Math.round(randomX),
      y: Math.round(randomY),
    });
    setDodgeCount((c) => c + 1);
  }, []);

  if (!lq) return null;

  const handleYes = () => {
    setStep('accepted');
    setExplosionKey((k) => k + 1);
    setTimeout(() => {
      completeIntroFlow('home');
    }, 1800);
  };

  const dodgingMessages = lq.dodgingMessages;
  const activeDodgeMsg =
    dodgeCount > 0
      ? dodgingMessages[(dodgeCount - 1) % dodgingMessages.length]
      : null;

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-gradient-to-br from-pink-100 via-rose-100 to-purple-100 animate-romantic-gradient">
      <AmbientRomanticBackground variant="pastel" showPetals showStars />
      <HeartExplosion triggerKey={explosionKey} count={36} mode="hearts" />

      <motion.div
        ref={arenaRef}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-xl rounded-[2.25rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_28px_70px_-15px_rgba(225,29,72,0.26)] p-7 sm:p-11 text-center overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {step === 'accepted' ? (
            <motion.div
              key="accepted"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 space-y-4"
            >
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }
                }
                transition={{ duration: 0.8, repeat: Infinity }}
                className="text-6xl"
              >
                🥳❤️
              </motion.div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-rose-700">
                {lq.yesResponse}
              </h2>
              <p className="text-rose-500 font-semibold">
                Entering our little universe...
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={step}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-100 flex items-center justify-center text-3xl shadow-inner">
                {step === 'first' ? '🥺' : step === 'second' ? '😿' : '😭'}
              </div>

              {step === 'first' && (
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-rose-900">
                  {lq.firstQuestion}
                </h2>
              )}

              {step === 'second' && (
                <div className="space-y-2">
                  <h2 className="font-display text-2xl sm:text-4xl font-bold text-rose-900">
                    {lq.secondQuestion}
                  </h2>
                  <p className="text-sm sm:text-base text-rose-600 font-medium">
                    Think carefully before breaking my tiny fragile heart... 💔
                  </p>
                </div>
              )}

              {step === 'dodging' && (
                <div className="space-y-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-900 leading-snug">
                    {lq.noAgainHeadline}
                  </h2>
                  <p className="text-lg font-bold text-rose-600">
                    {lq.noAgainSubline}
                  </p>
                  {activeDodgeMsg && (
                    <motion.p
                      key={dodgeCount}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-block px-4 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700"
                    >
                      {activeDodgeMsg}
                    </motion.p>
                  )}
                </div>
              )}

              <div className="relative pt-4 pb-8 min-h-[120px] flex flex-wrap items-center justify-center gap-4">
                {/* Stable YES button */}
                <LoveButton
                  size="lg"
                  onClick={handleYes}
                  className="min-w-[140px] z-10"
                >
                  <Heart className="w-5 h-5 fill-white" />
                  YES ❤️
                </LoveButton>

                {/* NO button */}
                {step === 'first' && (
                  <LoveButton
                    variant="secondary"
                    size="lg"
                    onClick={() => setStep('second')}
                    className="min-w-[140px]"
                  >
                    NO 🙄
                  </LoveButton>
                )}

                {step === 'second' && (
                  <LoveButton
                    variant="secondary"
                    size="lg"
                    onClick={() => {
                      setStep('dodging');
                      moveNoButton();
                    }}
                    className="min-w-[140px]"
                  >
                    NO 😒
                  </LoveButton>
                )}

                {step === 'dodging' && (
                  <motion.button
                    type="button"
                    animate={{ x: noOffset.x, y: noOffset.y }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    onMouseEnter={moveNoButton}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      moveNoButton();
                    }}
                    onClick={moveNoButton}
                    className="px-6 py-3.5 rounded-2xl bg-white/95 text-rose-700 border border-rose-300 font-semibold shadow-md cursor-pointer select-none touch-none min-w-[130px]"
                  >
                    NO 😤
                  </motion.button>
                )}
              </div>

              {/* Never trap the visitor */}
              {step !== 'first' && (
                <div className="pt-2 border-t border-rose-100">
                  <button
                    type="button"
                    onClick={() => completeIntroFlow('home')}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    Okay okay, let me continue to our universe anyway
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
