import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { AmbientRomanticBackground } from '../animations/AmbientRomanticBackground';
import { TeddyBearIllustration } from '../animations/CuteIllustrations';
import { LoveButton } from '../ui/LoveButton';
import { TypingText } from '../ui/TypingText';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';

export const WelcomeScreen: React.FC = () => {
  const { config, setStage } = useUniverse();
  const prefersReducedMotion = useReducedMotion();
  const [lineIndex, setLineIndex] = useState(0);

  const welcome = config?.welcome;
  const typingLines = welcome?.typingLines ?? [
    'Every sparkle in here belongs to you...',
  ];

  useEffect(() => {
    if (typingLines.length <= 1) return;
    const timer = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % typingLines.length);
    }, 4400);
    return () => clearInterval(timer);
  }, [typingLines.length]);

  if (!welcome) return null;

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-gradient-to-br from-rose-50 via-pink-100 to-purple-100 animate-romantic-gradient">
      <AmbientRomanticBackground variant="pastel" showPetals showStars />

      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-2xl rounded-[2.25rem] bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_28px_70px_-18px_rgba(225,29,72,0.28)] p-7 sm:p-12 text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-100 to-purple-100 text-rose-700 text-xs sm:text-sm font-semibold mb-5 border border-rose-200/70">
          <Sparkles className="w-4 h-4 text-rose-500" />
          {GIRLFRIEND_PERSONALIZATION.welcome.badge}
        </div>

        <div className="relative flex justify-center mb-4">
          <TeddyBearIllustration className="w-40 h-40 sm:w-48 sm:h-48" />
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [1, 1.22, 1], opacity: [0.85, 1, 0.85] }
            }
            transition={{ duration: 1.2, repeat: Infinity }}
            className="absolute right-1/4 top-2 text-rose-500"
          >
            <Heart className="w-7 h-7 fill-rose-500 drop-shadow" />
          </motion.div>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold text-rose-900 leading-tight">
          {welcome.heading}
        </h1>

        <p className="mt-3 text-base sm:text-lg text-rose-700/90 font-semibold">
          {welcome.subtitle}
        </p>

        <div className="mt-6 min-h-[3.2rem] flex items-center justify-center px-4 py-3 rounded-2xl bg-rose-50/90 border border-rose-200/70">
          <TypingText
            key={lineIndex}
            text={typingLines[lineIndex]}
            speedMs={30}
            className="text-sm sm:text-base font-medium text-rose-800 italic"
          />
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <LoveButton
            size="lg"
            onClick={() => setStage('love-question')}
            className="px-9 py-4 text-lg"
          >
            {welcome.ctaLabel}
          </LoveButton>
          <span className="text-xs text-rose-500 font-medium">
            Warning: Extreme cuteness &amp; dramatic boyfriend energy ahead ✨
          </span>
        </div>
      </motion.div>
    </div>
  );
};
