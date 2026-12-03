import React from 'react';
import { motion } from 'motion/react';
import type { JealousyMood } from '../../../types/universe';
import { GIRLFRIEND_PERSONALIZATION } from '../../../config/personalization';
import { PoutingBoyfriendIllustration } from '../../animations/CuteIllustrations';
import { AnimatedProgressBar } from '../../ui/AnimatedProgressBar';
import { GlassCard } from '../../ui/GlassCard';

interface JealousyMeterProps {
  percent: number;
  overrideMood?: JealousyMood | null;
  customMessage?: string | null;
}

export function getJealousyTier(percent: number): {
  label: string;
  mood: JealousyMood;
  statusMessage: string;
  badgeClass: string;
  barClass: string;
} {
  if (percent <= 20) {
    return {
      label: 'Calm Boyfriend',
      mood: 'calm',
      statusMessage: '100% chill, confident, and completely smitten with you.',
      badgeClass: 'bg-emerald-100 text-emerald-700',
      barClass: 'bg-gradient-to-r from-emerald-400 to-teal-400',
    };
  }
  if (percent <= 40) {
    return {
      label: 'Slightly Curious',
      mood: 'curious',
      statusMessage: 'Just raising one playful eyebrow and taking mental notes.',
      badgeClass: 'bg-amber-100 text-amber-700',
      barClass: 'bg-gradient-to-r from-amber-400 to-pink-400',
    };
  }
  if (percent <= 60) {
    return {
      label: 'Jealous Mode',
      mood: 'jealous',
      statusMessage: 'Pretending not to care while definitely caring a tiny bit.',
      badgeClass: 'bg-pink-100 text-pink-700',
      barClass: 'bg-gradient-to-r from-pink-400 to-rose-500',
    };
  }
  if (percent <= 80) {
    return {
      label: 'Dramatic Boyfriend',
      mood: 'dramatic',
      statusMessage: 'Drama levels rising! Emergency compliments may be needed soon.',
      badgeClass: 'bg-rose-100 text-rose-700',
      barClass: 'bg-gradient-to-r from-rose-500 to-fuchsia-500',
    };
  }
  return {
    label: 'Maximum Drama',
    mood: 'maxDrama',
    statusMessage: `Peak dramatic pouting achieved! Only ${GIRLFRIEND_PERSONALIZATION.name} hugs can save me now.`,
    badgeClass: 'bg-fuchsia-100 text-fuchsia-800',
    barClass: 'bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600',
  };
}

export const JealousyMeter: React.FC<JealousyMeterProps> = ({
  percent,
  overrideMood,
  customMessage,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const tier = getJealousyTier(clamped);
  const avatarMood = overrideMood ?? tier.mood;

  return (
    <GlassCard className="p-5 sm:p-6 bg-gradient-to-br from-white/90 via-rose-50/80 to-purple-50/75">
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="shrink-0">
          <PoutingBoyfriendIllustration
            mood={avatarMood}
            className="w-28 h-28 sm:w-32 sm:h-32"
          />
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-rose-900">
                Jealousy Meter
              </span>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold ${tier.badgeClass}`}
              >
                {tier.label}
              </span>
            </div>
            <motion.span
              key={clamped}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              className="font-display text-2xl font-bold text-rose-700"
            >
              {clamped}%
            </motion.span>
          </div>

          <AnimatedProgressBar
            percent={clamped}
            heightClassName="h-4"
            barClassName={tier.barClass}
          />

          <div className="grid grid-cols-5 text-[10px] sm:text-[11px] font-semibold text-rose-500 text-center gap-1">
            <span>0–20 Calm</span>
            <span>21–40 Curious</span>
            <span>41–60 Jealous</span>
            <span>61–80 Dramatic</span>
            <span>81–100 Max Drama</span>
          </div>

          <p className="text-xs sm:text-sm font-medium text-rose-800/90 pt-0.5">
            {customMessage ?? tier.statusMessage}
          </p>
        </div>
      </div>
    </GlassCard>
  );
};
