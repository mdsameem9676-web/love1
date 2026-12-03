import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import { HeartExplosion } from '../animations/HeartExplosion';
import { LoveButton } from '../ui/LoveButton';
import { TypingText } from '../ui/TypingText';

export const ReasonsILoveYou: React.FC = () => {
  const { config, progress, markReasonRevealed } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [burstKey, setBurstKey] = useState(0);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  if (!config) return null;
  const reasons = config.reasons;

  const toggleCard = (id: string) => {
    const isCurrentlyFlipped = flippedIds.includes(id);
    if (!isCurrentlyFlipped) {
      setFlippedIds((prev) => [...prev, id]);
      markReasonRevealed(id);
      setBurstKey((k) => k + 1);
    } else {
      setFlippedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleShowAnother = () => {
    const unflipped = reasons.find((r) => !flippedIds.includes(r.id));
    const target =
      unflipped ?? reasons[Math.floor(Math.random() * reasons.length)];
    if (!flippedIds.includes(target.id)) {
      setFlippedIds((prev) => [...prev, target.id]);
    }
    markReasonRevealed(target.id);
    setSpotlightId(target.id);
    setBurstKey((k) => k + 1);
  };

  return (
    <div className="space-y-8">
      <HeartExplosion triggerKey={burstKey} count={18} mode="hearts" />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Tap Any Card to Reveal
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-900">
            Reasons I Love You
          </h1>
          <p className="mt-1 text-sm sm:text-base text-rose-700/85">
            Revealed {progress.revealedReasonIds.length} of {reasons.length} little love notes {GIRLFRIEND_PERSONALIZATION.reasons.subtitleSuffix}.
          </p>
        </div>

        <LoveButton onClick={handleShowAnother}>
          Show Me Another Reason ❤️
        </LoveButton>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {reasons.map((reason, idx) => {
          const isFlipped = flippedIds.includes(reason.id);
          const isSpotlit = spotlightId === reason.id;

          return (
            <motion.div
              key={reason.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 24, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: isSpotlit ? 1.03 : 1 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              onClick={() => toggleCard(reason.id)}
              className="perspective-1000 h-60 cursor-pointer select-none"
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="relative w-full h-full preserve-3d"
              >
                {/* Front Face */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-3xl p-6 flex flex-col items-center justify-center text-center bg-gradient-to-br from-white/90 via-rose-50/90 to-pink-100/90 border-2 shadow-lg transition-shadow hover:shadow-xl ${
                    isSpotlit ? 'border-rose-400 ring-2 ring-rose-300' : 'border-white'
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center text-3xl mb-3 shadow-inner">
                    {reason.emoji}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                    Reason #{idx + 1}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-rose-900">
                    {reason.shortText}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-rose-500">
                    <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                    Tap to flip
                  </span>
                </div>

                {/* Back Face */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl p-6 flex flex-col justify-between bg-gradient-to-br from-rose-500 via-pink-500 to-fuchsia-500 text-white shadow-xl border border-rose-300/60">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{reason.emoji}</span>
                    <span className="text-xs font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-medium leading-relaxed">
                    {isFlipped && (
                      <TypingText
                        text={reason.fullText}
                        speedMs={20}
                        showCursor={false}
                      />
                    )}
                  </div>
                  <div className="text-right text-xs text-rose-100 font-semibold">
                    Tap to flip back 💗
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
