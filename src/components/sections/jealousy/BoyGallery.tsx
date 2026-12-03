import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  Heart,
  MessageCircleHeart,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { BoyChallengeCard } from '../../../types/universe';
import { HuggingCoupleCharacters } from '../../animations/CuteIllustrations';
import { GlassCard } from '../../ui/GlassCard';
import { LoveButton } from '../../ui/LoveButton';
import { BoyfriendReaction } from './BoyfriendReaction';
import { ChallengeProgress } from './ChallengeProgress';
import { JealousyMeter } from './JealousyMeter';

interface BoyGalleryProps {
  cards: BoyChallengeCard[];
  answeredMap: Record<string, string>;
  jealousyPercent: number;
  happyModeActive: boolean;
  happyMessage: string;
  randomReactionText: string | null;
  onSelectCard: (card: BoyChallengeCard) => void;
  onMakeHappy: () => void;
  onRandomQuestion: () => void;
  onShowReaction: () => void;
  onResetGame: () => void;
  onUnlockFinal: () => void;
}

export const BoyGallery: React.FC<BoyGalleryProps> = ({
  cards,
  answeredMap,
  jealousyPercent,
  happyModeActive,
  happyMessage,
  randomReactionText,
  onSelectCard,
  onMakeHappy,
  onRandomQuestion,
  onShowReaction,
  onResetGame,
  onUnlockFinal,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCount = cards.filter((c) => Boolean(answeredMap[c.id])).length;
  const requiredCards = cards.filter((c) => c.isRequired !== false);
  const requiredCompleted = requiredCards.filter((c) =>
    Boolean(answeredMap[c.id])
  ).length;

  return (
    <div className="space-y-6">
      <JealousyMeter
        percent={jealousyPercent}
        overrideMood={happyModeActive ? 'happy' : null}
        customMessage={happyModeActive ? happyMessage : null}
      />

      <AnimatePresence>
        {happyModeActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl bg-gradient-to-r from-rose-100 via-pink-100 to-purple-100 border-2 border-rose-300 p-6 text-center space-y-2 shadow-md"
          >
            <HuggingCoupleCharacters hugged />
            <p className="font-display text-xl sm:text-2xl font-bold text-rose-900">
              &ldquo;{happyMessage}&rdquo;
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {randomReactionText && !happyModeActive && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <BoyfriendReaction
              message={randomReactionText}
              expression="dramatic"
              subtitle="Live thoughts from your favourite jealous idiot"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ChallengeProgress
        total={cards.length}
        completed={completedCount}
        requiredTotal={requiredCards.length}
        requiredCompleted={requiredCompleted}
        onUnlockFinal={onUnlockFinal}
      />

      <GlassCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <LoveButton onClick={onMakeHappy} size="sm">
              <Heart className="w-4 h-4 fill-white" />
              Make My Boyfriend Happy
            </LoveButton>
            <LoveButton
              variant="lavender"
              size="sm"
              disabled={cards.length === 0}
              onClick={onRandomQuestion}
            >
              <Shuffle className="w-4 h-4" />
              Random Question
            </LoveButton>
            <LoveButton variant="secondary" size="sm" onClick={onShowReaction}>
              <MessageCircleHeart className="w-4 h-4" />
              Show My Reaction
            </LoveButton>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {confirmReset ? (
              <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-2xl">
                <span className="text-xs font-bold text-rose-800">
                  Reset all answers?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetGame();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-xl bg-white text-rose-700 text-xs font-bold border border-rose-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <LoveButton
                variant="secondary"
                size="sm"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="w-4 h-4" />
                Reset Game
              </LoveButton>
            )}
          </div>
        </div>
      </GlassCard>

      {cards.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-2">
          <h3 className="font-display text-2xl font-bold text-rose-900">
            No picture challenges ready yet
          </h3>
          <p className="text-sm text-rose-700/85">
            Your boyfriend is still picking out silly pictures for this game!
          </p>
        </GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, idx) => {
            const isAnswered = Boolean(answeredMap[card.id]);

            return (
              <motion.article
                key={card.id}
                layout
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
                }
                animate={{ opacity: 1, y: 0 }}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -6, scale: 1.015 }
                }
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                onClick={() => onSelectCard(card)}
                className={`relative group cursor-pointer rounded-3xl bg-white/90 p-3.5 pb-5 shadow-[0_18px_40px_-16px_rgba(190,18,60,0.22)] border-2 transition-colors flex flex-col justify-between ${
                  isAnswered
                    ? 'border-emerald-300'
                    : 'border-white hover:border-rose-200'
                }`}
              >
                <div>
                  <div className="relative overflow-hidden rounded-2xl bg-rose-50 aspect-[4/3]">
                    <img
                      src={card.imageUrl}
                      alt={card.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {isAnswered && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold shadow">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Investigated
                      </span>
                    )}
                    {card.isRequired === false && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-purple-600/85 text-white text-[10px] font-bold">
                        Bonus Question
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 px-1 space-y-1">
                    <h3 className="font-display text-xl font-bold text-rose-900">
                      {card.name}
                    </h3>
                    {card.caption && (
                      <p className="text-xs font-semibold text-rose-500">
                        {card.caption}
                      </p>
                    )}
                    <p className="text-sm text-rose-800/80 line-clamp-2 pt-0.5">
                      {card.question}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-rose-600">
                    {isAnswered
                      ? 'Tap to view or update answer'
                      : 'Tap to answer question →'}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
