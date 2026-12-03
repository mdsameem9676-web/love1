import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import { AmbientRomanticBackground } from '../animations/AmbientRomanticBackground';
import { AnimatedEnvelope } from '../animations/AnimatedEnvelope';
import { HeartExplosion } from '../animations/HeartExplosion';
import { LoveButton } from '../ui/LoveButton';
import { TypingText } from '../ui/TypingText';

export const FinalLoveLetter: React.FC = () => {
  const { config, incrementHugs } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<number>(prefersReducedMotion ? 5 : 1);
  const [explosionKey, setExplosionKey] = useState(0);
  const [hugSentHere, setHugSentHere] = useState(false);

  const startSequence = () => {
    setHugSentHere(false);
    if (prefersReducedMotion) {
      setStep(5);
      return;
    }
    setStep(1);
  };

  useEffect(() => {
    if (prefersReducedMotion) {
      setStep(5);
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [
      setTimeout(() => setStep(2), 700), // Glowing heart + floating envelope
      setTimeout(() => setStep(3), 1650), // Envelope opens
      setTimeout(() => setStep(4), 2550), // Letter slides out & typing starts
      setTimeout(() => {
        setStep(5); // Final explosion + footer
        setExplosionKey((k) => k + 1);
      }, 5200),
    ];

    return () => timers.forEach(clearTimeout);
  }, [prefersReducedMotion]);

  if (!config) return null;
  const { finalLetter } = config;

  const handleOneMoreHug = () => {
    setHugSentHere(true);
    setExplosionKey((k) => k + 1);
    incrementHugs();
  };

  return (
    <div className="relative min-h-[82vh] rounded-[2.25rem] overflow-hidden bg-gradient-to-b from-[#3b0722] via-[#590d32] to-[#2e0520] text-rose-50 p-5 sm:p-10 md:p-14 shadow-2xl border border-rose-400/25">
      {/* Sparkling stars & floating hearts */}
      <AmbientRomanticBackground variant="night" showPetals showStars />
      <HeartExplosion triggerKey={explosionKey} count={40} mode="hearts" />

      <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center space-y-8">
        {/* Step 1-2: Glowing Heart */}
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative flex items-center justify-center"
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [1, 1.3, 1], opacity: [0.45, 0.85, 0.45] }
            }
            transition={{ duration: 2.1, repeat: Infinity }}
            className="absolute w-28 h-28 rounded-full bg-rose-500/40 blur-2xl"
          />
          <motion.div
            animate={
              prefersReducedMotion ? undefined : { scale: [1, 1.12, 1] }
            }
            transition={{ duration: 1.25, repeat: Infinity }}
            className="relative w-16 h-16 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center shadow-[0_0_35px_rgba(244,63,94,0.75)]"
          >
            <Heart className="w-8 h-8 fill-white text-white" />
          </motion.div>
        </motion.div>

        {/* Step 2-3: Envelope floats in & slowly opens */}
        {step >= 2 && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 40, scale: 0.88 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <AnimatedEnvelope
              isOpen={step >= 3}
              size="md"
              label={GIRLFRIEND_PERSONALIZATION.finalPage.envelopeLabel}
              sublabel="With All My Heart"
            />
          </motion.div>
        )}

        {/* Step 4+: Love letter slides out with typing animation */}
        {step >= 4 && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 36, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="w-full rounded-[2rem] bg-gradient-to-b from-rose-50/98 to-pink-50/95 text-[#3b152c] p-6 sm:p-10 shadow-[0_28px_80px_-15px_rgba(0,0,0,0.45)] border-2 border-rose-200/90 text-left space-y-5"
          >
            <div className="flex items-center justify-between border-b border-rose-200 pb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-500">
                <Sparkles className="w-4 h-4" />
                Final Love Letter
              </span>
              <span className="font-handwriting text-xl font-bold text-rose-600">
                {GIRLFRIEND_PERSONALIZATION.loveLetters.salutation}
              </span>
            </div>

            <div className="space-y-4 font-display text-lg sm:text-xl leading-relaxed text-rose-950">
              {finalLetter.paragraphs.map((para, idx) => (
                <p key={para}>
                  <TypingText
                    text={para}
                    speedMs={18}
                    startDelayMs={idx * 950}
                    showCursor={idx === finalLetter.paragraphs.length - 1}
                  />
                </p>
              ))}
            </div>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: prefersReducedMotion ? 0 : 2.6, duration: 0.6 }}
              className="pt-3 text-center font-display text-2xl sm:text-3xl font-bold text-rose-600"
            >
              {finalLetter.closingLine}
            </motion.p>

            {/* One More Hug Button */}
            <div className="pt-4 flex flex-col items-center gap-3">
              <div className="flex flex-wrap justify-center gap-3">
                <LoveButton size="lg" onClick={handleOneMoreHug}>
                  {finalLetter.hugButtonText}
                </LoveButton>
                <LoveButton
                  variant="secondary"
                  size="md"
                  onClick={startSequence}
                >
                  <RotateCcw className="w-4 h-4" />
                  Replay Reveal
                </LoveButton>
              </div>

              {hugSentHere && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-sm sm:text-base font-bold text-rose-700 bg-rose-100/90 px-4 py-2.5 rounded-2xl border border-rose-200"
                >
                  {finalLetter.hugReplyText}
                </motion.p>
              )}
            </div>
          </motion.div>
        )}

        {/* Step 5: Gentle Glowing Final Footer */}
        {step >= 5 && (
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9 }}
            className="pt-2 pb-2"
          >
            <motion.p
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      textShadow: [
                        '0 0 8px rgba(251,113,133,0.45)',
                        '0 0 22px rgba(251,113,133,0.95)',
                        '0 0 8px rgba(251,113,133,0.45)',
                      ],
                    }
              }
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="font-handwriting text-2xl sm:text-3xl text-rose-200 font-bold"
            >
              {finalLetter.footerText}
            </motion.p>
          </motion.footer>
        )}
      </div>
    </div>
  );
};
