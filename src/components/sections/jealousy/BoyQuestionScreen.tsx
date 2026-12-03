import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { BoyAnswerOption, BoyChallengeCard } from '../../../types/universe';
import { GlassCard } from '../../ui/GlassCard';
import { LoveButton } from '../../ui/LoveButton';
import { BoyfriendReaction } from './BoyfriendReaction';

interface BoyQuestionScreenProps {
  card: BoyChallengeCard;
  previousOptionId?: string;
  onSubmitAnswer: (card: BoyChallengeCard, option: BoyAnswerOption) => void;
  onContinue: () => void;
  onBack: () => void;
}

export const BoyQuestionScreen: React.FC<BoyQuestionScreenProps> = ({
  card,
  previousOptionId,
  onSubmitAnswer,
  onContinue,
  onBack,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    previousOptionId ?? ''
  );
  const [submittedOption, setSubmittedOption] =
    useState<BoyAnswerOption | null>(() =>
      previousOptionId
        ? (card.options.find((o) => o.id === previousOptionId) ?? null)
        : null
    );

  const selectedOption =
    card.options.find((o) => o.id === selectedOptionId) ?? null;

  const handleSubmit = () => {
    if (!selectedOption) return;
    setSubmittedOption(selectedOption);
    onSubmitAnswer(card, selectedOption);
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <LoveButton variant="secondary" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          Back to Gallery
        </LoveButton>
        <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
          Picture Investigation
        </span>
      </div>

      <GlassCard className="p-6 sm:p-9 bg-gradient-to-br from-white/95 via-rose-50/75 to-purple-50/75">
        <div className="grid lg:grid-cols-12 gap-7 items-center">
          {/* Boy Photograph */}
          <div className="lg:col-span-5 space-y-3">
            <div className="overflow-hidden rounded-3xl bg-rose-50 border-4 border-white shadow-xl aspect-[4/3]">
              <img
                src={card.imageUrl}
                alt={card.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold text-rose-900">
                {card.name}
              </h2>
              {card.caption && (
                <p className="text-xs font-semibold text-rose-500 mt-0.5">
                  {card.caption}
                </p>
              )}
              <p className="text-sm text-rose-800/80 mt-1">{card.description}</p>
            </div>
          </div>

          {/* Question & Selectable Answers */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <span className="inline-block px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                Teasing Question
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-rose-950 leading-snug">
                {card.question}
              </h3>
            </div>

            <div className="space-y-2.5">
              {card.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileHover={
                      prefersReducedMotion ? undefined : { x: 3 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.99 }
                    }
                    onClick={() => {
                      setSelectedOptionId(opt.id);
                      if (submittedOption && submittedOption.id !== opt.id) {
                        setSubmittedOption(null);
                      }
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 text-white border-rose-300 shadow-md'
                        : 'bg-white/90 text-rose-900 border-rose-100 hover:border-rose-300 hover:bg-rose-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-white/25 text-white'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className="font-semibold text-sm sm:text-base">
                        {opt.text}
                      </span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 shrink-0" />}
                  </motion.button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <LoveButton
                onClick={handleSubmit}
                disabled={!selectedOption}
                size="md"
              >
                {submittedOption ? 'Update Answer' : 'Submit Answer'}
              </LoveButton>

              {submittedOption && (
                <LoveButton variant="lavender" size="md" onClick={onContinue}>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </LoveButton>
              )}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Reaction Bubble after Submitting */}
      {submittedOption && (
        <BoyfriendReaction
          message={submittedOption.reaction}
          expression={submittedOption.expression}
          subtitle="You can pick a different option above anytime or press Continue!"
        />
      )}
    </motion.div>
  );
};
