import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { JealousyZoneConfig, SecretFinalOption } from '../../../types/universe';
import { GIRLFRIEND_PERSONALIZATION } from '../../../config/personalization';
import { AnimatedEnvelope } from '../../animations/AnimatedEnvelope';
import { HeartExplosion } from '../../animations/HeartExplosion';
import { GlassCard } from '../../ui/GlassCard';
import { LoveButton } from '../../ui/LoveButton';
import { BoyfriendReaction } from './BoyfriendReaction';

interface SecretFinalQuestionProps {
  secretFinal: JealousyZoneConfig['secretFinal'];
  onOptionPicked: (option: SecretFinalOption) => void;
  onContinueToSurprise: () => void;
}

export const SecretFinalQuestion: React.FC<SecretFinalQuestionProps> = ({
  secretFinal,
  onOptionPicked,
  onContinueToSurprise,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [selectedOption, setSelectedOption] =
    useState<SecretFinalOption | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const handleOpen = () => {
    setOpened(true);
    setBurstKey((k) => k + 1);
  };

  const handleSelect = (opt: SecretFinalOption) => {
    setSelectedOption(opt);
    setBurstKey((k) => k + 1);
    onOptionPicked(opt);
  };

  return (
    <div className="relative max-w-3xl mx-auto py-4 space-y-6">
      <HeartExplosion triggerKey={burstKey} count={28} mode="hearts" />

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="closed-envelope"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
          >
            <GlassCard className="p-8 sm:p-12 text-center space-y-6 bg-gradient-to-br from-rose-50/95 via-white to-purple-50/95 border-2 border-rose-200">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Secret Final Challenge Unlocked
              </div>

              <AnimatedEnvelope
                isOpen={false}
                size="lg"
                label={GIRLFRIEND_PERSONALIZATION.jealousyZone.secretEnvelopeLabel}
              />

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-900">
                {secretFinal.teaserMessage}
              </h2>

              <div>
                <LoveButton size="lg" onClick={handleOpen}>
                  {secretFinal.openButtonLabel}
                </LoveButton>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="open-final-question"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <GlassCard className="p-6 sm:p-10 space-y-6 bg-gradient-to-br from-white/95 via-rose-50/90 to-purple-50/90 border-2 border-rose-200">
              <div className="pt-4">
                <AnimatedEnvelope
                  isOpen
                  size="sm"
                  label="One Last Question"
                />
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-950 text-center leading-snug">
                {secretFinal.question}
              </h2>

              <div className="grid sm:grid-cols-2 gap-3">
                {secretFinal.options.map((opt) => {
                  const isPicked = selectedOption?.id === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileHover={
                        prefersReducedMotion ? undefined : { scale: 1.02 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.98 }
                      }
                      onClick={() => handleSelect(opt)}
                      className={`p-4 rounded-2xl border-2 text-left font-semibold transition-all cursor-pointer flex items-center gap-3 ${
                        isPicked
                          ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white border-rose-300 shadow-lg'
                          : 'bg-white/90 text-rose-900 border-rose-100 hover:border-rose-300 hover:bg-rose-50'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          isPicked
                            ? 'bg-white/25 text-white'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className="text-sm sm:text-base">{opt.text}</span>
                    </motion.button>
                  );
                })}
              </div>
            </GlassCard>

            {selectedOption && (
              <div className="space-y-4">
                <BoyfriendReaction
                  message={selectedOption.reaction}
                  expression={selectedOption.expression}
                />
                <div className="flex justify-center">
                  <LoveButton size="lg" onClick={onContinueToSurprise}>
                    Continue to Final Surprise
                    <ArrowRight className="w-5 h-5" />
                  </LoveButton>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
