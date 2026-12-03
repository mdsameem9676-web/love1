import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { JealousyMood } from '../../../types/universe';
import { PoutingBoyfriendIllustration } from '../../animations/CuteIllustrations';

interface BoyfriendReactionProps {
  message: string;
  expression: JealousyMood;
  subtitle?: string;
}

export const BoyfriendReaction: React.FC<BoyfriendReactionProps> = ({
  message,
  expression,
  subtitle,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key={message + expression}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-3xl bg-gradient-to-br from-rose-50 via-white to-purple-50 border-2 border-rose-200 p-5 sm:p-6 shadow-md flex flex-col sm:flex-row items-center gap-4"
    >
      <div className="shrink-0">
        <PoutingBoyfriendIllustration
          mood={expression}
          className="w-28 h-28 sm:w-32 sm:h-32"
        />
      </div>

      <div className="flex-1 text-center sm:text-left space-y-2">
        <div className="relative inline-block sm:block rounded-2xl bg-white border border-rose-200/90 px-4 py-3.5 shadow-sm">
          <p className="font-display text-lg sm:text-xl font-bold text-rose-900 leading-snug">
            &ldquo;{message}&rdquo;
          </p>
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm font-semibold text-rose-600">
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
};
