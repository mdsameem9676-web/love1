import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import type { JealousyZoneConfig } from '../../../types/universe';
import { HuggingCoupleCharacters } from '../../animations/CuteIllustrations';
import { HeartExplosion } from '../../animations/HeartExplosion';
import { GlassCard } from '../../ui/GlassCard';
import { LoveButton } from '../../ui/LoveButton';

interface FinalRomanticSurpriseProps {
  finalSurprise: JealousyZoneConfig['finalSurprise'];
  onHug: () => void;
  onBackToGallery: () => void;
}

export const FinalRomanticSurprise: React.FC<FinalRomanticSurpriseProps> = ({
  finalSurprise,
  onHug,
  onBackToGallery,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hugged, setHugged] = useState(false);
  const [confettiKey, setConfettiKey] = useState(1);

  const handleHugClick = () => {
    setHugged(true);
    setConfettiKey((k) => k + 1);
    onHug();
  };

  return (
    <div className="relative max-w-3xl mx-auto space-y-6">
      <HeartExplosion triggerKey={confettiKey} count={40} mode="confetti" />

      <motion.div
        initial={
          prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65 }}
      >
        <GlassCard className="p-7 sm:p-12 text-center space-y-6 bg-gradient-to-br from-rose-50/95 via-white to-purple-50/95 border-2 border-rose-200 shadow-2xl">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            The Ultimate Reveal
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-rose-900">
              {finalSurprise.heading}
            </h2>
            <p className="text-lg sm:text-xl font-bold text-rose-600">
              {finalSurprise.subtitle}
            </p>
          </div>

          <HuggingCoupleCharacters hugged={hugged} />

          <div className="space-y-4 text-base sm:text-lg text-rose-950/90 font-medium leading-relaxed max-w-xl mx-auto bg-white/85 rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-inner">
            {finalSurprise.paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
            <p className="pt-2 font-display text-2xl sm:text-3xl font-bold text-rose-600">
              {finalSurprise.closingLine}
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex flex-wrap justify-center gap-3">
              <LoveButton size="lg" onClick={handleHugClick}>
                <Heart className="w-5 h-5 fill-white" />
                {finalSurprise.hugButtonLabel}
              </LoveButton>
              <LoveButton
                variant="secondary"
                size="md"
                onClick={onBackToGallery}
              >
                <RotateCcw className="w-4 h-4" />
                Back to Gallery
              </LoveButton>
            </div>

            {hugged && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-5 py-3 rounded-2xl bg-rose-100 border border-rose-200 text-rose-800 font-bold text-sm sm:text-base"
              >
                {finalSurprise.hugReply}
              </motion.p>
            )}
          </div>

          <p className="pt-4 font-handwriting text-2xl sm:text-3xl font-bold text-rose-600">
            {finalSurprise.footer}
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
};
